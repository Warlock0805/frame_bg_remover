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

$requiredFiles = @(
    "index.html",
    "assets/app.js",
    "assets/styles.css",
    "lib/gifuct.bundle.js",
    "lib/gif.js",
    "lib/gif.worker.js",
    "lib/jszip.min.js"
)

foreach ($file in $requiredFiles) {
    Assert-File $file
}

Assert-Contains "index.html" "assets/styles\.css" "stylesheet link"
Assert-Contains "index.html" "lib/gifuct\.bundle\.js" "local GIF decoder dependency"
Assert-Contains "index.html" "lib/gif\.js" "local GIF encoder dependency"
Assert-Contains "index.html" "lib/jszip\.min\.js" "local ZIP dependency"
Assert-Contains "index.html" "assets/app\.js" "app script"

$testIds = @(
    "video-input",
    "gif-input",
    "image-sequence-input",
    "start-time",
    "end-time",
    "fps-input",
    "estimate-output",
    "source-preview-canvas",
    "source-preview-status",
    "source-preview-play-button",
    "source-preview-current",
    "source-start-range",
    "source-end-range",
    "extract-button",
    "cancel-button",
    "progress-bar",
    "frame-grid",
    "workset-controls",
    "batch-delete-workset",
    "preview-canvas",
    "sample-list",
    "tolerance-input",
    "feather-input",
    "despill-input",
    "removal-mode-keyer",
    "removal-mode-ai",
    "ai-model-status",
    "preview-keyer-button",
    "confirm-keyer-button",
    "batch-keyer-progress-bar",
    "batch-keyer-progress-text",
    "batch-undo-keyer-button",
    "batch-redo-keyer-button",
    "keyer-preview-status",
    "preview-mode-checker",
    "preview-mode-solid",
    "preview-mode-original",
    "editor-dialog",
    "editor-canvas",
    "tool-brush",
    "tool-eraser",
    "tool-fill",
    "tool-transparent-fill",
    "tool-recolor",
    "tool-rect",
    "tool-ellipse",
    "tool-editor-ai-subject",
    "tool-soften",
    "undo-button",
    "redo-button",
    "restore-button",
    "save-editor-button",
    "export-name",
    "export-size",
    "export-source-scale",
    "export-source-resolution",
    "export-scaled-resolution",
    "export-png-zip",
    "export-sprite-sheet",
    "export-gif",
    "gif-transparency-warning"
)

foreach ($id in $testIds) {
    Assert-Contains "index.html" "data-testid=`"$id`"" "data-testid $id"
}

$appMarkers = @(
    "extractVideoFrames",
    "importImageSequence",
    "importGifFrames",
    "applyKeyerToWorkset",
    "renderFrameGrid",
    "exportPngZip",
    "exportSpriteSheet",
    "exportGif",
    "openEditor",
    "runWithProgress",
    "cancelCurrentJob",
    "naturalCompare",
    "FrameStore",
    "Keyer",
    "SubjectSegmenter"
)

foreach ($marker in $appMarkers) {
    Assert-Contains "assets/app.js" $marker "app marker $marker"
}

Write-Host "App feature check passed."
