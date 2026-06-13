$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot

function Join-ProjectPath {
    param([Parameter(Mandatory = $true)][string]$RelativePath)
    return Join-Path -Path $projectRoot -ChildPath $RelativePath
}

function Assert-File {
    param([Parameter(Mandatory = $true)][string]$RelativePath)
    $path = Join-ProjectPath $RelativePath
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
        throw "Missing required file: $RelativePath"
    }
}

function Assert-Contains {
    param(
        [Parameter(Mandatory = $true)][string]$RelativePath,
        [Parameter(Mandatory = $true)][string]$Pattern,
        [Parameter(Mandatory = $true)][string]$Description
    )
    $path = Join-ProjectPath $RelativePath
    $content = Get-Content -LiteralPath $path -Raw -Encoding UTF8
    if ($content -notmatch $Pattern) {
        throw "$RelativePath missing content: $Description"
    }
}

$runtimeFiles = @(
    "assets/ai-worker.js",
    "lib/transformers.min.js",
    "lib/transformers.web.min.js",
    "lib/ort-wasm-simd-threaded.jsep.mjs",
    "lib/ort-wasm-simd-threaded.jsep.wasm",
    "lib/onnxruntime/ort-wasm-simd-threaded.asyncify.mjs",
    "lib/onnxruntime/ort-wasm-simd-threaded.asyncify.wasm",
    "lib/onnxruntime/ort-wasm-simd-threaded.mjs",
    "lib/onnxruntime/ort-wasm-simd-threaded.wasm"
)

$modelFiles = @(
    "models/onnx-community/MVANet-ONNX/config.json",
    "models/onnx-community/MVANet-ONNX/preprocessor_config.json",
    "models/onnx-community/MVANet-ONNX/onnx/model_quantized.onnx"
)

foreach ($file in $runtimeFiles + $modelFiles) {
    Assert-File $file
}

$testIds = @(
    "removal-mode-keyer",
    "removal-mode-ai",
    "ai-model-status"
)

foreach ($id in $testIds) {
    Assert-Contains "index.html" "data-testid=`"$id`"" "data-testid $id"
}

$appMarkers = @(
    "SubjectSegmenter",
    "getRemovalEngine",
    "applyAiSubjectRemoval",
    "onnx-community/MVANet-ONNX",
    "dtype: `"q8`"",
    "AI_FILE_PROTOCOL_MESSAGE",
    "location.protocol === `"file:`"",
    "testAiSubjectBackgroundRemoval",
    "runAiSubjectBackgroundRemovalTest"
)

foreach ($marker in $appMarkers) {
    Assert-Contains -RelativePath "assets/app.js" -Pattern ([regex]::Escape($marker)) -Description "app marker $marker"
}

$workerMarkers = @(
    "env.allowRemoteModels = false",
    "env.localModelPath = workerUrl(`"../models/`")",
    "env.cacheKey = `"frame-bg-remover-ai-v2`"",
    "makeCallableProcessor",
    "AutoImageProcessor.from_pretrained",
    "onnx-community/MVANet-ONNX",
    "MODEL_DTYPE = `"q8`"",
    "OffscreenCanvas",
    "postMessage"
)

foreach ($marker in $workerMarkers) {
    Assert-Contains -RelativePath "assets/ai-worker.js" -Pattern ([regex]::Escape($marker)) -Description "worker marker $marker"
}

Assert-Contains "docs/TESTING.md" "check_ai_subject_background_removal\.ps1" "testing docs for AI subject background removal"
Assert-Contains "docs/TESTING.md" "testAiSubjectBackgroundRemoval=1" "browser test URL for AI subject background removal"
Assert-Contains "docs/TESTING.md" "file://" "file protocol note for AI mode"

Write-Host "AI subject background removal check passed."
