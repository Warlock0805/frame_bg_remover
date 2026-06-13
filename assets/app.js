(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const scriptUrl = document.currentScript?.src || new URL("assets/app.js", window.location.href).href;
  const appRootUrl = new URL("../", scriptUrl);

  const els = {
    videoInput: $('[data-testid="video-input"]'),
    gifInput: $('[data-testid="gif-input"]'),
    imageInput: $('[data-testid="image-sequence-input"]'),
    sourceOptions: $$("[data-source-option]"),
    sourceRemoveButtons: $$("[data-source-remove]"),
    startTime: $('[data-testid="start-time"]'),
    endTime: $('[data-testid="end-time"]'),
    fpsInput: $('[data-testid="fps-input"]'),
    estimateOutput: $('[data-testid="estimate-output"]'),
    sourcePreviewCanvas: $('[data-testid="source-preview-canvas"]'),
    sourcePreviewStatus: $('[data-testid="source-preview-status"]'),
    sourcePreviewPlayButton: $('[data-testid="source-preview-play-button"]'),
    sourcePreviewTime: $('[data-testid="source-preview-time"]'),
    sourcePreviewCurrent: $('[data-testid="source-preview-current"]'),
    sourceStartRange: $('[data-testid="source-start-range"]'),
    sourceEndRange: $('[data-testid="source-end-range"]'),
    extractButton: $('[data-testid="extract-button"]'),
    cancelButton: $('[data-testid="cancel-button"]'),
    progressBar: $('[data-testid="progress-bar"]'),
    progressText: $("#progress-text"),
    performanceWarning: $("#performance-warning"),
    statusPill: $('[data-testid="status-pill"]'),
    frameGrid: $('[data-testid="frame-grid"]'),
    batchDeleteWorkset: $('[data-testid="batch-delete-workset"]'),
    frameCount: $("#frame-count"),
    fileSummary: $("[data-file-summary]"),
    animationCanvas: $("#animation-canvas"),
    previewCanvas: $('[data-testid="preview-canvas"]'),
    sampleList: $('[data-testid="sample-list"]'),
    sampleCount: $("#sample-count"),
    toleranceInput: $('[data-testid="tolerance-input"]'),
    toleranceValue: $("#tolerance-value"),
    featherInput: $('[data-testid="feather-input"]'),
    featherValue: $("#feather-value"),
    despillInput: $('[data-testid="despill-input"]'),
    despillStrength: $("#despill-strength"),
    removalModeKeyer: $('[data-testid="removal-mode-keyer"]'),
    removalModeAi: $('[data-testid="removal-mode-ai"]'),
    aiModelStatus: $('[data-testid="ai-model-status"]'),
    previewKeyerButton: $('[data-testid="preview-keyer-button"]'),
    confirmKeyerButton: $('[data-testid="confirm-keyer-button"]'),
    batchKeyerProgressBar: $('[data-testid="batch-keyer-progress-bar"]'),
    batchKeyerProgressText: $('[data-testid="batch-keyer-progress-text"]'),
    batchUndoKeyerButton: $('[data-testid="batch-undo-keyer-button"]'),
    batchRedoKeyerButton: $('[data-testid="batch-redo-keyer-button"]'),
    keyerPreviewStatus: $('[data-testid="keyer-preview-status"]'),
    exportName: $('[data-testid="export-name"]'),
    exportSize: $('[data-testid="export-size"]'),
    sourceScale: $('[data-testid="export-source-scale"]'),
    sourceResolution: $('[data-testid="export-source-resolution"]'),
    scaledResolution: $('[data-testid="export-scaled-resolution"]'),
    customWidth: $("#custom-width"),
    customHeight: $("#custom-height"),
    atlasSize: $("#atlas-size"),
    sheetPadding: $("#sheet-padding"),
    powerOfTwo: $("#power-of-two"),
    trimTransparent: $("#trim-transparent"),
    gifDelay: $("#gif-delay"),
    gifSpeed: $("#gif-speed"),
    gifLoop: $("#gif-loop"),
    exportRisk: $("#export-risk"),
    exportPngZip: $('[data-testid="export-png-zip"]'),
    exportSpriteSheet: $('[data-testid="export-sprite-sheet"]'),
    exportGif: $('[data-testid="export-gif"]'),
    appLog: $("#app-log"),
    editorDialog: $('[data-testid="editor-dialog"]'),
    editorCanvas: $('[data-testid="editor-canvas"]'),
    editorAiSubjectButton: $('[data-testid="tool-editor-ai-subject"]'),
    brushSize: $("#brush-size"),
    brushAlpha: $("#brush-alpha"),
    editorColor: $("#editor-color"),
    editorZoom: $("#editor-zoom")
  };

  const state = {
    activeSource: null,
    activeFiles: [],
    videoMeta: null,
    sourceProcessing: false,
    selectedFrameId: null,
    samples: [],
    sampleMode: false,
    previewMode: "checker",
    removalMode: "keyer",
    cancelRequested: false,
    batchApplying: false,
    exporting: false,
    exportDisabledControls: [],
    playTimer: null,
    sourcePreview: {
      video: null,
      url: "",
      fileName: "",
      playing: false,
      timer: null,
      drawRequestId: 0,
      previousTime: Number.NaN
    },
    keyerPreview: {
      frameId: null,
      canvas: null,
      paramsKey: ""
    },
    batchHistory: {
      undo: [],
      redo: []
    },
    editor: {
      frameId: null,
      tool: "brush",
      history: [],
      redo: [],
      drawing: false,
      start: null,
      snapshot: null,
      operation: null
    }
  };

  const VIDEO_SEEK_EPSILON = 0.015;
  const VIDEO_SEEK_TIMEOUT_MS = 2500;
  const CONFIRM_KEYER_LABEL = "确认应用到工作集";
  const STOP_BATCH_KEYER_LABEL = "停止批量应用";
  const STOPPING_BATCH_KEYER_LABEL = "正在停止...";
  const BATCH_CANCEL_MESSAGE = "批量去背景已停止";
  const AI_FILE_PROTOCOL_MESSAGE = "AI 模式需要通过本地 HTTP 服务打开。请在项目目录运行 .\\start.ps1 或 npm start 后访问 http://127.0.0.1:5177/。";
  const EXPORT_BUSY_LABELS = {
    png: "PNG ZIP 导出中",
    spritesheet: "Sprite Sheet 导出中",
    gif: "GIF 导出中"
  };
  const EDITOR_OPERATION_BUSY_LABELS = {
    fill: "填充进行中",
    "transparent-fill": "透明填充进行中",
    recolor: "换色进行中",
    ai: "AI 主体识别进行中",
    soften: "边缘柔化进行中"
  };
  const EDITOR_OPERATION_BUTTON_SELECTORS = {
    fill: '[data-tool="fill"]',
    "transparent-fill": '[data-tool="transparent-fill"]',
    recolor: '[data-tool="recolor"]',
    ai: '[data-testid="tool-editor-ai-subject"]',
    soften: '[data-testid="tool-soften"]'
  };
  const GIF_TRANSPARENT_ALPHA_THRESHOLD = 128;
  const GIF_TRANSPARENT_COLOR_CANDIDATES = [
    0xff00ff,
    0x00ffff,
    0xffff00,
    0x00ff00,
    0xff0000,
    0x0000ff
  ];
  const ResourceBudget = {
    warningFrames: 200,
    maxFrames: 300,
    maxVideoFps: 60,
    maxSingleFramePixels: 12_000_000,
    maxTotalFramePixels: 1_200_000_000,
    maxGifFileBytes: 200 * 1024 * 1024,
    maxExportCanvasPixels: 16_777_216,
    maxAtlasPixels: 33_554_432
  };

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const log = (message) => {
    els.appLog.textContent = message;
  };

  const setStatus = (message) => {
    els.statusPill.textContent = message;
  };

  const formatSize = (bytes) => {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / Math.pow(1024, index);
    return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
  };

  function formatPixels(pixels) {
    if (!Number.isFinite(pixels) || pixels <= 0) return "0 像素";
    if (pixels >= 10_000) return `${(pixels / 10_000).toFixed(pixels >= 1_000_000 ? 0 : 1)} 万像素`;
    return `${Math.round(pixels)} 像素`;
  }

  function resourceBudgetError(label, detail) {
    return `${label}超过资源预算：${detail}。请减少帧数、降低分辨率、缩短片段或降低导出缩放后再试。`;
  }

  function assertResourceBudget(condition, message) {
    if (!condition) throw new Error(message);
  }

  function getPixelArea(width, height, label) {
    const safeWidth = Math.round(Number(width));
    const safeHeight = Math.round(Number(height));
    assertResourceBudget(
      Number.isFinite(safeWidth) && Number.isFinite(safeHeight) && safeWidth > 0 && safeHeight > 0,
      resourceBudgetError(label, `尺寸 ${width} × ${height} 无效`)
    );
    return safeWidth * safeHeight;
  }

  function assertCanvasBudget(width, height, label, maxPixels = ResourceBudget.maxSingleFramePixels) {
    const pixels = getPixelArea(width, height, label);
    assertResourceBudget(
      pixels <= maxPixels,
      resourceBudgetError(label, `尺寸 ${Math.round(width)} × ${Math.round(height)} 为 ${formatPixels(pixels)}，超过上限 ${formatPixels(maxPixels)}`)
    );
    return pixels;
  }

  function assertImportFileBudget(label, count, maxFrames = ResourceBudget.maxFrames) {
    assertResourceBudget(
      count <= maxFrames,
      resourceBudgetError(label, `数量 ${count} 超过上限 ${maxFrames}`)
    );
  }

  function getBudgetCanvas(item) {
    if (item && Number.isFinite(item.width) && Number.isFinite(item.height)) return item;
    if (item?.canvas) return item.canvas;
    return getFrameCanvas(item);
  }

  function assertFrameCollectionBudget(label, frames, options = {}) {
    const frameCount = options.frameCount ?? frames.length;
    assertImportFileBudget(label, frameCount, options.maxFrames ?? ResourceBudget.maxFrames);

    let totalPixels = Number(options.totalPixels);
    if (Number.isFinite(options.width) || Number.isFinite(options.height)) {
      const pixels = assertCanvasBudget(
        options.width,
        options.height,
        `${label}单帧`,
        options.maxSingleFramePixels ?? ResourceBudget.maxSingleFramePixels
      );
      if (!Number.isFinite(totalPixels)) totalPixels = pixels * frameCount;
    }

    if (!Number.isFinite(totalPixels)) {
      totalPixels = 0;
      frames.forEach((item, index) => {
        const canvas = options.getCanvas ? options.getCanvas(item) : getBudgetCanvas(item);
        totalPixels += assertCanvasBudget(
          canvas.width,
          canvas.height,
          `${label}第 ${index + 1} 帧`,
          options.maxSingleFramePixels ?? ResourceBudget.maxSingleFramePixels
        );
      });
    }

    assertResourceBudget(
      totalPixels <= (options.maxTotalFramePixels ?? ResourceBudget.maxTotalFramePixels),
      resourceBudgetError(label, `累计 ${formatPixels(totalPixels)}，超过上限 ${formatPixels(options.maxTotalFramePixels ?? ResourceBudget.maxTotalFramePixels)}`)
    );
    return totalPixels;
  }

  function naturalCompare(a, b) {
    return a.localeCompare(b, "zh-Hans", { numeric: true, sensitivity: "base" });
  }

  const nextId = (() => {
    let value = 1;
    return () => `frame-${value++}`;
  })();

  function cloneCanvas(source) {
    const canvas = document.createElement("canvas");
    canvas.width = source.width;
    canvas.height = source.height;
    canvas.getContext("2d").drawImage(source, 0, 0);
    return canvas;
  }

  function canvasFromImageData(imageData) {
    const canvas = document.createElement("canvas");
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    canvas.getContext("2d").putImageData(imageData, 0, 0);
    return canvas;
  }

  function canvasToBlob(canvas, type = "image/png", quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas export failed"));
      }, type, quality);
    });
  }

  function getExportSourceScale() {
    const value = Number(els.sourceScale.value);
    if (!Number.isFinite(value) || value <= 0) return 1;
    return Math.max(0.01, Math.min(4, value / 100));
  }

  function getExportCanvasSize(source, sizeOption) {
    const scale = getExportSourceScale();
    const baseWidth = Math.max(1, Math.round(source.width * scale));
    const baseHeight = Math.max(1, Math.round(source.height * scale));
    let width = baseWidth;
    let height = baseHeight;

    if (sizeOption !== "original") {
      if (sizeOption === "custom") {
        width = Math.max(1, Math.round(Number(els.customWidth.value) || baseWidth));
        height = Math.max(1, Math.round(Number(els.customHeight.value) || baseHeight));
      } else {
        const max = Number(sizeOption);
        const ratio = baseWidth >= baseHeight ? max / baseWidth : max / baseHeight;
        width = Math.max(1, Math.round(baseWidth * ratio));
        height = Math.max(1, Math.round(baseHeight * ratio));
      }
    }

    return { width, height, pixels: getPixelArea(width, height, "导出尺寸") };
  }

  function assertExportResourceBudget(label, frames, sizeOption) {
    const sizes = frames.map((frame, index) => {
      const size = getExportCanvasSize(getFrameCanvas(frame), sizeOption);
      assertCanvasBudget(size.width, size.height, `${label}第 ${index + 1} 帧`, ResourceBudget.maxExportCanvasPixels);
      return size;
    });
    const totalPixels = sizes.reduce((sum, size) => sum + size.pixels, 0);
    assertFrameCollectionBudget(label, [], { frameCount: frames.length, totalPixels });
    return { sizes, totalPixels };
  }

  function scaleCanvas(source, sizeOption) {
    const { width, height } = getExportCanvasSize(source, sizeOption);
    assertCanvasBudget(width, height, "导出单帧", ResourceBudget.maxExportCanvasPixels);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, width, height);
    return canvas;
  }

  function getFrameCanvas(frame) {
    return frame.editCanvas || frame.originalCanvas;
  }

  function frameToThumb(frame) {
    return getFrameCanvas(frame).toDataURL("image/png");
  }

  class FrameStore {
    constructor() {
      this.frames = [];
    }

    replace(frames) {
      this.frames = frames;
      state.selectedFrameId = frames[0]?.id || null;
    }

    add(frame) {
      this.frames.push(frame);
      if (!state.selectedFrameId) state.selectedFrameId = frame.id;
    }

    get selectedFrame() {
      return this.frames.find((frame) => frame.id === state.selectedFrameId) || this.frames[0] || null;
    }

    get workset() {
      return this.frames.filter((frame) => frame.included);
    }

    select(id) {
      state.selectedFrameId = id;
      this.frames.forEach((frame) => {
        frame.selected = frame.id === id;
      });
    }

    remove(id) {
      this.frames = this.frames.filter((frame) => frame.id !== id);
      if (state.selectedFrameId === id) state.selectedFrameId = this.frames[0]?.id || null;
    }

    removeMany(ids) {
      const idSet = new Set(ids);
      this.frames = this.frames.filter((frame) => !idSet.has(frame.id));
      if (!this.frames.some((frame) => frame.id === state.selectedFrameId)) {
        state.selectedFrameId = this.frames[0]?.id || null;
      }
    }

    move(id, direction) {
      const index = this.frames.findIndex((frame) => frame.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= this.frames.length) return;
      const [frame] = this.frames.splice(index, 1);
      this.frames.splice(target, 0, frame);
    }

    setAllIncluded(value) {
      this.frames.forEach((frame) => {
        frame.included = value;
      });
    }

    invertIncluded() {
      this.frames.forEach((frame) => {
        frame.included = !frame.included;
      });
    }

    reduce(step) {
      this.frames.forEach((frame, index) => {
        frame.included = index % step === 0;
      });
    }

    sortByName() {
      this.frames.sort((a, b) => naturalCompare(a.name, b.name));
    }
  }

  const store = new FrameStore();
  window.FrameStore = FrameStore;

  const Keyer = {
    getParams() {
      return {
        tolerance: Number(els.toleranceInput.value),
        feather: Number(els.featherInput.value),
        despill: els.despillInput.checked,
        despillStrength: Number(els.despillStrength.value) / 100
      };
    },

    nearestSample(pixel, samples) {
      let nearest = samples[0] || { r: 255, g: 255, b: 255 };
      let min = Infinity;
      for (const sample of samples) {
        const dr = pixel.r - sample.r;
        const dg = pixel.g - sample.g;
        const db = pixel.b - sample.b;
        const distance = Math.sqrt(dr * dr + dg * dg + db * db);
        if (distance < min) {
          min = distance;
          nearest = sample;
        }
      }
      return { distance: min, sample: nearest };
    },

    apply(canvas, samples, params) {
      const source = cloneCanvas(canvas);
      const ctx = source.getContext("2d", { willReadFrequently: true });
      const imageData = ctx.getImageData(0, 0, source.width, source.height);
      const data = imageData.data;
      const threshold = params.tolerance * 4.42;
      const featherRange = Math.max(1, params.feather * 18);

      for (let i = 0; i < data.length; i += 4) {
        const sourceAlpha = data[i + 3];
        if (sourceAlpha === 0) continue;
        const pixel = { r: data[i], g: data[i + 1], b: data[i + 2] };
        const nearest = this.nearestSample(pixel, samples);
        let alpha = 255;
        if (nearest.distance <= threshold) {
          alpha = 0;
        } else if (params.feather > 0 && nearest.distance <= threshold + featherRange) {
          alpha = Math.round(((nearest.distance - threshold) / featherRange) * 255);
        }
        alpha = Math.min(sourceAlpha, alpha);

        if (params.despill && alpha > 0 && alpha < 255) {
          const strength = params.despillStrength * (1 - alpha / 255);
          data[i] = clamp(Math.round(data[i] + (data[i] - nearest.sample.r) * strength));
          data[i + 1] = clamp(Math.round(data[i + 1] + (data[i + 1] - nearest.sample.g) * strength));
          data[i + 2] = clamp(Math.round(data[i + 2] + (data[i + 2] - nearest.sample.b) * strength));
        }
        data[i + 3] = alpha;
      }

      ctx.putImageData(imageData, 0, 0);
      return source;
    }
  };

  window.Keyer = Keyer;

  const SubjectSegmenter = {
    modelId: "onnx-community/MVANet-ONNX",
    dtype: "q8",
    pipeline: false,
    worker: null,
    nextRequestId: 1,
    pending: new Map(),

    ensureWorker() {
      if (window.location.protocol === "file:") {
        els.aiModelStatus.textContent = AI_FILE_PROTOCOL_MESSAGE;
        throw new Error(AI_FILE_PROTOCOL_MESSAGE);
      }
      if (this.worker) return this.worker;
      this.worker = new Worker(new URL("assets/ai-worker.js", appRootUrl).href, { type: "module" });
      this.worker.addEventListener("message", (event) => this.handleMessage(event));
      this.worker.addEventListener("error", (event) => {
        const message = event.message || "AI Worker 执行失败";
        els.aiModelStatus.textContent = `AI 模型加载失败: ${message}`;
        this.rejectAll(message);
      });
      return this.worker;
    },

    async apply(canvas) {
      assertCanvasBudget(canvas.width, canvas.height, "AI 主体识别");
      const worker = this.ensureWorker();
      const id = this.nextRequestId++;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      return new Promise((resolve, reject) => {
        this.pending.set(id, { resolve, reject });
        try {
          worker.postMessage({
            type: "remove-background",
            id,
            width: canvas.width,
            height: canvas.height,
            imageData
          }, [imageData.data.buffer]);
        } catch (error) {
          this.pending.delete(id);
          reject(error);
        }
      });
    },

    handleMessage(event) {
      const message = event.data || {};
      if (message.type === "status") {
        if (message.message.includes("已就绪")) this.pipeline = true;
        els.aiModelStatus.textContent = message.message;
        return;
      }
      const request = this.pending.get(message.id);
      if (!request) return;
      this.pending.delete(message.id);
      if (message.type === "result") {
        request.resolve(canvasFromImageData(message.imageData));
      } else if (message.type === "error") {
        els.aiModelStatus.textContent = `AI 模型加载失败: ${message.message}`;
        request.reject(new Error(message.message));
      }
    },

    rejectAll(message) {
      this.pending.forEach(({ reject }) => reject(new Error(message)));
      this.pending.clear();
    }
  };

  function getAiModeStatusMessage() {
    if (window.location.protocol === "file:") return AI_FILE_PROTOCOL_MESSAGE;
    return SubjectSegmenter.pipeline
      ? "AI 模型已就绪，素材仍只在本地浏览器处理。"
      : "AI 模式会加载本地 MVANet q8 模型，不上传素材。";
  }

  function getRemovalEngine() {
    return state.removalMode === "ai" ? SubjectSegmenter : Keyer;
  }

  async function applyAiSubjectRemoval(canvas) {
    assertCanvasBudget(canvas.width, canvas.height, "AI 主体识别");
    return SubjectSegmenter.apply(canvas);
  }

  function clamp(value, min = 0, max = 255) {
    return Math.max(min, Math.min(max, value));
  }

  function createFrame(canvas, name, sourceType, delay = 100) {
    return {
      id: nextId(),
      name,
      sourceType,
      originalCanvas: cloneCanvas(canvas),
      editCanvas: null,
      included: true,
      selected: false,
      delay,
      warning: "",
      manualEdited: false,
      keyed: false
    };
  }

  function updateFileSummary(files, type) {
    if (!files.length) {
      els.fileSummary.innerHTML = '<p data-testid="empty-state">还没有选择素材。请选择视频、GIF 或图片序列。</p>';
      return;
    }
    const rows = files.map((file) => `
      <li class="file-row">
        <span class="file-name">${escapeHtml(file.name)}</span>
        <span class="file-meta">${type} · ${formatSize(file.size)} · 等待处理</span>
      </li>
    `).join("");
    els.fileSummary.innerHTML = `<ul class="file-list">${rows}</ul>`;
  }

  function getSourceInput(source) {
    return {
      video: els.videoInput,
      gif: els.gifInput,
      images: els.imageInput
    }[source] || null;
  }

  function resetSourceInputs() {
    [els.videoInput, els.gifInput, els.imageInput].forEach((input) => {
      input.value = "";
    });
  }

  function updateSourceSelectionState() {
    const hasActiveSource = Boolean(state.activeSource && state.activeFiles.length);
    const busy = state.sourceProcessing || state.batchApplying || state.exporting || Boolean(state.editor.operation);
    els.sourceOptions.forEach((option) => {
      const source = option.dataset.sourceOption;
      const selected = hasActiveSource && source === state.activeSource;
      const input = getSourceInput(source);
      const removeButton = option.querySelector("[data-source-remove]");
      option.classList.toggle("is-selected", selected);
      option.classList.toggle("is-disabled", hasActiveSource && !selected);
      if (input) input.disabled = hasActiveSource;
      if (removeButton) {
        removeButton.hidden = !selected;
        removeButton.disabled = busy;
      }
    });
  }

  function setActiveSourceFiles(source, files, typeLabel) {
    state.activeSource = files.length ? source : null;
    state.activeFiles = files;
    updateFileSummary(files, typeLabel);
    updateSourceSelectionState();
    return files.length > 0;
  }

  function updateEstimate() {
    if (state.activeSource !== "video" || !state.videoMeta) {
      els.estimateOutput.textContent = state.activeFiles.length ? String(state.activeFiles.length) : "0";
      els.performanceWarning.textContent = "";
      return;
    }
    const start = Number(els.startTime.value) || 0;
    const end = Number(els.endTime.value) || state.videoMeta.duration;
    const fps = Number(els.fpsInput.value) || 1;
    const count = Math.max(0, Math.ceil((end - start) * fps));
    els.estimateOutput.textContent = String(count);
    if (count > ResourceBudget.maxFrames) {
      els.performanceWarning.textContent = `预估超过 ${ResourceBudget.maxFrames} 帧，抽取时会被资源预算停止。请降低 FPS、缩短片段或分批处理。`;
    } else {
      els.performanceWarning.textContent = count > ResourceBudget.warningFrames ? `预估超过 ${ResourceBudget.warningFrames} 帧，建议降低 FPS、缩短片段或分批处理。` : "";
    }
  }

  function updateExportResolutionInfo() {
    const frame = store.selectedFrame || store.workset[0] || store.frames[0];
    if (!frame) {
      els.sourceResolution.textContent = "原图分辨率：等待帧列表";
      els.scaledResolution.textContent = "缩放后：等待帧列表";
      return;
    }
    const source = getFrameCanvas(frame);
    const percent = Math.round(getExportSourceScale() * 100);
    const scaledWidth = Math.max(1, Math.round(source.width * getExportSourceScale()));
    const scaledHeight = Math.max(1, Math.round(source.height * getExportSourceScale()));
    const mixedSize = store.workset.some((item) => {
      const canvas = getFrameCanvas(item);
      return canvas.width !== source.width || canvas.height !== source.height;
    });
    els.sourceResolution.textContent = `原图分辨率：${source.width} × ${source.height}${mixedSize ? "（工作集存在不同分辨率帧）" : ""}`;
    els.scaledResolution.textContent = `缩放后：${scaledWidth} × ${scaledHeight}（${percent}%）`;
  }

  function renderFrameGrid() {
    els.frameCount.textContent = `${store.frames.length} 帧 / 工作集 ${store.workset.length}`;
    els.exportRisk.textContent = store.workset.length > 200 ? "导出帧数超过 200，注意性能风险" : `${store.workset.length} 帧可导出`;
    if (!store.frames.length) {
      els.frameGrid.innerHTML = '<p class="section-note">帧列表为空。</p>';
      updateExportResolutionInfo();
      renderPreview();
      return;
    }
    const busyDisabled = state.batchApplying || state.exporting ? "disabled" : "";
    els.frameGrid.innerHTML = store.frames.map((frame, index) => `
      <article class="frame-card ${frame.id === state.selectedFrameId ? "is-selected" : ""}" data-frame-id="${frame.id}">
        <img src="${frameToThumb(frame)}" alt="${escapeHtml(frame.name)}">
        <div class="frame-card-body">
          <label><input type="checkbox" data-action="toggle-workset" ${frame.included ? "checked" : ""} ${busyDisabled}> 工作集</label>
          <div class="frame-card-title">${index + 1}. ${escapeHtml(frame.name)}</div>
          <div class="frame-card-actions">
            <button type="button" data-action="select-frame" ${busyDisabled}>选中</button>
            <button type="button" data-action="edit-frame" ${busyDisabled}>编辑</button>
            <button type="button" data-action="move-up" ${busyDisabled}>上移</button>
            <button type="button" data-action="move-down" ${busyDisabled}>下移</button>
            <button type="button" data-action="delete-frame" ${busyDisabled}>删除</button>
          </div>
        </div>
      </article>
    `).join("");
    updateExportResolutionInfo();
    renderPreview();
    renderAnimationFrame();
  }

  function updateFrameSelectionUi() {
    $$(".frame-card").forEach((card) => {
      card.classList.toggle("is-selected", card.dataset.frameId === state.selectedFrameId);
    });
  }

  function setFrames(frames, sourceName) {
    store.replace(frames);
    if (store.frames[0]) store.select(store.frames[0].id);
    els.exportName.value = sourceName || "frames";
    state.samples = [];
    state.batchHistory.undo = [];
    state.batchHistory.redo = [];
    clearKeyerPreview("先预览当前帧效果，再确认批量应用。", false);
    renderSamples();
    renderFrameGrid();
    updateBatchHistoryControls();
    setStatus(`已生成 ${frames.length} 帧`);
    log(`已生成 ${frames.length} 帧。`);
  }

  function clearSelectedSource({ confirm = true } = {}) {
    if (confirm && !window.confirm("确认删除当前上传素材并清空已生成的帧列表与工作集吗？")) return false;
    state.activeSource = null;
    state.activeFiles = [];
    state.videoMeta = null;
    state.cancelRequested = false;
    resetSourceInputs();
    releaseVideoSourcePreview("选择视频后可预览");
    updateFileSummary([], "");
    updateEstimate();
    els.progressBar.value = 0;
    els.progressText.textContent = "空闲";
    store.replace([]);
    els.exportName.value = "frames";
    state.samples = [];
    state.batchHistory.undo = [];
    state.batchHistory.redo = [];
    clearKeyerPreview("先预览当前帧效果，再确认批量应用。", false);
    renderSamples();
    renderFrameGrid();
    updateBatchHistoryControls();
    updateSourceSelectionState();
    setStatus("等待选择文件");
    log("已删除当前素材，界面已清空。");
    return true;
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(url);
        resolve(image);
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`无法读取图片: ${file.name}`));
      };
      image.src = url;
    });
  }

  async function imageFileToCanvas(file) {
    const image = await loadImage(file);
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext("2d").drawImage(image, 0, 0);
    return canvas;
  }

  async function importImageSequence(files) {
    const sorted = [...files].sort((a, b) => naturalCompare(a.name, b.name));
    assertImportFileBudget("图片序列导入", sorted.length);
    const frames = [];
    let totalPixels = 0;
    await runWithProgress("导入图片序列", sorted.length, async (progress) => {
      for (let i = 0; i < sorted.length; i++) {
        if (state.cancelRequested) throw new Error("任务已取消");
        const canvas = await imageFileToCanvas(sorted[i]);
        totalPixels += assertCanvasBudget(canvas.width, canvas.height, "图片序列单帧");
        assertFrameCollectionBudget("图片序列导入", [], { frameCount: i + 1, totalPixels });
        frames.push(createFrame(canvas, sorted[i].name, "image", 100));
        progress(i + 1);
        await sleep(0);
      }
    });
    setFrames(frames, stripExtension(sorted[0]?.name || "image-sequence"));
  }

  function loadVideo(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.onloadedmetadata = () => resolve({ video, url });
      video.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`无法读取视频: ${file.name}`));
      };
      video.src = url;
    });
  }

  function formatSeconds(value) {
    return `${(Number(value) || 0).toFixed(2)}s`;
  }

  function drawEmptySourcePreview(message = "选择视频后可预览") {
    const canvas = els.sourcePreviewCanvas;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawChecker(ctx, canvas.width, canvas.height);
    els.sourcePreviewStatus.textContent = message;
    els.sourcePreviewTime.textContent = "0.00s / 0.00s";
    els.sourcePreviewPlayButton.disabled = true;
    els.sourcePreviewPlayButton.textContent = "播放预览";
    [els.sourcePreviewCurrent, els.sourceStartRange, els.sourceEndRange].forEach((input) => {
      input.disabled = true;
      input.min = "0";
      input.max = "0";
      input.value = "0";
    });
  }

  function stopSourcePreviewPlayback() {
    state.sourcePreview.playing = false;
    if (state.sourcePreview.timer) clearTimeout(state.sourcePreview.timer);
    state.sourcePreview.timer = null;
    els.sourcePreviewPlayButton.textContent = "播放预览";
  }

  function releaseVideoSourcePreview(message = "仅视频支持区间预览") {
    stopSourcePreviewPlayback();
    if (state.sourcePreview.video) {
      state.sourcePreview.video.pause();
      state.sourcePreview.video.removeAttribute("src");
      state.sourcePreview.video.load();
    }
    if (state.sourcePreview.url) URL.revokeObjectURL(state.sourcePreview.url);
    state.sourcePreview = {
      video: null,
      url: "",
      fileName: "",
      playing: false,
      timer: null,
      drawRequestId: state.sourcePreview.drawRequestId + 1,
      previousTime: Number.NaN
    };
    drawEmptySourcePreview(message);
  }

  function getSourcePreviewRange() {
    const video = state.sourcePreview.video;
    const duration = video && Number.isFinite(video.duration) ? video.duration : 0;
    if (!duration) return { start: 0, end: 0, current: 0, duration: 0, fps: 1 };
    const gap = Math.min(0.01, duration);
    let start = clamp(Number(els.startTime.value) || 0, 0, duration);
    let end = Number(els.endTime.value);
    end = Number.isFinite(end) && end > 0 ? end : duration;
    end = clamp(end, 0, duration);
    if (end <= start) {
      if (start >= duration) start = Math.max(0, duration - gap);
      end = Math.min(duration, start + gap);
    }
    const fps = Math.max(1, Math.min(60, Number(els.fpsInput.value) || 1));
    const rawCurrent = Number(els.sourcePreviewCurrent.value);
    const current = clamp(Number.isFinite(rawCurrent) ? rawCurrent : start, start, end);
    return { start, end, current, duration, fps };
  }

  function syncSourcePreviewControls({ current = null, preserveCurrent = true } = {}) {
    const video = state.sourcePreview.video;
    if (!video) {
      drawEmptySourcePreview(state.activeSource === "video" ? "选择视频后可预览" : "仅视频支持区间预览");
      return { start: 0, end: 0, current: 0, duration: 0, fps: 1 };
    }
    let range = getSourcePreviewRange();
    const selectedCurrent = current === null
      ? (preserveCurrent ? range.current : range.start)
      : clamp(Number(current) || range.start, range.start, range.end);
    range = { ...range, current: selectedCurrent };
    const durationText = range.duration.toFixed(2);
    els.startTime.max = durationText;
    els.endTime.max = durationText;
    els.startTime.value = range.start.toFixed(2);
    els.endTime.value = range.end.toFixed(2);
    [els.sourcePreviewCurrent, els.sourceStartRange, els.sourceEndRange].forEach((input) => {
      input.disabled = false;
      input.min = "0";
      input.max = durationText;
      input.step = "0.01";
    });
    els.sourcePreviewCurrent.min = range.start.toFixed(2);
    els.sourcePreviewCurrent.max = range.end.toFixed(2);
    els.sourcePreviewCurrent.value = range.current.toFixed(2);
    els.sourceStartRange.value = range.start.toFixed(2);
    els.sourceEndRange.value = range.end.toFixed(2);
    els.sourcePreviewPlayButton.disabled = false;
    els.sourcePreviewTime.textContent = `${formatSeconds(range.current)} / ${formatSeconds(range.duration)}`;
    els.sourcePreviewStatus.textContent = `${state.sourcePreview.fileName || "视频"} · ${formatSeconds(range.start)} - ${formatSeconds(range.end)} · ${Math.round(range.fps)} FPS`;
    return range;
  }

  function drawSourceVideoToCanvas(video) {
    const canvas = els.sourcePreviewCanvas;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawChecker(ctx, canvas.width, canvas.height);
    if (!video.videoWidth || !video.videoHeight) return;
    const ratio = Math.min(canvas.width / video.videoWidth, canvas.height / video.videoHeight);
    const width = video.videoWidth * ratio;
    const height = video.videoHeight * ratio;
    const x = (canvas.width - width) / 2;
    const y = (canvas.height - height) / 2;
    ctx.drawImage(video, x, y, width, height);
  }

  async function drawSourcePreviewFrame(time = null) {
    const video = state.sourcePreview.video;
    if (!video) return;
    const requestId = ++state.sourcePreview.drawRequestId;
    const range = syncSourcePreviewControls({ current: time, preserveCurrent: time === null });
    const target = safeVideoTime(video, range.current);
    try {
      await seekVideo(video, target, { previousTime: state.sourcePreview.previousTime });
      if (requestId !== state.sourcePreview.drawRequestId) return;
      state.sourcePreview.previousTime = target;
      drawSourceVideoToCanvas(video);
      els.sourcePreviewCurrent.value = clamp(target, range.start, range.end).toFixed(2);
      els.sourcePreviewTime.textContent = `${formatSeconds(target)} / ${formatSeconds(range.duration)}`;
    } catch (error) {
      els.sourcePreviewStatus.textContent = error.message;
      log(error.message);
    }
  }

  async function sourcePreviewPlaybackTick() {
    if (!state.sourcePreview.playing) return;
    const range = syncSourcePreviewControls();
    const current = clamp(Number(els.sourcePreviewCurrent.value) || range.start, range.start, range.end);
    await drawSourcePreviewFrame(current);
    if (!state.sourcePreview.playing) return;
    const next = current + 1 / range.fps;
    els.sourcePreviewCurrent.value = (next >= range.end ? range.start : next).toFixed(2);
    state.sourcePreview.timer = setTimeout(sourcePreviewPlaybackTick, Math.max(40, Math.round(1000 / range.fps)));
  }

  function toggleSourcePreviewPlayback() {
    if (state.sourcePreview.playing) {
      stopSourcePreviewPlayback();
      syncSourcePreviewControls();
      return;
    }
    if (!state.sourcePreview.video) return;
    syncSourcePreviewControls({ preserveCurrent: false });
    state.sourcePreview.playing = true;
    els.sourcePreviewPlayButton.textContent = "停止预览";
    void sourcePreviewPlaybackTick();
  }

  async function loadVideoSourcePreview(file) {
    releaseVideoSourcePreview("正在载入视频预览...");
    const { video, url } = await loadVideo(file);
    state.sourcePreview.video = video;
    state.sourcePreview.url = url;
    state.sourcePreview.fileName = file.name;
    state.sourcePreview.previousTime = Number.NaN;
    state.videoMeta = { duration: video.duration };
    els.startTime.value = "0";
    els.endTime.value = video.duration.toFixed(2);
    syncSourcePreviewControls({ preserveCurrent: false });
    updateEstimate();
    await drawSourcePreviewFrame(0);
  }

  function handleSourceTimingInputChange() {
    updateEstimate();
    if (!state.sourcePreview.video) return;
    const range = syncSourcePreviewControls({ preserveCurrent: false });
    void drawSourcePreviewFrame(range.start);
  }

  function waitForVideoPaint(video) {
    return new Promise((resolve) => {
      void video;
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => resolve());
      } else {
        setTimeout(resolve, 0);
      }
    });
  }

  function safeVideoTime(video, time) {
    const duration = Number.isFinite(video.duration) ? video.duration : time;
    const upperBound = Math.max(0, duration - VIDEO_SEEK_EPSILON);
    return Math.min(Math.max(0, time), upperBound);
  }

  function isVideoAtTarget(video, target, previousTime) {
    if (video.readyState < 2) return false;
    if (Math.abs(video.currentTime - target) <= VIDEO_SEEK_EPSILON) return true;
    return Number.isFinite(previousTime) &&
      Math.abs(previousTime - target) <= VIDEO_SEEK_EPSILON &&
      Math.abs(video.currentTime - previousTime) <= VIDEO_SEEK_EPSILON;
  }

  function seekVideo(video, time, { previousTime = Number.NaN } = {}) {
    const target = safeVideoTime(video, time);
    return new Promise((resolve, reject) => {
      let settled = false;
      let timeoutId = null;

      const cleanup = () => {
        if (timeoutId !== null) clearTimeout(timeoutId);
        video.removeEventListener("seeked", onSeeked);
        video.removeEventListener("error", onError);
      };

      const finish = () => {
        if (settled) return;
        settled = true;
        cleanup();
        waitForVideoPaint(video).then(resolve);
      };

      const fail = (error) => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(error);
      };

      const onSeeked = () => {
        finish();
      };

      const onError = () => {
        fail(new Error("视频 seek 失败"));
      };

      if (isVideoAtTarget(video, target, previousTime)) {
        finish();
        return;
      }

      video.addEventListener("seeked", onSeeked, { once: true });
      video.addEventListener("error", onError, { once: true });
      timeoutId = setTimeout(() => {
        if (isVideoAtTarget(video, target, previousTime)) {
          finish();
        } else {
          fail(new Error(`视频 seek 超时: ${target.toFixed(2)}s`));
        }
      }, VIDEO_SEEK_TIMEOUT_MS);

      try {
        video.currentTime = target;
        setTimeout(() => {
          if (isVideoAtTarget(video, target, previousTime)) finish();
        }, 0);
      } catch (error) {
        fail(error);
      }
    });
  }

  async function extractVideoFrames(file) {
    const { video, url } = await loadVideo(file);
    try {
      const start = Math.max(0, Number(els.startTime.value) || 0);
      const end = Math.min(Number(els.endTime.value) || video.duration, video.duration);
      const fps = Math.max(1, Number(els.fpsInput.value) || 1);
      assertResourceBudget(
        fps <= ResourceBudget.maxVideoFps,
        resourceBudgetError("视频抽帧", `FPS ${fps} 超过上限 ${ResourceBudget.maxVideoFps}`)
      );
      if (end <= start) throw new Error("结束时间必须大于起始时间。");
      const frameCount = Math.max(1, Math.ceil((end - start) * fps));
      const framePixels = assertCanvasBudget(video.videoWidth, video.videoHeight, "视频抽帧单帧");
      assertFrameCollectionBudget("视频抽帧", [], {
        frameCount,
        totalPixels: framePixels * frameCount,
        width: video.videoWidth,
        height: video.videoHeight
      });
      const frames = [];
      let previousTime = Number.NaN;

      await runWithProgress("视频抽帧", frameCount, async (progress) => {
        for (let i = 0; i < frameCount; i++) {
          if (state.cancelRequested) throw new Error("任务已取消");
          const time = safeVideoTime(video, Math.min(end, start + i / fps));
          await seekVideo(video, time, { previousTime });
          previousTime = time;
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
          frames.push(createFrame(canvas, `${stripExtension(file.name)}_${String(i + 1).padStart(4, "0")}.png`, "video", Math.round(1000 / fps)));
          progress(i + 1);
          await sleep(0);
        }
      });
      setFrames(frames, stripExtension(file.name));
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function importGifFrames(file) {
    if (!window.Gifuct?.parseGIF || !window.Gifuct?.decompressFrames) {
      throw new Error("GIF 解码库未加载，请检查 lib/gifuct.bundle.js。");
    }
    assertResourceBudget(
      !Number.isFinite(file.size) || file.size <= ResourceBudget.maxGifFileBytes,
      resourceBudgetError("GIF 导入", `文件 ${formatSize(file.size)} 超过上限 ${formatSize(ResourceBudget.maxGifFileBytes)}`)
    );
    const buffer = await file.arrayBuffer();
    const parsed = window.Gifuct.parseGIF(buffer);
    const width = parsed.lsd.width;
    const height = parsed.lsd.height;
    const framePixels = assertCanvasBudget(width, height, "GIF 导入单帧");
    const decoded = window.Gifuct.decompressFrames(parsed, true);
    assertFrameCollectionBudget("GIF 导入", [], {
      frameCount: decoded.length,
      totalPixels: framePixels * decoded.length,
      width,
      height
    });
    const work = document.createElement("canvas");
    work.width = width;
    work.height = height;
    const ctx = work.getContext("2d");
    const frames = [];

    await runWithProgress("GIF 解码", decoded.length, async (progress) => {
      for (let i = 0; i < decoded.length; i++) {
        if (state.cancelRequested) throw new Error("任务已取消");
        const frame = decoded[i];
        const before = ctx.getImageData(0, 0, width, height);
        const patch = new ImageData(frame.patch, frame.dims.width, frame.dims.height);
        ctx.putImageData(patch, frame.dims.left, frame.dims.top);
        frames.push(createFrame(work, `${stripExtension(file.name)}_${String(i + 1).padStart(4, "0")}.png`, "gif", frame.delay || 100));

        if (frame.disposalType === 2) {
          ctx.clearRect(frame.dims.left, frame.dims.top, frame.dims.width, frame.dims.height);
        } else if (frame.disposalType === 3) {
          ctx.putImageData(before, 0, 0);
        }

        progress(i + 1);
        await sleep(0);
      }
    });
    setFrames(frames, stripExtension(file.name));
  }

  function stripExtension(name) {
    return String(name || "frames").replace(/\.[^.]+$/, "");
  }

  async function runWithProgress(label, total, task) {
    state.cancelRequested = false;
    state.sourceProcessing = true;
    updateSourceSelectionState();
    els.cancelButton.disabled = state.exporting;
    els.progressBar.value = 0;
    els.progressText.textContent = `${label}: 0%`;
    setStatus(label);
    const progress = (done) => {
      const percent = total ? Math.round((done / total) * 100) : 0;
      els.progressBar.value = percent;
      els.progressText.textContent = `${label}: ${percent}%`;
    };
    try {
      await task(progress);
      els.progressBar.value = 100;
      els.progressText.textContent = `${label}: 完成`;
    } catch (error) {
      els.progressText.textContent = error.message;
      log(error.message);
      throw error;
    } finally {
      state.cancelRequested = false;
      state.sourceProcessing = false;
      els.cancelButton.disabled = true;
      updateSourceSelectionState();
    }
  }

  function cancelCurrentJob() {
    state.cancelRequested = true;
    els.progressText.textContent = "正在取消...";
  }

  function getPixelFromCanvas(canvas, x, y) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const data = ctx.getImageData(clamp(Math.floor(x), 0, canvas.width - 1), clamp(Math.floor(y), 0, canvas.height - 1), 1, 1).data;
    return { r: data[0], g: data[1], b: data[2] };
  }

  function autoSampleCorners() {
    const frame = store.selectedFrame;
    if (!frame) return;
    const canvas = frame.originalCanvas;
    const points = [
      [0, 0],
      [canvas.width - 1, 0],
      [0, canvas.height - 1],
      [canvas.width - 1, canvas.height - 1]
    ];
    state.samples = points.map(([x, y]) => getPixelFromCanvas(canvas, x, y));
    renderSamples();
    renderPreview();
  }

  function renderSamples() {
    els.sampleCount.textContent = `${state.samples.length} 个样本`;
    if (!state.samples.length) {
      els.sampleList.innerHTML = '<span class="section-note">尚未取样。</span>';
      return;
    }
    els.sampleList.innerHTML = state.samples.map((sample, index) => `
      <span class="sample-chip">
        <span class="swatch" style="background: rgb(${sample.r}, ${sample.g}, ${sample.b})"></span>
        rgb(${sample.r}, ${sample.g}, ${sample.b})
        <button type="button" data-sample-index="${index}">删</button>
      </span>
    `).join("");
  }

  function getKeyerParamsKey(samples, params) {
    return JSON.stringify({ mode: state.removalMode, samples, params });
  }

  function clearKeyerPreview(message = "先预览当前帧效果，再确认批量应用。", shouldRender = true) {
    state.keyerPreview = { frameId: null, canvas: null, paramsKey: "" };
    if (!state.batchApplying) els.confirmKeyerButton.disabled = true;
    els.keyerPreviewStatus.textContent = message;
    if (shouldRender) renderPreview();
  }

  function setBatchProgress(done, total, message = "") {
    const percent = total ? Math.round((done / total) * 100) : 0;
    els.batchKeyerProgressBar.value = percent;
    els.batchKeyerProgressText.textContent = message || `批量去背景：${done} / ${total}`;
  }

  function setControlsDisabled(selector, disabled, except = null) {
    $$(selector).forEach((control) => {
      if (control === except) return;
      control.disabled = disabled;
    });
  }

  function setBatchUiBusy(isBusy) {
    state.batchApplying = isBusy;
    document.body.dataset.batchApplying = String(isBusy);
    setControlsDisabled(".keyer-controls button, .keyer-controls input, .preview-modes input", isBusy, els.confirmKeyerButton);
    setControlsDisabled('[data-testid="workset-controls"] button, [data-testid="workset-controls"] input', isBusy);
    setControlsDisabled("#frame-grid button, #frame-grid input", isBusy);
    setControlsDisabled(".export-grid button, .export-grid input, .export-grid select", isBusy);

    els.confirmKeyerButton.textContent = isBusy ? STOP_BATCH_KEYER_LABEL : CONFIRM_KEYER_LABEL;
    els.confirmKeyerButton.classList.toggle("is-danger", isBusy);
    els.confirmKeyerButton.disabled = isBusy ? false : !state.keyerPreview.canvas;
    updateBatchHistoryControls();
  }

  function cancelBatchKeyerApply() {
    if (!state.batchApplying) return;
    state.cancelRequested = true;
    els.confirmKeyerButton.disabled = true;
    els.confirmKeyerButton.textContent = STOPPING_BATCH_KEYER_LABEL;
    els.keyerPreviewStatus.textContent = "正在停止批量应用，当前帧处理完成后停止。";
    els.batchKeyerProgressText.textContent = "正在停止批量应用...";
    log("正在停止批量应用。");
  }

  function updateBatchHistoryControls() {
    els.batchUndoKeyerButton.disabled = state.batchApplying || state.batchHistory.undo.length === 0;
    els.batchRedoKeyerButton.disabled = state.batchApplying || state.batchHistory.redo.length === 0;
  }

  function deleteWorksetFrames() {
    if (state.batchApplying || state.exporting) return;
    const frames = store.workset;
    if (!frames.length) {
      log("请先勾选要删除的帧。");
      return;
    }
    if (!window.confirm(`确认删除工作集中的 ${frames.length} 帧吗？此操作不可撤销。`)) return;
    store.removeMany(frames.map((frame) => frame.id));
    state.batchHistory.undo = [];
    state.batchHistory.redo = [];
    clearKeyerPreview("帧列表或工作集已变更，请重新预览。", false);
    renderFrameGrid();
    updateBatchHistoryControls();
    log(`已删除工作集中的 ${frames.length} 帧。`);
  }

  function setExportUiBusy(operation, button, isBusy) {
    if (isBusy) {
      state.exporting = true;
      document.body.dataset.exporting = operation;
      state.exportDisabledControls = Array.from(document.querySelectorAll("button, input, select")).map((control) => ({
        control,
        disabled: control.disabled
      }));
      if (button) {
        button.dataset.exportOriginalLabel = button.textContent;
        button.textContent = EXPORT_BUSY_LABELS[operation];
      }
      state.exportDisabledControls.forEach(({ control }) => {
        control.disabled = true;
      });
      return;
    }

    state.exportDisabledControls.forEach(({ control, disabled }) => {
      control.disabled = disabled;
    });
    state.exportDisabledControls = [];
    if (button?.dataset.exportOriginalLabel) {
      button.textContent = button.dataset.exportOriginalLabel;
      delete button.dataset.exportOriginalLabel;
    }
    state.exporting = false;
    delete document.body.dataset.exporting;
  }

  async function runExportOperation(operation, button, task) {
    if (state.exporting) return false;
    setExportUiBusy(operation, button, true);
    setStatus(EXPORT_BUSY_LABELS[operation]);
    try {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await task();
      return true;
    } finally {
      setExportUiBusy(operation, button, false);
    }
  }

  function ensureKeyerSamples() {
    if (!state.samples.length) autoSampleCorners();
    if (!state.samples.length) throw new Error("没有可用背景样本");
    return state.samples.map((sample) => ({ ...sample }));
  }

  function getRemovalInputs() {
    const params = Keyer.getParams();
    const samples = state.removalMode === "keyer" ? ensureKeyerSamples() : [];
    return { samples, params };
  }

  function getKeyerPreviewCanvas(frame) {
    if (!frame || state.keyerPreview.frameId !== frame.id) return null;
    return state.keyerPreview.canvas;
  }

  async function prepareKeyerPreview() {
    const frame = store.selectedFrame;
    if (!frame) throw new Error("请先生成或导入帧。");
    assertCanvasBudget(frame.originalCanvas.width, frame.originalCanvas.height, "去背景预览单帧");
    const { samples, params } = getRemovalInputs();
    const previewCanvas = state.removalMode === "ai"
      ? await applyAiSubjectRemoval(frame.originalCanvas)
      : getRemovalEngine().apply(frame.originalCanvas, samples, params);
    state.keyerPreview = {
      frameId: frame.id,
      canvas: previewCanvas,
      paramsKey: getKeyerParamsKey(samples, params)
    };
    if (!state.batchApplying) els.confirmKeyerButton.disabled = false;
    els.keyerPreviewStatus.textContent = `已预览 ${frame.name}，确认后将应用到 ${store.workset.length} 帧。`;
    renderPreview();
    log("已生成当前帧去背景预览。");
    return state.keyerPreview.canvas;
  }

  function captureFrameEditState(frame) {
    return {
      id: frame.id,
      editCanvas: frame.editCanvas ? cloneCanvas(frame.editCanvas) : null,
      keyed: frame.keyed,
      manualEdited: frame.manualEdited
    };
  }

  function captureBatchState(frames) {
    return frames.map(captureFrameEditState);
  }

  function captureBatchStateForIds(entries) {
    return entries
      .map((entry) => store.frames.find((frame) => frame.id === entry.id))
      .filter(Boolean)
      .map(captureFrameEditState);
  }

  function pushBatchHistory(frames) {
    state.batchHistory.undo.push(captureBatchState(frames));
    if (state.batchHistory.undo.length > 20) state.batchHistory.undo.shift();
    state.batchHistory.redo = [];
    updateBatchHistoryControls();
  }

  function restoreBatchHistoryEntry(entry) {
    entry.forEach((snapshot) => {
      const frame = store.frames.find((item) => item.id === snapshot.id);
      if (!frame) return;
      frame.editCanvas = snapshot.editCanvas ? cloneCanvas(snapshot.editCanvas) : null;
      frame.keyed = snapshot.keyed;
      frame.manualEdited = snapshot.manualEdited;
    });
    renderFrameGrid();
    updateBatchHistoryControls();
  }

  async function commitKeyerPreviewToWorkset() {
    if (state.batchApplying) {
      cancelBatchKeyerApply();
      return;
    }
    if (!state.keyerPreview.canvas) throw new Error("请先预览当前帧效果。");
    const frames = store.workset;
    if (!frames.length) throw new Error("没有工作集帧可处理。");
    assertFrameCollectionBudget("批量去背景", frames, { getCanvas: (frame) => frame.originalCanvas });
    const { samples, params } = getRemovalInputs();
    if (state.keyerPreview.paramsKey !== getKeyerParamsKey(samples, params)) {
      clearKeyerPreview("参数或样本已变更，请重新预览。");
      throw new Error("参数或样本已变更，请重新预览。");
    }
    pushBatchHistory(frames);
    let completed = 0;
    setBatchUiBusy(true);
    setBatchProgress(0, frames.length);
    try {
      await runWithProgress(`批量去背景 ${frames.length} 帧`, frames.length, async (progress) => {
        for (let i = 0; i < frames.length; i++) {
          if (state.cancelRequested) throw new Error(BATCH_CANCEL_MESSAGE);
          frames[i].editCanvas = state.removalMode === "ai"
            ? await applyAiSubjectRemoval(frames[i].originalCanvas)
            : getRemovalEngine().apply(frames[i].originalCanvas, samples, params);
          frames[i].keyed = true;
          completed = i + 1;
          progress(completed);
          setBatchProgress(completed, frames.length);
          await sleep(0);
        }
      });
      clearKeyerPreview("已应用到工作集，可继续预览新参数。", false);
      setBatchProgress(frames.length, frames.length, "批量去背景：完成");
      log("批量去背景完成，原始帧已保留。");
    } catch (error) {
      if (error.message !== BATCH_CANCEL_MESSAGE) throw error;
      setBatchProgress(completed, frames.length, `${BATCH_CANCEL_MESSAGE}：${completed} / ${frames.length}`);
      els.keyerPreviewStatus.textContent = `${BATCH_CANCEL_MESSAGE}，已处理 ${completed} / ${frames.length} 帧。可继续应用或撤销。`;
      log(`${BATCH_CANCEL_MESSAGE}，已处理 ${completed} / ${frames.length} 帧。`);
    } finally {
      setBatchUiBusy(false);
      renderFrameGrid();
      updateBatchHistoryControls();
    }
  }

  async function applyKeyerToWorkset() {
    if (!state.keyerPreview.canvas) await prepareKeyerPreview();
    await commitKeyerPreviewToWorkset();
  }

  function undoBatchKeyer() {
    const entry = state.batchHistory.undo.pop();
    if (!entry) return;
    const current = captureBatchStateForIds(entry);
    if (current.length) state.batchHistory.redo.push(current);
    clearKeyerPreview("批量去背景已撤销。", false);
    restoreBatchHistoryEntry(entry);
    log("已撤销上一次批量去背景。");
  }

  function redoBatchKeyer() {
    const entry = state.batchHistory.redo.pop();
    if (!entry) return;
    const current = captureBatchStateForIds(entry);
    if (current.length) state.batchHistory.undo.push(current);
    clearKeyerPreview("批量去背景已重做。", false);
    restoreBatchHistoryEntry(entry);
    log("已重做批量去背景。");
  }

  function drawChecker(ctx, width, height) {
    drawCheckerRect(ctx, 0, 0, width, height);
  }

  function drawCheckerRect(ctx, x, y, width, height) {
    const size = 16;
    for (let row = 0; row < height; row += size) {
      for (let col = 0; col < width; col += size) {
        const absoluteX = x + col;
        const absoluteY = y + row;
        ctx.fillStyle = ((Math.floor(absoluteX / size) + Math.floor(absoluteY / size)) % 2 === 0) ? "#eef2f6" : "#d6dde5";
        ctx.fillRect(absoluteX, absoluteY, size, size);
      }
    }
  }

  function drawCanvasContain(target, source, background = "checker") {
    return drawCanvasContainInRect(target, source, { x: 0, y: 0, width: target.width, height: target.height }, background);
  }

  function drawCanvasContainInRect(target, source, rect, background = "checker") {
    const ctx = target.getContext("2d");
    ctx.clearRect(rect.x, rect.y, rect.width, rect.height);
    if (background === "checker") drawCheckerRect(ctx, rect.x, rect.y, rect.width, rect.height);
    if (background === "solid") {
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
    }
    const ratio = Math.min(rect.width / source.width, rect.height / source.height);
    const width = source.width * ratio;
    const height = source.height * ratio;
    const x = rect.x + (rect.width - width) / 2;
    const y = rect.y + (rect.height - height) / 2;
    ctx.drawImage(source, x, y, width, height);
    return { x, y, width, height, ratio };
  }

  function renderPreview() {
    const frame = store.selectedFrame;
    const canvas = els.previewCanvas;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!frame) {
      drawChecker(ctx, canvas.width, canvas.height);
      return;
    }
    const mode = state.previewMode;
    const previewCanvas = getKeyerPreviewCanvas(frame);
    const displayCanvas = previewCanvas || getFrameCanvas(frame);
    if (mode === "original" && (previewCanvas || frame.editCanvas)) {
      const half = canvas.width / 2;
      const originalCompareLeftRect = { x: 0, y: 0, width: half, height: canvas.height };
      const originalCompareRightRect = { x: half, y: 0, width: half, height: canvas.height };
      drawCanvasContainInRect(canvas, frame.originalCanvas, originalCompareLeftRect, "checker");
      drawCanvasContainInRect(canvas, displayCanvas, originalCompareRightRect, "checker");
      ctx.save();
      ctx.strokeStyle = "rgba(15, 23, 42, 0.2)";
      ctx.beginPath();
      ctx.moveTo(half, 0);
      ctx.lineTo(half, canvas.height);
      ctx.stroke();
      ctx.restore();
      return;
    }
    drawCanvasContain(canvas, displayCanvas, mode === "solid" ? "solid" : "checker");
  }

  function renderAnimationFrame() {
    const frame = store.selectedFrame || store.workset[0];
    const canvas = els.animationCanvas;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!frame) {
      drawChecker(ctx, canvas.width, canvas.height);
      return;
    }
    drawCanvasContain(canvas, getFrameCanvas(frame), "checker");
  }

  function playAnimationPreview() {
    if (state.playTimer) {
      clearInterval(state.playTimer);
      state.playTimer = null;
      $("#play-preview").textContent = "播放预览";
      return;
    }
    const frames = store.workset;
    if (!frames.length) return;
    let index = 0;
    $("#play-preview").textContent = "停止预览";
    state.playTimer = setInterval(() => {
      store.select(frames[index % frames.length].id);
      renderAnimationFrame();
      updateFrameSelectionUi();
      index += 1;
    }, Math.max(40, frames[0].delay || 120));
  }

  function getPreviewPoint(event) {
    const frame = store.selectedFrame;
    if (!frame) return null;
    const rect = els.previewCanvas.getBoundingClientRect();
    const canvasPoint = {
      x: (event.clientX - rect.left) * (els.previewCanvas.width / rect.width),
      y: (event.clientY - rect.top) * (els.previewCanvas.height / rect.height)
    };
    const draw = drawCanvasContain(document.createElement("canvas"), frame.originalCanvas);
    const ratio = Math.min(els.previewCanvas.width / frame.originalCanvas.width, els.previewCanvas.height / frame.originalCanvas.height);
    const width = frame.originalCanvas.width * ratio;
    const height = frame.originalCanvas.height * ratio;
    const x = (els.previewCanvas.width - width) / 2;
    const y = (els.previewCanvas.height - height) / 2;
    if (canvasPoint.x < x || canvasPoint.y < y || canvasPoint.x > x + width || canvasPoint.y > y + height) return null;
    return {
      x: (canvasPoint.x - x) / ratio,
      y: (canvasPoint.y - y) / ratio
    };
  }

  function pushEditorHistory() {
    const ctx = els.editorCanvas.getContext("2d");
    pushEditorHistorySnapshot(ctx.getImageData(0, 0, els.editorCanvas.width, els.editorCanvas.height));
  }

  function pushEditorHistorySnapshot(imageData) {
    state.editor.history.push(imageData);
    if (state.editor.history.length > 30) state.editor.history.shift();
    state.editor.redo = [];
  }

  function restoreEditorImage(imageData) {
    els.editorCanvas.getContext("2d").putImageData(imageData, 0, 0);
  }

  function getEditorOperationButton(operation) {
    const selector = EDITOR_OPERATION_BUTTON_SELECTORS[operation];
    return selector ? $(selector) : null;
  }

  function setEditorOperationBusy(operation, isBusy) {
    const button = getEditorOperationButton(operation);
    if (isBusy) {
      state.editor.operation = operation;
      document.body.dataset.editorOperation = operation;
      if (button && !button.dataset.busyOriginalLabel) button.dataset.busyOriginalLabel = button.textContent;
      if (button) button.textContent = EDITOR_OPERATION_BUSY_LABELS[operation] || `${button.dataset.busyOriginalLabel}进行中`;
    }

    setControlsDisabled(".editor-shell button, .editor-shell input", isBusy);
    els.editorCanvas.classList.toggle("is-editor-busy", isBusy);

    if (!isBusy) {
      if (button?.dataset.busyOriginalLabel) {
        button.textContent = button.dataset.busyOriginalLabel;
        delete button.dataset.busyOriginalLabel;
      }
      state.editor.operation = null;
      delete document.body.dataset.editorOperation;
    }
  }

  async function runEditorOperation(operation, action) {
    if (state.editor.operation) return false;
    setEditorOperationBusy(operation, true);
    try {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await action();
      return true;
    } finally {
      setEditorOperationBusy(operation, false);
    }
  }

  async function applyEditorAiSubjectRemoval() {
    return runEditorOperation("ai", async () => {
      const canvas = els.editorCanvas;
      if (!canvas.width || !canvas.height) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      const before = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const source = cloneCanvas(canvas);
      const result = await applyAiSubjectRemoval(source);
      pushEditorHistorySnapshot(before);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(result, 0, 0, canvas.width, canvas.height);
      log("AI 主体识别已应用到当前编辑画布。");
    });
  }

  function openEditor(frameId) {
    const frame = store.frames.find((item) => item.id === frameId);
    if (!frame) return;
    state.editor.frameId = frameId;
    state.editor.history = [];
    state.editor.redo = [];
    const source = getFrameCanvas(frame);
    els.editorCanvas.width = source.width;
    els.editorCanvas.height = source.height;
    els.editorCanvas.getContext("2d").drawImage(source, 0, 0);
    els.editorCanvas.style.transform = `scale(${Number(els.editorZoom.value) / 100})`;
    if (typeof els.editorDialog.showModal === "function") els.editorDialog.showModal();
    else els.editorDialog.setAttribute("open", "");
  }

  function setEditorTool(tool) {
    if (state.editor.operation) return;
    state.editor.tool = tool;
    $$(".editor-tools [data-tool]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.tool === tool);
    });
  }

  function editorPoint(event) {
    const rect = els.editorCanvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (els.editorCanvas.width / rect.width),
      y: (event.clientY - rect.top) * (els.editorCanvas.height / rect.height)
    };
  }

  function drawEditorStroke(from, to) {
    const ctx = els.editorCanvas.getContext("2d");
    const size = Number(els.brushSize.value);
    ctx.save();
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (state.editor.tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      ctx.globalAlpha = Number(els.brushAlpha.value) / 100;
      ctx.strokeStyle = els.editorColor.value;
    }
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
  }

  function colorToRgba(hex, alpha = 1) {
    const value = hex.replace("#", "");
    return {
      r: parseInt(value.slice(0, 2), 16),
      g: parseInt(value.slice(2, 4), 16),
      b: parseInt(value.slice(4, 6), 16),
      a: Math.round(alpha * 255)
    };
  }

  function floodFill(canvas, start, mode) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const sx = Math.floor(start.x);
    const sy = Math.floor(start.y);
    if (sx < 0 || sy < 0 || sx >= canvas.width || sy >= canvas.height) return;
    const targetIndex = (sy * canvas.width + sx) * 4;
    const target = [data[targetIndex], data[targetIndex + 1], data[targetIndex + 2], data[targetIndex + 3]];
    const fill = mode === "transparent-fill" ? { r: 0, g: 0, b: 0, a: 0 } : colorToRgba(els.editorColor.value, Number(els.brushAlpha.value) / 100);
    const tolerance = 24;
    const stack = [[sx, sy]];
    const seen = new Uint8Array(canvas.width * canvas.height);
    while (stack.length) {
      const [x, y] = stack.pop();
      if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) continue;
      const pixel = y * canvas.width + x;
      if (seen[pixel]) continue;
      seen[pixel] = 1;
      const i = pixel * 4;
      const diff = Math.abs(data[i] - target[0]) + Math.abs(data[i + 1] - target[1]) + Math.abs(data[i + 2] - target[2]) + Math.abs(data[i + 3] - target[3]);
      if (diff > tolerance * 4) continue;
      data[i] = fill.r;
      data[i + 1] = fill.g;
      data[i + 2] = fill.b;
      data[i + 3] = fill.a;
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    ctx.putImageData(imageData, 0, 0);
  }

  function applyEditorAlphaSoften() {
    pushEditorHistory();
    const canvas = els.editorCanvas;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const copy = new Uint8ClampedArray(imageData.data);
    const data = imageData.data;
    for (let y = 1; y < canvas.height - 1; y++) {
      for (let x = 1; x < canvas.width - 1; x++) {
        let alphaTotal = 0;
        let minAlpha = 255;
        let maxAlpha = 0;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const alpha = copy[((y + oy) * canvas.width + x + ox) * 4 + 3];
            alphaTotal += alpha;
            minAlpha = Math.min(minAlpha, alpha);
            maxAlpha = Math.max(maxAlpha, alpha);
          }
        }
        if (minAlpha === maxAlpha) continue;
        data[(y * canvas.width + x) * 4 + 3] = Math.round(alphaTotal / 9);
      }
    }
    ctx.putImageData(imageData, 0, 0);
    log("已柔化单帧边缘。");
  }

  async function softenEditorAlpha() {
    return runEditorOperation("soften", applyEditorAlphaSoften);
  }

  function saveEditor() {
    const frame = store.frames.find((item) => item.id === state.editor.frameId);
    if (!frame) return;
    frame.editCanvas = cloneCanvas(els.editorCanvas);
    frame.manualEdited = true;
    renderFrameGrid();
    renderPreview();
    log(`已保存单帧编辑: ${frame.name}`);
  }

  function getExportFrames() {
    const frames = store.workset;
    if (!frames.length) throw new Error("没有工作集帧可导出");
    return frames;
  }

  function makeExportName(suffix) {
    const base = (els.exportName.value || "frames").replace(/[^\w\u4e00-\u9fa5-]+/g, "_");
    return `${base}${suffix}`;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function exportPngZip() {
    return runExportOperation("png", els.exportPngZip, async () => {
    const frames = getExportFrames();
    const zip = new JSZip();
    const size = els.exportSize.value;
    assertExportResourceBudget("PNG ZIP 导出", frames, size);
    await runWithProgress("PNG ZIP 导出", frames.length, async (progress) => {
      for (let i = 0; i < frames.length; i++) {
        if (state.cancelRequested) throw new Error("任务已取消");
        const canvas = scaleCanvas(getFrameCanvas(frames[i]), size);
        const blob = await canvasToBlob(canvas);
        zip.file(`${String(i + 1).padStart(4, "0")}_${frames[i].name.replace(/\.[^.]+$/, ".png")}`, blob);
        progress(i + 1);
        await sleep(0);
      }
    });
    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, makeExportName("_png.zip"));
    });
  }

  function findAlphaBounds(canvas) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    let minX = canvas.width;
    let minY = canvas.height;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        if (data[(y * canvas.width + x) * 4 + 3] > 0) {
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }
    if (maxX < 0) return { x: 0, y: 0, width: canvas.width, height: canvas.height, trimmed: false };
    return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1, trimmed: true };
  }

  function nextPowerOfTwo(value) {
    let power = 1;
    while (power < value) power *= 2;
    return power;
  }

  function validateSpriteSheetAtlasSize(atlasWidth, atlasHeight, maxAtlas) {
    if (atlasWidth > maxAtlas) {
      throw new Error(`图集宽度 ${atlasWidth}px 超过图集尺寸 ${maxAtlas}px，请增大图集尺寸、降低导出分辨率、减少工作集帧或关闭 2n 对齐。`);
    }
    if (atlasHeight > maxAtlas) {
      throw new Error(`图集高度 ${atlasHeight}px 超过图集尺寸 ${maxAtlas}px，请增大图集尺寸、降低导出分辨率、减少工作集帧或关闭 2n 对齐。`);
    }
    assertCanvasBudget(atlasWidth, atlasHeight, "Sprite Sheet 图集", ResourceBudget.maxAtlasPixels);
  }

  function packSpriteSheetItems(prepared, padding, maxAtlas, powerOfTwo) {
    let x = padding;
    let y = padding;
    let rowHeight = 0;
    let atlasWidth = padding;
    let atlasHeight = padding;

    for (const item of prepared) {
      if (x > padding && x + item.canvas.width + padding > maxAtlas) {
        x = padding;
        y += rowHeight + padding;
        rowHeight = 0;
      }
      item.x = x;
      item.y = y;
      x += item.canvas.width + padding;
      rowHeight = Math.max(rowHeight, item.canvas.height);
      atlasWidth = Math.max(atlasWidth, x);
      atlasHeight = Math.max(atlasHeight, y + rowHeight + padding);
    }

    if (powerOfTwo) {
      atlasWidth = nextPowerOfTwo(atlasWidth);
      atlasHeight = nextPowerOfTwo(atlasHeight);
    }

    return { atlasWidth, atlasHeight };
  }

  function gifColorToRgb(color) {
    return {
      r: (color >> 16) & 255,
      g: (color >> 8) & 255,
      b: color & 255
    };
  }

  function colorDistanceSquared(color, r, g, b) {
    const rgb = gifColorToRgb(color);
    const dr = rgb.r - r;
    const dg = rgb.g - g;
    const db = rgb.b - b;
    return dr * dr + dg * dg + db * db;
  }

  function pickGifTransparentColor(imageData) {
    const scores = GIF_TRANSPARENT_COLOR_CANDIDATES.map((color) => ({
      color,
      minDistance: Infinity
    }));
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < GIF_TRANSPARENT_ALPHA_THRESHOLD) continue;
      for (const score of scores) {
        score.minDistance = Math.min(score.minDistance, colorDistanceSquared(score.color, data[i], data[i + 1], data[i + 2]));
      }
    }

    scores.sort((a, b) => b.minDistance - a.minDistance);
    return scores[0].color;
  }

  function prepareGifFrameImageData(source, width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const transparentColor = pickGifTransparentColor(imageData);
    const transparentRgb = gifColorToRgb(transparentColor);
    const data = imageData.data;
    let hasTransparent = false;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < GIF_TRANSPARENT_ALPHA_THRESHOLD) {
        data[i] = transparentRgb.r;
        data[i + 1] = transparentRgb.g;
        data[i + 2] = transparentRgb.b;
        data[i + 3] = 255;
        hasTransparent = true;
        continue;
      }

      data[i + 3] = 255;
      if (data[i] === transparentRgb.r && data[i + 1] === transparentRgb.g && data[i + 2] === transparentRgb.b) {
        data[i] = data[i] === 255 ? 254 : data[i] + 1;
      }
    }

    return {
      imageData,
      transparentColor: hasTransparent ? transparentColor : null
    };
  }

  async function exportSpriteSheet() {
    return runExportOperation("spritesheet", els.exportSpriteSheet, async () => {
    const frames = getExportFrames();
    const size = els.exportSize.value;
    const padding = Number(els.sheetPadding.value) || 0;
    const maxAtlas = Number(els.atlasSize.value) || 2048;
    const trim = els.trimTransparent.checked;
    const exportBudget = assertExportResourceBudget("Sprite Sheet 导出", frames, size);
    if (!trim) {
      const estimatedPrepared = exportBudget.sizes.map((item) => ({ canvas: item }));
      const estimatedAtlas = packSpriteSheetItems(estimatedPrepared, padding, maxAtlas, els.powerOfTwo.checked);
      validateSpriteSheetAtlasSize(estimatedAtlas.atlasWidth, estimatedAtlas.atlasHeight, maxAtlas);
    }
    const prepared = frames.map((frame) => {
      const source = scaleCanvas(getFrameCanvas(frame), size);
      const bounds = trim ? findAlphaBounds(source) : { x: 0, y: 0, width: source.width, height: source.height, trimmed: false };
      const canvas = document.createElement("canvas");
      canvas.width = bounds.width;
      canvas.height = bounds.height;
      canvas.getContext("2d").drawImage(source, bounds.x, bounds.y, bounds.width, bounds.height, 0, 0, bounds.width, bounds.height);
      return { frame, source, canvas, bounds };
    });

    const { atlasWidth, atlasHeight } = packSpriteSheetItems(prepared, padding, maxAtlas, els.powerOfTwo.checked);
    validateSpriteSheetAtlasSize(atlasWidth, atlasHeight, maxAtlas);

    const atlas = document.createElement("canvas");
    atlas.width = atlasWidth;
    atlas.height = atlasHeight;
    const ctx = atlas.getContext("2d");
    ctx.clearRect(0, 0, atlas.width, atlas.height);
    prepared.forEach((item) => ctx.drawImage(item.canvas, item.x, item.y));

    const metadata = {
      image: "spritesheet.png",
      width: atlas.width,
      height: atlas.height,
      frames: prepared.map((item, index) => ({
        name: item.frame.name,
        index,
        frame: { x: item.x, y: item.y, w: item.canvas.width, h: item.canvas.height },
        sourceSize: { w: item.source.width, h: item.source.height },
        trimmed: item.bounds.trimmed,
        spriteSourceSize: { x: item.bounds.x, y: item.bounds.y, w: item.bounds.width, h: item.bounds.height }
      }))
    };
    const texturePacker = {
      frames: Object.fromEntries(metadata.frames.map((frame) => [frame.name, {
        frame: frame.frame,
        rotated: false,
        trimmed: frame.trimmed,
        spriteSourceSize: frame.spriteSourceSize,
        sourceSize: frame.sourceSize
      }])),
      meta: { image: "spritesheet.png", size: { w: atlas.width, h: atlas.height }, scale: "1" }
    };

    const zip = new JSZip();
    zip.file("spritesheet.png", await canvasToBlob(atlas));
    zip.file("metadata.json", JSON.stringify(metadata, null, 2));
    zip.file("spritesheet.json", JSON.stringify(texturePacker, null, 2));
    const blob = await zip.generateAsync({ type: "blob" });
    downloadBlob(blob, makeExportName("_spritesheet.zip"));
    });
  }

  async function exportGif() {
    return runExportOperation("gif", els.exportGif, async () => {
    const frames = getExportFrames();
    if (!window.GIF) throw new Error("GIF 编码库未加载，请检查 lib/gif.js。");
    const size = els.exportSize.value;
    assertExportResourceBudget("GIF 导出", frames, size);
    const first = scaleCanvas(getFrameCanvas(frames[0]), size);
    const gif = new GIF({
      workers: 2,
      quality: 10,
      workerScript: "lib/gif.worker.js",
      width: first.width,
      height: first.height,
      repeat: els.gifLoop.checked ? 0 : -1
    });
    const delayBase = Math.max(10, Number(els.gifDelay.value) || 120);
    const speed = Math.max(0.1, Number(els.gifSpeed.value) || 1);
    frames.forEach((frame) => {
      const source = scaleCanvas(getFrameCanvas(frame), size);
      const prepared = prepareGifFrameImageData(source, first.width, first.height);
      gif.setOption("transparent", prepared.transparentColor);
      gif.addFrame(prepared.imageData, { delay: Math.round((frame.delay || delayBase) / speed) });
    });

    els.progressText.textContent = "GIF 编码中...";
    await new Promise((resolve, reject) => {
      gif.on("progress", (value) => {
        els.progressBar.value = Math.round(value * 100);
        els.progressText.textContent = `GIF 编码: ${Math.round(value * 100)}%`;
      });
      gif.on("finished", (blob) => {
        downloadBlob(blob, makeExportName(".gif"));
        resolve();
      });
      gif.on("abort", () => reject(new Error("GIF 导出已取消")));
      gif.render();
    });
    });
  }

  function bindEvents() {
    els.videoInput.addEventListener("change", async () => {
      const files = Array.from(els.videoInput.files || []);
      if (!setActiveSourceFiles("video", files, "视频")) {
        state.videoMeta = null;
        releaseVideoSourcePreview("选择视频后可预览");
        updateEstimate();
        setStatus("等待选择文件");
        return;
      }
      setStatus("已选择视频");
      try {
        await loadVideoSourcePreview(files[0]);
      } catch (error) {
        state.videoMeta = null;
        releaseVideoSourcePreview("视频预览加载失败");
        log(error.message);
      }
    });

    els.gifInput.addEventListener("change", () => {
      const files = Array.from(els.gifInput.files || []);
      setActiveSourceFiles("gif", files, "GIF");
      state.videoMeta = null;
      releaseVideoSourcePreview("GIF 不支持区间预览");
      updateEstimate();
      setStatus(files.length ? "已选择 GIF" : "等待选择文件");
    });

    els.imageInput.addEventListener("change", () => {
      const files = Array.from(els.imageInput.files || []);
      setActiveSourceFiles("images", files, "图片序列");
      state.videoMeta = null;
      releaseVideoSourcePreview("图片序列不支持区间预览");
      updateEstimate();
      setStatus(files.length ? "已选择图片序列" : "等待选择文件");
    });

    els.sourceRemoveButtons.forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        clearSelectedSource();
      });
    });

    [els.startTime, els.endTime, els.fpsInput].forEach((input) => input.addEventListener("input", handleSourceTimingInputChange));
    els.sourcePreviewPlayButton.addEventListener("click", toggleSourcePreviewPlayback);
    els.sourcePreviewCurrent.addEventListener("input", () => {
      if (!state.sourcePreview.video) return;
      void drawSourcePreviewFrame(Number(els.sourcePreviewCurrent.value) || 0);
    });
    els.sourceStartRange.addEventListener("input", () => {
      els.startTime.value = els.sourceStartRange.value;
      handleSourceTimingInputChange();
    });
    els.sourceEndRange.addEventListener("input", () => {
      els.endTime.value = els.sourceEndRange.value;
      handleSourceTimingInputChange();
    });
    els.extractButton.addEventListener("click", async () => {
      try {
        if (!state.activeFiles.length) throw new Error("请先选择素材。");
        if (state.activeSource === "video") await extractVideoFrames(state.activeFiles[0]);
        if (state.activeSource === "images") await importImageSequence(state.activeFiles);
        if (state.activeSource === "gif") await importGifFrames(state.activeFiles[0]);
      } catch (error) {
        log(error.message);
        setStatus("处理失败");
      }
    });
    els.cancelButton.addEventListener("click", cancelCurrentJob);

    els.frameGrid.addEventListener("click", (event) => {
      const card = event.target.closest("[data-frame-id]");
      if (!card) return;
      if (state.batchApplying || state.exporting) return;
      const id = card.dataset.frameId;
      const action = event.target.dataset.action;
      const frame = store.frames.find((item) => item.id === id);
      if (!frame) return;
      if (action === "select-frame") store.select(id);
      if (action === "edit-frame") openEditor(id);
      if (action === "delete-frame") store.remove(id);
      if (action === "move-up") store.move(id, -1);
      if (action === "move-down") store.move(id, 1);
      if (action === "toggle-workset") frame.included = event.target.checked;
      if (["delete-frame", "toggle-workset"].includes(action)) {
        clearKeyerPreview("帧列表或工作集已变更，请重新预览。", false);
      }
      renderFrameGrid();
    });

    $("#select-all").addEventListener("click", () => {
      if (state.batchApplying || state.exporting) return;
      store.setAllIncluded(true);
      clearKeyerPreview("工作集已变更，请重新预览。", false);
      renderFrameGrid();
    });
    $("#invert-workset").addEventListener("click", () => {
      if (state.batchApplying || state.exporting) return;
      store.invertIncluded();
      clearKeyerPreview("工作集已变更，请重新预览。", false);
      renderFrameGrid();
    });
    $("#reduce-frames").addEventListener("click", () => {
      if (state.batchApplying || state.exporting) return;
      store.reduce(Math.max(2, Number($("#reduce-step").value) || 2));
      clearKeyerPreview("工作集已变更，请重新预览。", false);
      renderFrameGrid();
    });
    $("#sort-frames").addEventListener("click", () => {
      if (state.batchApplying || state.exporting) return;
      store.sortByName();
      renderFrameGrid();
    });
    els.batchDeleteWorkset.addEventListener("click", deleteWorksetFrames);
    $("#play-preview").addEventListener("click", playAnimationPreview);

    $$("input[name='removal-mode']").forEach((input) => input.addEventListener("change", () => {
      state.removalMode = input.value;
      clearKeyerPreview("去背景模式已变更，请重新预览。");
      if (state.removalMode === "ai") {
        els.aiModelStatus.textContent = getAiModeStatusMessage();
      } else {
        els.aiModelStatus.textContent = "颜色键模式使用采样颜色快速去背景。";
      }
    }));

    $("#auto-sample").addEventListener("click", () => {
      if (state.batchApplying) return;
      autoSampleCorners();
      clearKeyerPreview("样本已更新，请重新预览。");
    });
    $("#sample-mode").addEventListener("click", () => {
      if (state.batchApplying) return;
      state.sampleMode = !state.sampleMode;
      $("#sample-mode").classList.toggle("is-active", state.sampleMode);
    });
    $("#clear-samples").addEventListener("click", () => {
      if (state.batchApplying) return;
      state.samples = [];
      clearKeyerPreview("样本已清空，请重新预览。", false);
      renderSamples();
      renderPreview();
    });
    els.sampleList.addEventListener("click", (event) => {
      if (!event.target.dataset.sampleIndex) return;
      if (state.batchApplying) return;
      state.samples.splice(Number(event.target.dataset.sampleIndex), 1);
      clearKeyerPreview("样本已更新，请重新预览。", false);
      renderSamples();
      renderPreview();
    });
    els.previewCanvas.addEventListener("click", (event) => {
      if (!state.sampleMode) return;
      if (state.batchApplying) return;
      const point = getPreviewPoint(event);
      const frame = store.selectedFrame;
      if (!point || !frame) return;
      state.samples.push(getPixelFromCanvas(frame.originalCanvas, point.x, point.y));
      clearKeyerPreview("样本已更新，请重新预览。", false);
      renderSamples();
      renderPreview();
    });

    [els.toleranceInput, els.featherInput, els.despillInput, els.despillStrength].forEach((input) => {
      input.addEventListener("input", () => {
        els.toleranceValue.textContent = els.toleranceInput.value;
        els.featherValue.textContent = `${els.featherInput.value}px`;
        clearKeyerPreview("参数已更新，请重新预览。");
        log("参数已更新，请先预览再批量去背景。");
      });
    });
    $$("input[name='preview-mode']").forEach((input) => input.addEventListener("change", () => {
      state.previewMode = input.value;
      renderPreview();
    }));
    els.previewKeyerButton.addEventListener("click", async () => {
      if (state.batchApplying) return;
      try {
        await prepareKeyerPreview();
      } catch (error) {
        log(error.message);
      }
    });
    els.confirmKeyerButton.addEventListener("click", async () => {
      try {
        await commitKeyerPreviewToWorkset();
      } catch (error) {
        log(error.message);
      }
    });
    els.batchUndoKeyerButton.addEventListener("click", () => {
      if (!state.batchApplying) undoBatchKeyer();
    });
    els.batchRedoKeyerButton.addEventListener("click", () => {
      if (!state.batchApplying) redoBatchKeyer();
    });

    $$(".editor-tools [data-tool]").forEach((button) => {
      button.addEventListener("click", () => {
        if (state.editor.operation) return;
        setEditorTool(button.dataset.tool);
      });
    });
    els.editorAiSubjectButton.addEventListener("click", () => {
      if (state.editor.operation) return;
      applyEditorAiSubjectRemoval().catch((error) => log(error.message));
    });
    $("#tool-soften").addEventListener("click", () => {
      if (state.editor.operation) return;
      softenEditorAlpha().catch((error) => log(error.message));
    });
    $("#undo-button").addEventListener("click", () => {
      if (state.editor.operation) return;
      const ctx = els.editorCanvas.getContext("2d");
      const current = ctx.getImageData(0, 0, els.editorCanvas.width, els.editorCanvas.height);
      const previous = state.editor.history.pop();
      if (!previous) return;
      state.editor.redo.push(current);
      restoreEditorImage(previous);
    });
    $("#redo-button").addEventListener("click", () => {
      if (state.editor.operation) return;
      const ctx = els.editorCanvas.getContext("2d");
      const current = ctx.getImageData(0, 0, els.editorCanvas.width, els.editorCanvas.height);
      const next = state.editor.redo.pop();
      if (!next) return;
      state.editor.history.push(current);
      restoreEditorImage(next);
    });
    $("#restore-button").addEventListener("click", () => {
      if (state.editor.operation) return;
      const frame = store.frames.find((item) => item.id === state.editor.frameId);
      if (!frame) return;
      pushEditorHistory();
      els.editorCanvas.getContext("2d").drawImage(frame.originalCanvas, 0, 0);
    });
    $("#save-editor-button").addEventListener("click", () => {
      if (state.editor.operation) return;
      saveEditor();
    });
    els.editorZoom.addEventListener("input", () => {
      if (state.editor.operation) return;
      els.editorCanvas.style.transform = `scale(${Number(els.editorZoom.value) / 100})`;
    });

    els.editorCanvas.addEventListener("pointerdown", (event) => {
      if (state.editor.operation) return;
      const point = editorPoint(event);
      if (["fill", "transparent-fill", "recolor"].includes(state.editor.tool)) {
        state.editor.drawing = false;
        state.editor.start = point;
        state.editor.last = point;
        void runEditorOperation(state.editor.tool, () => {
          state.editor.snapshot = els.editorCanvas.getContext("2d").getImageData(0, 0, els.editorCanvas.width, els.editorCanvas.height);
          pushEditorHistory();
          floodFill(els.editorCanvas, state.editor.start, state.editor.tool === "recolor" ? "fill" : state.editor.tool);
        }).catch((error) => log(error.message));
        return;
      }
      state.editor.drawing = true;
      state.editor.start = point;
      state.editor.last = state.editor.start;
      state.editor.snapshot = els.editorCanvas.getContext("2d").getImageData(0, 0, els.editorCanvas.width, els.editorCanvas.height);
      pushEditorHistory();
    });
    els.editorCanvas.addEventListener("pointermove", (event) => {
      if (state.editor.operation) return;
      if (!state.editor.drawing) return;
      const point = editorPoint(event);
      if (["brush", "eraser"].includes(state.editor.tool)) {
        drawEditorStroke(state.editor.last, point);
      } else if (["rect", "ellipse"].includes(state.editor.tool)) {
        restoreEditorImage(state.editor.snapshot);
        drawEditorShape(state.editor.start, point);
      }
      state.editor.last = point;
    });
    window.addEventListener("pointerup", () => {
      state.editor.drawing = false;
    });

    [els.sourceScale, els.exportSize, els.customWidth, els.customHeight].forEach((input) => {
      input.addEventListener("input", updateExportResolutionInfo);
      input.addEventListener("change", updateExportResolutionInfo);
    });
    els.exportPngZip.addEventListener("click", () => exportPngZip().catch((error) => log(error.message)));
    els.exportSpriteSheet.addEventListener("click", () => exportSpriteSheet().catch((error) => log(error.message)));
    els.exportGif.addEventListener("click", () => exportGif().catch((error) => log(error.message)));
  }

  function drawEditorShape(start, end) {
    const ctx = els.editorCanvas.getContext("2d");
    const x = Math.min(start.x, end.x);
    const y = Math.min(start.y, end.y);
    const width = Math.abs(end.x - start.x);
    const height = Math.abs(end.y - start.y);
    ctx.save();
    ctx.globalAlpha = Number(els.brushAlpha.value) / 100;
    ctx.strokeStyle = els.editorColor.value;
    ctx.lineWidth = Number(els.brushSize.value);
    if (state.editor.tool === "rect") {
      ctx.strokeRect(x, y, width, height);
    } else {
      ctx.beginPath();
      ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function seedSyntheticFrames(count = 120) {
    const frames = [];
    for (let i = 0; i < count; i++) {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#f4f6f8";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = `hsl(${(i * 7) % 360}, 70%, 45%)`;
      ctx.beginPath();
      ctx.arc(16 + (i % 32), 32, 14, 0, Math.PI * 2);
      ctx.fill();
      frames.push(createFrame(canvas, `synthetic-${String(i + 1).padStart(3, "0")}.png`, "test", 40));
    }
    setFrames(frames, "synthetic-preview-test");
    return frames.length;
  }

  function getAlphaAt(canvas, x, y) {
    const data = canvas.getContext("2d", { willReadFrequently: true }).getImageData(x, y, 1, 1).data;
    return data[3];
  }

  function getPixelAt(canvas, x, y) {
    const data = canvas.getContext("2d", { willReadFrequently: true }).getImageData(x, y, 1, 1).data;
    return { r: data[0], g: data[1], b: data[2], a: data[3] };
  }

  async function runAnimationPreviewAspectTest() {
    document.body.dataset.animationPreviewAspectTest = "running";
    try {
      seedSyntheticFrames(3);
      els.fileSummary.innerHTML = `<ul class="file-list">${Array.from({ length: 24 }, (_, index) => `
        <li>
          <span>animation-preview-aspect-${String(index + 1).padStart(2, "0")}.png</span>
          <small>图片序列 · 等待处理</small>
        </li>
      `).join("")}</ul>`;
      renderAnimationFrame();
      await new Promise((resolve) => requestAnimationFrame(resolve));

      const rect = els.animationCanvas.getBoundingClientRect();
      const expectedRatio = els.animationCanvas.width / els.animationCanvas.height;
      const actualRatio = rect.width / rect.height;
      if (Math.abs(actualRatio - expectedRatio) > 0.02) {
        throw new Error("animation preview display ratio changed when file list is tall");
      }
      document.body.dataset.animationPreviewAspectTest = "passed";
    } catch (error) {
      document.body.dataset.animationPreviewAspectTest = "failed";
      document.body.dataset.animationPreviewAspectError = error.message;
      throw error;
    }
  }

  async function runGifTransparencyExportTest() {
    document.body.dataset.gifTransparencyExportTest = "running";
    try {
      if (!window.GIF) throw new Error("GIF encoder unavailable");
      if (!window.Gifuct?.parseGIF || !window.Gifuct?.decompressFrames) throw new Error("GIF decoder unavailable");

      const source = document.createElement("canvas");
      source.width = 12;
      source.height = 12;
      const sourceCtx = source.getContext("2d");
      sourceCtx.clearRect(0, 0, source.width, source.height);
      sourceCtx.fillStyle = "rgb(190, 70, 50)";
      sourceCtx.fillRect(4, 1, 4, 10);
      sourceCtx.fillStyle = "rgba(190, 70, 50, 0.65)";
      sourceCtx.fillRect(3, 2, 1, 8);

      const prepared = prepareGifFrameImageData(source, source.width, source.height);
      if (prepared.transparentColor === null) throw new Error("transparent GIF frame did not reserve a transparent key");
      const transparentRgb = gifColorToRgb(prepared.transparentColor);
      const preparedCorner = prepared.imageData.data.slice(0, 4);
      if (preparedCorner[0] !== transparentRgb.r || preparedCorner[1] !== transparentRgb.g || preparedCorner[2] !== transparentRgb.b || preparedCorner[3] !== 255) {
        throw new Error("transparent GIF pixels were not prepared with the reserved key color");
      }
      if (preparedCorner[0] === 0 && preparedCorner[1] === 255 && preparedCorner[2] === 0) {
        throw new Error("GIF transparent pixels decoded as opaque green");
      }

      const gif = new GIF({
        workers: 1,
        quality: 1,
        workerScript: "lib/gif.worker.js",
        width: source.width,
        height: source.height,
        repeat: -1
      });
      gif.setOption("transparent", prepared.transparentColor);
      gif.addFrame(prepared.imageData, { delay: 80 });
      const blob = await new Promise((resolve, reject) => {
        gif.on("finished", resolve);
        gif.on("abort", () => reject(new Error("GIF test render aborted")));
        gif.render();
      });
      const decoded = window.Gifuct.decompressFrames(window.Gifuct.parseGIF(await blob.arrayBuffer()), true)[0];
      const decodedCorner = decoded.patch.slice(0, 4);
      if (decodedCorner[1] > 180 && decodedCorner[0] < 80 && decodedCorner[2] < 80 && decodedCorner[3] > 200) {
        throw new Error("GIF transparent pixels decoded as opaque green");
      }
      if (decodedCorner[3] !== 0) throw new Error("GIF transparent pixel did not decode as transparent");

      document.body.dataset.gifTransparencyExportTest = "passed";
    } catch (error) {
      document.body.dataset.gifTransparencyExportTest = "failed";
      document.body.dataset.gifTransparencyExportError = error.message;
      throw error;
    }
  }

  async function runKeyerPreserveSourceAlphaTest() {
    document.body.dataset.keyerPreserveSourceAlphaTest = "running";
    try {
      const source = document.createElement("canvas");
      source.width = 12;
      source.height = 12;
      const ctx = source.getContext("2d");
      ctx.clearRect(0, 0, source.width, source.height);
      ctx.fillStyle = "rgba(204, 166, 230, 0.6)";
      ctx.fillRect(2, 0, 10, 12);
      ctx.fillStyle = "rgb(180, 70, 55)";
      ctx.fillRect(6, 3, 3, 6);

      const result = Keyer.apply(source, [{ r: 204, g: 166, b: 230 }], {
        tolerance: 12,
        feather: 1,
        despill: true,
        despillStrength: 0.5
      });
      const transparentCorner = getPixelAt(result, 0, 0);
      const removedBackground = getPixelAt(result, 3, 2);
      const subject = getPixelAt(result, 7, 5);

      if (transparentCorner.a !== 0) throw new Error("keyer resurrected transparent source pixels as black");
      if (removedBackground.a !== 0) throw new Error("semi-transparent sampled background was not removed");
      if (subject.a < 250) throw new Error("opaque subject alpha was damaged");

      document.body.dataset.keyerPreserveSourceAlphaTest = "passed";
    } catch (error) {
      document.body.dataset.keyerPreserveSourceAlphaTest = "failed";
      document.body.dataset.keyerPreserveSourceAlphaError = error.message;
      throw error;
    }
  }

  async function runOriginalComparePreviewTest() {
    document.body.dataset.originalComparePreviewTest = "running";
    try {
      const original = document.createElement("canvas");
      original.width = 100;
      original.height = 100;
      const originalCtx = original.getContext("2d");
      originalCtx.fillStyle = "rgb(0, 0, 255)";
      originalCtx.fillRect(0, 0, 50, 100);
      originalCtx.fillStyle = "rgb(255, 0, 0)";
      originalCtx.fillRect(50, 0, 50, 100);

      const result = document.createElement("canvas");
      result.width = 100;
      result.height = 100;
      const resultCtx = result.getContext("2d");
      resultCtx.clearRect(0, 0, 100, 100);
      resultCtx.fillStyle = "rgb(0, 180, 80)";
      resultCtx.fillRect(25, 25, 50, 50);

      const frame = createFrame(original, "original-compare-test.png", "test", 80);
      frame.editCanvas = result;
      frame.keyed = true;
      setFrames([frame], "original-compare-test");
      state.previewMode = "original";
      renderPreview();

      const half = els.previewCanvas.width / 2;
      const pixel = getPixelAt(els.previewCanvas, Math.round(half * 0.75), Math.round(els.previewCanvas.height / 2));
      if (!(pixel.r > 220 && pixel.g < 40 && pixel.b < 40 && pixel.a > 220)) {
        throw new Error("original compare preview cropped the original image left viewport");
      }
      document.body.dataset.originalComparePreviewTest = "passed";
    } catch (error) {
      document.body.dataset.originalComparePreviewTest = "failed";
      document.body.dataset.originalComparePreviewError = error.message;
      throw error;
    }
  }

  async function runBatchKeyerPreviewHistoryTest() {
    document.body.dataset.batchKeyerPreviewHistoryTest = "running";
    try {
      const frames = [];
      for (let i = 0; i < 2; i++) {
        const canvas = document.createElement("canvas");
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "rgb(0, 255, 0)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "rgb(220, 40, 40)";
        ctx.fillRect(8 + i, 8, 12, 12);
        frames.push(createFrame(canvas, `batch-keyer-${i + 1}.png`, "test", 80));
      }
      setFrames(frames, "batch-keyer-test");
      state.samples = [{ r: 0, g: 255, b: 0 }];
      renderSamples();
      await prepareKeyerPreview();
      if (store.workset.some((frame) => frame.editCanvas)) throw new Error("preview mutated workset frames");
      await commitKeyerPreviewToWorkset();
      if (store.workset.some((frame) => !frame.editCanvas || getAlphaAt(frame.editCanvas, 0, 0) !== 0)) {
        throw new Error("commit did not apply transparent keyed canvases");
      }
      undoBatchKeyer();
      if (store.workset.some((frame) => frame.editCanvas || frame.keyed)) throw new Error("undo did not restore original frame states");
      redoBatchKeyer();
      if (store.workset.some((frame) => !frame.editCanvas || getAlphaAt(frame.editCanvas, 0, 0) !== 0)) {
        throw new Error("redo did not restore keyed canvases");
      }
      document.body.dataset.batchKeyerPreviewHistoryTest = "passed";
    } catch (error) {
      document.body.dataset.batchKeyerPreviewHistoryTest = "failed";
      document.body.dataset.batchKeyerPreviewHistoryError = error.message;
      throw error;
    }
  }

  async function runBatchApplyProgressCancelTest() {
    document.body.dataset.batchApplyProgressCancelTest = "running";
    try {
      const frames = [];
      for (let i = 0; i < 8; i++) {
        const canvas = document.createElement("canvas");
        canvas.width = 36;
        canvas.height = 36;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "rgb(0, 255, 0)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "rgb(190, 35, 35)";
        ctx.fillRect(9, 9, 18, 18);
        frames.push(createFrame(canvas, `batch-progress-${i + 1}.png`, "test", 80));
      }
      setFrames(frames, "batch-progress-test");
      state.samples = [{ r: 0, g: 255, b: 0 }];
      renderSamples();
      await prepareKeyerPreview();

      setBatchUiBusy(true);
      if (!state.batchApplying) throw new Error("batch applying flag was not set");
      if (els.confirmKeyerButton.textContent !== STOP_BATCH_KEYER_LABEL) throw new Error("confirm button did not become stop button");
      if (els.confirmKeyerButton.disabled) throw new Error("stop button should remain clickable");
      if (!els.previewKeyerButton.disabled || !els.batchUndoKeyerButton.disabled || !els.toleranceInput.disabled) {
        throw new Error("batch controls were not disabled while applying");
      }
      setBatchUiBusy(false);

      const total = store.workset.length;
      window.setTimeout(cancelBatchKeyerApply, 0);
      await commitKeyerPreviewToWorkset();
      const processed = store.workset.filter((frame) => frame.editCanvas).length;
      if (processed <= 0 || processed >= total) throw new Error("batch cancel did not stop after a partial apply");
      if (state.batchApplying) throw new Error("batch applying flag did not reset");
      if (els.confirmKeyerButton.textContent !== CONFIRM_KEYER_LABEL) throw new Error("confirm button label did not restore");
      if (els.previewKeyerButton.disabled) throw new Error("preview button stayed disabled after cancel");
      if (!els.batchKeyerProgressText.textContent.includes(BATCH_CANCEL_MESSAGE)) throw new Error("batch progress text did not show stopped state");
      if (!els.keyerPreviewStatus.textContent.includes(BATCH_CANCEL_MESSAGE)) throw new Error("batch status did not show stopped state");
      undoBatchKeyer();
      if (store.workset.some((frame) => frame.editCanvas || frame.keyed)) throw new Error("undo did not restore after canceled batch");
      document.body.dataset.batchApplyProgressCancelTest = "passed";
    } catch (error) {
      document.body.dataset.batchApplyProgressCancelTest = "failed";
      document.body.dataset.batchApplyProgressCancelError = error.message;
      throw error;
    }
  }

  async function runBatchDeleteWorksetTest() {
    document.body.dataset.batchDeleteWorksetTest = "running";
    const originalConfirm = window.confirm;
    try {
      seedSyntheticFrames(5);
      store.frames.forEach((frame, index) => {
        frame.included = index < 2;
      });
      const deletedIds = store.workset.map((frame) => frame.id);
      let confirmMessage = "";
      window.confirm = (message) => {
        confirmMessage = message;
        return true;
      };
      deleteWorksetFrames();
      if (!confirmMessage.includes("2 帧")) throw new Error("batch delete did not confirm selected workset count");
      if (store.frames.length !== 3) throw new Error("batch delete did not remove workset frames");
      if (store.frames.some((frame) => deletedIds.includes(frame.id))) throw new Error("batch delete kept deleted workset frame");
      if (store.workset.length !== 0) throw new Error("batch delete left selected workset frames");
      if (els.keyerPreviewStatus.textContent !== "帧列表或工作集已变更，请重新预览。") {
        throw new Error("batch delete did not clear keyer preview");
      }
      document.body.dataset.batchDeleteWorksetTest = "passed";
    } catch (error) {
      document.body.dataset.batchDeleteWorksetTest = "failed";
      document.body.dataset.batchDeleteWorksetError = error.message;
      throw error;
    } finally {
      window.confirm = originalConfirm;
    }
  }

  async function runEditorSoftenAlphaTest() {
    document.body.dataset.editorSoftenAlphaTest = "running";
    try {
      els.editorCanvas.width = 8;
      els.editorCanvas.height = 8;
      const ctx = els.editorCanvas.getContext("2d");
      ctx.clearRect(0, 0, 8, 8);
      const imageData = ctx.createImageData(8, 8);
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          const i = (y * 8 + x) * 4;
          imageData.data[i] = 220;
          imageData.data[i + 1] = 40;
          imageData.data[i + 2] = 40;
          imageData.data[i + 3] = x < 4 ? 255 : 0;
        }
      }
      ctx.putImageData(imageData, 0, 0);
      state.editor.history = [];
      state.editor.redo = [];
      await softenEditorAlpha();
      const opaqueEdge = getAlphaAt(els.editorCanvas, 3, 4);
      const transparentEdge = getAlphaAt(els.editorCanvas, 4, 4);
      if (!(opaqueEdge > 0 && opaqueEdge < 255)) throw new Error("hard opaque edge was not softened");
      if (!(transparentEdge > 0 && transparentEdge < 255)) throw new Error("hard transparent edge was not softened");
      if (!state.editor.history.length) throw new Error("soften did not push editor history");
      document.body.dataset.editorSoftenAlphaTest = "passed";
    } catch (error) {
      document.body.dataset.editorSoftenAlphaTest = "failed";
      document.body.dataset.editorSoftenAlphaError = error.message;
      throw error;
    }
  }

  async function runExportBusyStateTest() {
    document.body.dataset.exportBusyStateTest = "running";
    try {
      seedSyntheticFrames(2);
      const originalLabel = els.exportPngZip.textContent;
      let observed = null;
      await runExportOperation("png", els.exportPngZip, async () => {
        observed = {
          exporting: state.exporting,
          dataset: document.body.dataset.exporting,
          pngDisabled: els.exportPngZip.disabled,
          spriteDisabled: els.exportSpriteSheet.disabled,
          deleteDisabled: els.batchDeleteWorkset.disabled,
          currentLabel: els.exportPngZip.textContent
        };
        await sleep(40);
      });

      if (!observed?.exporting || observed.dataset !== "png") throw new Error("export busy state was not set");
      if (!observed.spriteDisabled || !observed.deleteDisabled || !observed.pngDisabled) {
        throw new Error("export busy did not disable other controls");
      }
      if (observed.currentLabel !== EXPORT_BUSY_LABELS.png) throw new Error("export busy did not show current button label");
      if (state.exporting || document.body.dataset.exporting) throw new Error("export busy state did not clear");
      if (els.exportPngZip.disabled || els.exportSpriteSheet.disabled || els.batchDeleteWorkset.disabled) {
        throw new Error("export busy did not restore disabled controls");
      }
      if (els.exportPngZip.textContent !== originalLabel) throw new Error("export busy did not restore button label");
      document.body.dataset.exportBusyStateTest = "passed";
    } catch (error) {
      document.body.dataset.exportBusyStateTest = "failed";
      document.body.dataset.exportBusyStateError = error.message;
      throw error;
    }
  }

  async function runExportSourceScaleTest() {
    document.body.dataset.exportSourceScaleTest = "running";
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 120;
      canvas.height = 80;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      setFrames([createFrame(canvas, "export-source-scale.png", "test", 80)], "export-source-scale");
      els.sourceScale.value = "50";
      els.exportSize.value = "original";
      updateExportResolutionInfo();

      const scaled = scaleCanvas(getFrameCanvas(store.frames[0]), "original");
      if (scaled.width !== 60 || scaled.height !== 40) {
        throw new Error("export source scale did not affect original export size");
      }
      if (!els.sourceResolution.textContent.includes("120 × 80")) {
        throw new Error("export source resolution display did not update");
      }
      if (!els.scaledResolution.textContent.includes("60 × 40") || !els.scaledResolution.textContent.includes("50%")) {
        throw new Error("export scaled resolution display did not update");
      }

      els.exportSize.value = "64";
      updateExportResolutionInfo();
      const fixed = scaleCanvas(getFrameCanvas(store.frames[0]), "64");
      if (fixed.width !== 64 || fixed.height !== 43) {
        throw new Error("export source scale did not run before fixed size option");
      }
      document.body.dataset.exportSourceScaleTest = "passed";
    } catch (error) {
      document.body.dataset.exportSourceScaleTest = "failed";
      document.body.dataset.exportSourceScaleError = error.message;
      throw error;
    }
  }

  async function runEditorAiSubjectRemovalTest() {
    document.body.dataset.editorAiSubjectRemovalTest = "running";
    const originalApply = SubjectSegmenter.apply;
    try {
      els.editorCanvas.width = 16;
      els.editorCanvas.height = 16;
      const ctx = els.editorCanvas.getContext("2d");
      ctx.fillStyle = "rgb(230, 240, 245)";
      ctx.fillRect(0, 0, 16, 16);
      ctx.fillStyle = "rgb(190, 30, 30)";
      ctx.fillRect(4, 4, 8, 8);
      state.editor.history = [];
      state.editor.redo = [];
      SubjectSegmenter.apply = async (canvas) => {
        const result = cloneCanvas(canvas);
        const resultCtx = result.getContext("2d");
        const imageData = resultCtx.getImageData(0, 0, result.width, result.height);
        const data = imageData.data;
        for (let y = 0; y < result.height; y++) {
          for (let x = 0; x < result.width; x++) {
            if (x < 4 || x >= 12 || y < 4 || y >= 12) {
              data[(y * result.width + x) * 4 + 3] = 0;
            }
          }
        }
        resultCtx.putImageData(imageData, 0, 0);
        return result;
      };
      await applyEditorAiSubjectRemoval();
      if (getAlphaAt(els.editorCanvas, 0, 0) !== 0) throw new Error("editor AI did not remove background alpha");
      if (getAlphaAt(els.editorCanvas, 8, 8) === 0) throw new Error("editor AI removed subject alpha");
      if (!state.editor.history.length) throw new Error("editor AI did not push editor history");
      if (els.editorAiSubjectButton.disabled) throw new Error("editor AI button stayed disabled");
      document.body.dataset.editorAiSubjectRemovalTest = "passed";
    } catch (error) {
      document.body.dataset.editorAiSubjectRemovalTest = "failed";
      document.body.dataset.editorAiSubjectRemovalError = error.message;
      throw error;
    } finally {
      SubjectSegmenter.apply = originalApply;
    }
  }

  async function runEditorOperationBusyTest() {
    document.body.dataset.editorOperationBusyTest = "running";
    try {
      state.editor.operation = null;
      delete document.body.dataset.editorOperation;
      const fillButton = $('[data-testid="tool-fill"]');
      const softenButton = $('[data-testid="tool-soften"]');
      const undoButton = $('[data-testid="undo-button"]');
      const originalLabel = fillButton.textContent;

      await runEditorOperation("fill", async () => {
        if (document.body.dataset.editorOperation !== "fill") throw new Error("editor operation dataset was not set");
        if (!softenButton.disabled || !undoButton.disabled || !els.editorColor.disabled) {
          throw new Error("editor operation did not disable other controls");
        }
        if (!fillButton.disabled) throw new Error("editor operation did not disable active button");
        if (fillButton.textContent !== EDITOR_OPERATION_BUSY_LABELS.fill) {
          throw new Error("editor operation did not show busy button label");
        }
        await sleep(40);
      });

      if (state.editor.operation) throw new Error("editor operation state was not cleared");
      if (document.body.dataset.editorOperation) throw new Error("editor operation dataset was not cleared");
      if (softenButton.disabled || undoButton.disabled || els.editorColor.disabled || fillButton.disabled) {
        throw new Error("editor operation did not restore disabled controls");
      }
      if (fillButton.textContent !== originalLabel) throw new Error("editor operation did not restore active button label");
      document.body.dataset.editorOperationBusyTest = "passed";
    } catch (error) {
      document.body.dataset.editorOperationBusyTest = "failed";
      document.body.dataset.editorOperationBusyError = error.message;
      throw error;
    }
  }

  async function runSpriteSheetOversizeGuardTest() {
    document.body.dataset.spriteSheetOversizeGuardTest = "running";
    try {
      seedSyntheticFrames(300);
      els.exportSize.value = "custom";
      els.customWidth.value = "512";
      els.customHeight.value = "512";
      els.atlasSize.value = "1024";
      els.sheetPadding.value = "2";
      els.powerOfTwo.checked = true;
      els.trimTransparent.checked = false;

      let message = "";
      try {
        await exportSpriteSheet();
      } catch (error) {
        message = error.message;
      }

      if (!message) throw new Error("sprite sheet oversize guard did not stop invalid export");
      if (message === "Canvas export failed") throw new Error("sprite sheet oversize guard returned low-level canvas error");
      if (!message.includes("图集高度")) throw new Error("sprite sheet oversize guard did not explain atlas height");
      document.body.dataset.spriteSheetOversizeGuardTest = "passed";
    } catch (error) {
      document.body.dataset.spriteSheetOversizeGuardTest = "failed";
      document.body.dataset.spriteSheetOversizeGuardError = error.message;
      throw error;
    }
  }

  async function runSpriteSheetCompactWidthTest() {
    document.body.dataset.spriteSheetCompactWidthTest = "running";
    try {
      const first = document.createElement("canvas");
      first.width = 40;
      first.height = 20;
      const second = document.createElement("canvas");
      second.width = 30;
      second.height = 20;
      const prepared = [
        { canvas: first },
        { canvas: second }
      ];

      const compact = packSpriteSheetItems(prepared, 0, 512, false);
      if (compact.atlasWidth !== 70) throw new Error("sprite sheet atlas used max atlas width instead of packed width");
      if (compact.atlasHeight !== 20) throw new Error("sprite sheet atlas height did not match packed frames");
      if (prepared[0].x !== 0 || prepared[1].x !== 40) throw new Error("sprite sheet frame positions were not packed tightly");

      const powerOfTwo = packSpriteSheetItems(prepared, 0, 512, true);
      if (powerOfTwo.atlasWidth !== 128) throw new Error("sprite sheet power-of-two width should round packed width, not max atlas width");

      document.body.dataset.spriteSheetCompactWidthTest = "passed";
    } catch (error) {
      document.body.dataset.spriteSheetCompactWidthTest = "failed";
      document.body.dataset.spriteSheetCompactWidthError = error.message;
      throw error;
    }
  }

  async function runSpriteSheetDefaultExactSizeTest() {
    document.body.dataset.spriteSheetDefaultExactSizeTest = "running";
    try {
      const first = document.createElement("canvas");
      first.width = 2160;
      first.height = 3840;
      const second = document.createElement("canvas");
      second.width = 2160;
      second.height = 3840;
      setFrames([
        createFrame(first, "exact-default-001.png", "test", 80),
        createFrame(second, "exact-default-002.png", "test", 80)
      ], "exact-default");
      els.exportSize.value = "original";
      els.sourceScale.value = "20";

      if (els.powerOfTwo.checked) throw new Error("sprite sheet power-of-two should be opt-in by default");
      if ((Number(els.sheetPadding.value) || 0) !== 0) throw new Error("sprite sheet padding should default to 0 for exact size exports");

      const prepared = store.workset.map((frame) => ({
        canvas: scaleCanvas(getFrameCanvas(frame), els.exportSize.value)
      }));
      const packed = packSpriteSheetItems(prepared, Number(els.sheetPadding.value) || 0, Number(els.atlasSize.value) || 2048, els.powerOfTwo.checked);
      if (packed.atlasWidth !== 864 || packed.atlasHeight !== 768) {
        throw new Error("sprite sheet default size should be exact 864 x 768");
      }

      document.body.dataset.spriteSheetDefaultExactSizeTest = "passed";
    } catch (error) {
      document.body.dataset.spriteSheetDefaultExactSizeTest = "failed";
      document.body.dataset.spriteSheetDefaultExactSizeError = error.message;
      throw error;
    }
  }

  async function runResourceBudgetTest() {
    document.body.dataset.resourceBudgetTest = "running";
    const originalExportPixels = ResourceBudget.maxExportCanvasPixels;
    try {
      let frameCountMessage = "";
      try {
        assertFrameCollectionBudget("资源预算测试", [], {
          frameCount: ResourceBudget.maxFrames + 1,
          width: 1,
          height: 1
        });
      } catch (error) {
        frameCountMessage = error.message;
      }
      if (!frameCountMessage.includes("超过资源预算") || !frameCountMessage.includes(String(ResourceBudget.maxFrames + 1))) {
        throw new Error("resource budget frame count guard did not explain the overage");
      }

      ResourceBudget.maxExportCanvasPixels = 128;
      const canvas = document.createElement("canvas");
      canvas.width = 16;
      canvas.height = 16;
      let exportMessage = "";
      try {
        scaleCanvas(canvas, "original");
      } catch (error) {
        exportMessage = error.message;
      }
      if (!exportMessage.includes("导出单帧") || !exportMessage.includes("超过资源预算")) {
        throw new Error("resource budget export guard did not stop oversized export canvas");
      }

      document.body.dataset.resourceBudgetTest = "passed";
    } catch (error) {
      document.body.dataset.resourceBudgetTest = "failed";
      document.body.dataset.resourceBudgetError = error.message;
      throw error;
    } finally {
      ResourceBudget.maxExportCanvasPixels = originalExportPixels;
    }
  }

  async function runSourceSelectionLockClearTest() {
    document.body.dataset.sourceSelectionLockClearTest = "running";
    const originalConfirm = window.confirm;
    try {
      clearSelectedSource({ confirm: false });
      const transfer = new DataTransfer();
      transfer.items.add(new File(["source"], "source-selection-test.png", { type: "image/png" }));
      els.imageInput.files = transfer.files;
      els.imageInput.dispatchEvent(new Event("change", { bubbles: true }));

      const imageRemoveButton = $('[data-testid="source-remove-images"]');
      if (state.activeSource !== "images" || state.activeFiles.length !== 1) throw new Error("source selection did not store selected files");
      if (!els.videoInput.disabled || !els.gifInput.disabled || !els.imageInput.disabled) {
        throw new Error("source selection did not disable other upload options");
      }
      if (imageRemoveButton.hidden) throw new Error("source selection did not show delete button");
      if (getComputedStyle(els.imageInput).display !== "none") {
        throw new Error("source selection did not hide selected file input");
      }
      if (!$('[data-testid="source-option-video"]').classList.contains("is-disabled")) {
        throw new Error("source selection did not mark other options disabled");
      }
      state.sourceProcessing = true;
      updateSourceSelectionState();
      if (!imageRemoveButton.disabled) throw new Error("source selection delete button stayed enabled while busy");
      state.sourceProcessing = false;
      updateSourceSelectionState();
      if (imageRemoveButton.disabled) throw new Error("source selection delete button did not restore after busy");

      const canvas = document.createElement("canvas");
      canvas.width = 16;
      canvas.height = 16;
      setFrames([createFrame(canvas, "source-selection-frame.png", "test", 80)], "source-selection-test");

      window.confirm = () => false;
      imageRemoveButton.click();
      if (state.activeFiles.length !== 1 || store.frames.length !== 1) {
        throw new Error("source selection delete canceled but state changed");
      }

      window.confirm = () => true;
      imageRemoveButton.click();
      if (state.activeSource || state.activeFiles.length) throw new Error("source selection delete did not clear selected files");
      if (store.frames.length) throw new Error("source selection delete did not clear frames");
      if (els.videoInput.disabled || els.gifInput.disabled || els.imageInput.disabled) {
        throw new Error("source selection delete did not re-enable upload options");
      }
      if (!imageRemoveButton.hidden) throw new Error("source selection delete did not hide delete button");
      if (getComputedStyle(els.imageInput).display === "none") {
        throw new Error("source selection did not restore file input");
      }
      if (els.estimateOutput.textContent !== "0") throw new Error("source selection delete did not reset estimate");
      if (els.progressText.textContent !== "空闲") throw new Error("source selection delete did not reset progress text");

      document.body.dataset.sourceSelectionLockClearTest = "passed";
    } catch (error) {
      document.body.dataset.sourceSelectionLockClearTest = "failed";
      document.body.dataset.sourceSelectionLockClearError = error.message;
      throw error;
    } finally {
      window.confirm = originalConfirm;
    }
  }

  async function runVideoSourcePreviewTest() {
    document.body.dataset.videoSourcePreviewTest = "running";
    try {
      const file = await createSyntheticVideoFile();
      state.activeSource = "video";
      state.activeFiles = [file];
      updateFileSummary(state.activeFiles, "视频");
      await loadVideoSourcePreview(file);
      if (!state.sourcePreview.video || !state.videoMeta?.duration) throw new Error("video preview did not load metadata");
      els.startTime.value = "0.10";
      els.endTime.value = Math.min(1, state.videoMeta.duration).toFixed(2);
      els.fpsInput.value = "6";
      handleSourceTimingInputChange();
      await sleep(150);
      if (Number(els.estimateOutput.textContent) <= 0) throw new Error("video preview did not update frame estimate");
      if (els.sourcePreviewPlayButton.disabled) throw new Error("video preview play button stayed disabled");
      els.sourceStartRange.value = "0.20";
      els.sourceStartRange.dispatchEvent(new Event("input", { bubbles: true }));
      if (Math.abs(Number(els.startTime.value) - 0.2) > 0.02) throw new Error("start range did not sync start time");
      const nextEnd = Math.min(1.1, state.videoMeta.duration).toFixed(2);
      els.sourceEndRange.value = nextEnd;
      els.sourceEndRange.dispatchEvent(new Event("input", { bubbles: true }));
      if (Math.abs(Number(els.endTime.value) - Number(nextEnd)) > 0.02) throw new Error("end range did not sync end time");
      const before = Number(els.sourcePreviewCurrent.value);
      toggleSourcePreviewPlayback();
      await sleep(550);
      const after = Number(els.sourcePreviewCurrent.value);
      toggleSourcePreviewPlayback();
      if (!(after > before || after === Number(els.startTime.value))) throw new Error("video preview playback did not advance");
      if (state.sourcePreview.playing) throw new Error("video preview playback did not stop");
      document.body.dataset.videoSourcePreviewTest = "passed";
    } catch (error) {
      document.body.dataset.videoSourcePreviewTest = "failed";
      document.body.dataset.videoSourcePreviewError = error.message;
      throw error;
    }
  }

  async function runAiSubjectBackgroundRemovalTest() {
    document.body.dataset.aiSubjectBackgroundRemovalTest = "running";
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#f2f5f7";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.arc(32, 32, 18, 0, Math.PI * 2);
      ctx.fill();
      setFrames([createFrame(canvas, "ai-subject-test.png", "test", 80)], "ai-subject-test");
      state.removalMode = "ai";
      els.removalModeAi.checked = true;
      els.removalModeKeyer.checked = false;
      await prepareKeyerPreview();
      if (store.workset.some((frame) => frame.editCanvas)) throw new Error("ai preview mutated workset frames");
      await commitKeyerPreviewToWorkset();
      if (store.workset.some((frame) => !frame.editCanvas || frame.editCanvas.width !== canvas.width || frame.editCanvas.height !== canvas.height)) {
        throw new Error("ai commit did not create matching edit canvases");
      }
      undoBatchKeyer();
      if (store.workset.some((frame) => frame.editCanvas || frame.keyed)) throw new Error("ai undo did not restore original frame states");
      redoBatchKeyer();
      if (store.workset.some((frame) => !frame.editCanvas)) throw new Error("ai redo did not restore edit canvases");
      document.body.dataset.aiSubjectBackgroundRemovalTest = "passed";
    } catch (error) {
      document.body.dataset.aiSubjectBackgroundRemovalTest = "failed";
      document.body.dataset.aiSubjectBackgroundRemovalError = error.message;
      throw error;
    }
  }

  async function createSyntheticVideoFile() {
    if (!HTMLCanvasElement.prototype.captureStream || !window.MediaRecorder) {
      throw new Error("当前浏览器不支持合成视频测试。");
    }

    const canvas = document.createElement("canvas");
    canvas.width = 96;
    canvas.height = 72;
    const ctx = canvas.getContext("2d");
    const stream = canvas.captureStream(12);
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp8") ? "video/webm;codecs=vp8" : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];
    recorder.addEventListener("dataavailable", (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    });
    const stopped = new Promise((resolve) => recorder.addEventListener("stop", resolve, { once: true }));
    recorder.start();
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = `hsl(${i * 20}, 70%, 45%)`;
      ctx.fillRect(8 + i * 3, 18, 26, 26);
      ctx.fillStyle = "#111827";
      ctx.fillText(String(i + 1), 8, 12);
      await sleep(80);
    }
    recorder.stop();
    await stopped;
    stream.getTracks().forEach((track) => track.stop());
    return new File(chunks, "synthetic-video.webm", { type: mimeType });
  }

  async function runSyntheticVideoExtractionTest() {
    document.body.dataset.videoExtractionTest = "running";
    try {
      const file = await createSyntheticVideoFile();
      state.activeSource = "video";
      state.activeFiles = [file];
      updateFileSummary(state.activeFiles, "视频");
      const { video, url } = await loadVideo(file);
      state.videoMeta = { duration: video.duration };
      els.startTime.value = "0";
      els.endTime.value = Math.max(0.2, Math.min(video.duration, 1.2)).toFixed(2);
      els.fpsInput.value = "8";
      URL.revokeObjectURL(url);
      updateEstimate();
      await extractVideoFrames(file);
      document.body.dataset.videoExtractionTest = store.frames.length > 0 ? "passed" : "failed";
    } catch (error) {
      document.body.dataset.videoExtractionTest = "failed";
      document.body.dataset.videoExtractionError = error.message;
      throw error;
    }
  }

  bindEvents();
  renderSamples();
  renderFrameGrid();
  updateBatchHistoryControls();
  updateSourceSelectionState();
  setEditorTool("brush");
  drawEmptySourcePreview();
  document.body.dataset.jszipLoaded = String(!!window.JSZip);
  document.body.dataset.gifuctLoaded = String(!!window.Gifuct);
  document.body.dataset.gifEncoderLoaded = String(!!window.GIF);
  window.FramePackerApp = { store, state, ResourceBudget, naturalCompare, importImageSequence, extractVideoFrames, importGifFrames, SubjectSegmenter, getRemovalEngine, applyAiSubjectRemoval, prepareKeyerPreview, commitKeyerPreviewToWorkset, applyKeyerToWorkset, undoBatchKeyer, redoBatchKeyer, exportPngZip, exportSpriteSheet, exportGif, openEditor, runWithProgress, cancelCurrentJob, renderFrameGrid, seedSyntheticFrames, updateSourceSelectionState, clearSelectedSource };
  const searchParams = new URLSearchParams(window.location.search);
  const testSeedFrames = searchParams.get("testSeedFrames");
  if (testSeedFrames) {
    seedSyntheticFrames(Math.min(300, Math.max(1, Number(testSeedFrames) || 120)));
  }
  if (searchParams.get("testAutoVideoExtract")) {
    runSyntheticVideoExtractionTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testVideoSourcePreview")) {
    runVideoSourcePreviewTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testBatchKeyerPreviewHistory")) {
    runBatchKeyerPreviewHistoryTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testBatchApplyProgressCancel")) {
    runBatchApplyProgressCancelTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testBatchDeleteWorkset")) {
    runBatchDeleteWorksetTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testExportBusyState")) {
    runExportBusyStateTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testExportSourceScale")) {
    runExportSourceScaleTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testAnimationPreviewAspect")) {
    runAnimationPreviewAspectTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testGifTransparencyExport")) {
    runGifTransparencyExportTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testKeyerPreserveSourceAlpha")) {
    runKeyerPreserveSourceAlphaTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testOriginalComparePreview")) {
    runOriginalComparePreviewTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testEditorSoftenAlpha")) {
    runEditorSoftenAlphaTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testEditorAiSubjectRemoval")) {
    runEditorAiSubjectRemovalTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testEditorOperationBusy")) {
    runEditorOperationBusyTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testSpriteSheetOversizeGuard")) {
    runSpriteSheetOversizeGuardTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testSpriteSheetCompactWidth")) {
    runSpriteSheetCompactWidthTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testSpriteSheetDefaultExactSize")) {
    runSpriteSheetDefaultExactSizeTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testResourceBudget")) {
    runResourceBudgetTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testSourceSelectionLockClear")) {
    runSourceSelectionLockClearTest().catch((error) => log(error.message));
  }
  if (searchParams.get("testAiSubjectBackgroundRemoval")) {
    runAiSubjectBackgroundRemovalTest().catch((error) => log(error.message));
  }
})();
