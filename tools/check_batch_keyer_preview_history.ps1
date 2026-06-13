$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot

function Join-ProjectPath {
    param([Parameter(Mandatory = $true)][string]$RelativePath)
    return Join-Path -Path $projectRoot -ChildPath $RelativePath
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

$keyerControls = @(
    "preview-keyer-button",
    "confirm-keyer-button",
    "batch-undo-keyer-button",
    "batch-redo-keyer-button",
    "keyer-preview-status"
)

foreach ($id in $keyerControls) {
    Assert-Contains "index.html" "data-testid=`"$id`"" "data-testid $id"
}

$appMarkers = @(
    "prepareKeyerPreview",
    "commitKeyerPreviewToWorkset",
    "pushBatchHistory",
    "restoreBatchHistoryEntry",
    "undoBatchKeyer",
    "redoBatchKeyer",
    "runBatchKeyerPreviewHistoryTest",
    "testBatchKeyerPreviewHistory"
)

foreach ($marker in $appMarkers) {
    Assert-Contains "assets/app.js" $marker "app marker $marker"
}

Assert-Contains "docs/TESTING.md" "check_batch_keyer_preview_history\.ps1" "testing docs for batch keyer preview history"
Assert-Contains "docs/TESTING.md" "testBatchKeyerPreviewHistory=1" "browser test URL for batch keyer preview history"

Write-Host "Batch keyer preview/history check passed."
