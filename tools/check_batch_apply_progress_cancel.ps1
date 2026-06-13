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

$requiredTestIds = @(
    "batch-keyer-progress-bar",
    "batch-keyer-progress-text"
)

foreach ($id in $requiredTestIds) {
    Assert-Contains "index.html" "data-testid=`"$id`"" "data-testid $id"
}

$appMarkers = @(
    "batchApplying",
    "setBatchProgress",
    "setBatchUiBusy",
    "cancelBatchKeyerApply",
    "STOP_BATCH_KEYER_LABEL",
    "BATCH_CANCEL_MESSAGE",
    "runBatchApplyProgressCancelTest",
    "testBatchApplyProgressCancel"
)

foreach ($marker in $appMarkers) {
    $pattern = [regex]::Escape($marker)
    Assert-Contains "assets/app.js" $pattern "app marker $marker"
}

Assert-Contains "tools/check_app_features.ps1" "batch-keyer-progress-bar" "feature check includes batch progress bar"
Assert-Contains "tools/check_app_features.ps1" "batch-keyer-progress-text" "feature check includes batch progress text"
Assert-Contains "docs/TESTING.md" "testBatchApplyProgressCancel=1" "browser test URL for batch progress cancel"

Write-Host "Batch apply progress/cancel check passed."
