const MODEL_ID = "onnx-community/MVANet-ONNX";
const MODEL_DTYPE = "q8";
const WorkerResourceBudget = {
  maxSingleFramePixels: 12_000_000
};

let segmenterPromise = null;
let RawImageClass = null;

function workerUrl(path) {
  return new URL(path, self.location.href).href;
}

function isSafariBrowser() {
  return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
}

function makeCallableProcessor(processor) {
  if (!processor || typeof processor === "function") {
    return processor;
  }
  let proxy = null;
  const callable = (...args) => {
    if (typeof processor._call === "function") {
      return processor._call.apply(proxy, args);
    }
    for (const property of ["image_processor", "feature_extractor", "tokenizer"]) {
      const component = makeCallableProcessor(processor[property]);
      if (typeof component === "function") return component(...args);
    }
    if (typeof processor.preprocess === "function") {
      return processor.preprocess(...args);
    }
    throw new Error("AI processor is not callable.");
  };
  proxy = new Proxy(callable, {
    get(target, property) {
      if (property in target) return target[property];
      const value = processor[property];
      if (["image_processor", "feature_extractor", "tokenizer"].includes(property)) {
        return makeCallableProcessor(value);
      }
      return typeof value === "function" ? value.bind(processor) : value;
    },
    set(target, property, value) {
      processor[property] = value;
      return true;
    },
    has(target, property) {
      return property in target || property in processor;
    }
  });
  return proxy;
}

function validateWorkerImageDataBudget(imageData, width, height) {
  const safeWidth = Math.round(Number(width));
  const safeHeight = Math.round(Number(height));
  if (!Number.isFinite(safeWidth) || !Number.isFinite(safeHeight) || safeWidth <= 0 || safeHeight <= 0) {
    throw new Error(`AI 主体识别尺寸无效: ${width} × ${height}`);
  }
  const pixels = safeWidth * safeHeight;
  if (pixels > WorkerResourceBudget.maxSingleFramePixels) {
    throw new Error(`AI 主体识别超过资源预算：${safeWidth} × ${safeHeight} 超过 1200 万像素。请降低分辨率或减少素材后再试。`);
  }
  if (!imageData?.data || imageData.data.byteLength !== pixels * 4) {
    throw new Error("AI 主体识别数据尺寸不匹配。");
  }
}

async function loadSegmenter() {
  if (segmenterPromise) return segmenterPromise;
  segmenterPromise = (async () => {
    postMessage({ type: "status", message: "正在加载本地 AI 模型..." });
    const { env, pipeline, RawImage, AutoImageProcessor } = await import(workerUrl("../lib/transformers.min.js"));
    env.allowRemoteModels = false;
    env.allowLocalModels = true;
    env.localModelPath = workerUrl("../models/");
    env.useBrowserCache = true;
    env.cacheKey = "frame-bg-remover-ai-v2";
    env.backends.onnx.wasm.numThreads = 1;
    env.backends.onnx.wasm.wasmPaths = isSafariBrowser()
      ? {
          mjs: workerUrl("../lib/onnxruntime/ort-wasm-simd-threaded.mjs"),
          wasm: workerUrl("../lib/onnxruntime/ort-wasm-simd-threaded.wasm")
        }
      : {
          mjs: workerUrl("../lib/onnxruntime/ort-wasm-simd-threaded.asyncify.mjs"),
          wasm: workerUrl("../lib/onnxruntime/ort-wasm-simd-threaded.asyncify.wasm")
        };
    RawImageClass = RawImage;
    const segmenter = await pipeline("background-removal", MODEL_ID, {
      dtype: MODEL_DTYPE,
      device: "wasm",
      progress_callback: (event) => {
        if (event.status === "progress" && Number.isFinite(event.progress)) {
          postMessage({ type: "status", message: `正在加载本地 AI 模型: ${Math.round(event.progress)}%` });
        }
      }
    });
    if (!segmenter.processor) {
      const imageProcessor = await AutoImageProcessor.from_pretrained(MODEL_ID, {
        progress_callback: (event) => {
          if (event.status === "progress" && Number.isFinite(event.progress)) {
            postMessage({ type: "status", message: `正在加载本地 AI 预处理器: ${Math.round(event.progress)}%` });
          }
        }
      });
      segmenter.processor = { image_processor: imageProcessor };
    }
    segmenter.processor = makeCallableProcessor(segmenter.processor);
    postMessage({ type: "status", message: "AI 模型已就绪，素材仍只在本地浏览器处理。" });
    return segmenter;
  })();
  return segmenterPromise;
}

async function removeBackground(id, imageData, width, height) {
  validateWorkerImageDataBudget(imageData, width, height);
  const segmenter = await loadSegmenter();
  postMessage({ type: "status", message: "AI 正在识别主体..." });
  const inputCanvas = new OffscreenCanvas(width, height);
  inputCanvas.getContext("2d").putImageData(imageData, 0, 0);
  const rawImage = RawImageClass.fromCanvas(inputCanvas);
  const output = await segmenter([rawImage]);
  const result = Array.isArray(output) ? output[0] : output;
  const outputCanvas = result.toCanvas();
  const outputImageData = outputCanvas
    .getContext("2d", { willReadFrequently: true })
    .getImageData(0, 0, outputCanvas.width, outputCanvas.height);
  postMessage({
    type: "result",
    id,
    width: outputCanvas.width,
    height: outputCanvas.height,
    imageData: outputImageData
  }, [outputImageData.data.buffer]);
}

self.addEventListener("message", (event) => {
  const { type, id, imageData, width, height } = event.data || {};
  if (type !== "remove-background") return;
  removeBackground(id, imageData, width, height).catch((error) => {
    postMessage({ type: "error", id, message: error.message });
  });
});
