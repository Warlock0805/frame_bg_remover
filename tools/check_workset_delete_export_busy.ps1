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

$htmlMarkers = @(
    "batch-delete-workset"
)

foreach ($marker in $htmlMarkers) {
    Assert-Contains "index.html" ([regex]::Escape($marker)) "html marker $marker"
}

$appMarkers = @(
    "deleteWorksetFrames",
    "runBatchDeleteWorksetTest",
    "testBatchDeleteWorkset",
    "setExportUiBusy",
    "runExportOperation",
    "runExportBusyStateTest",
    "testExportBusyState",
    "EXPORT_BUSY_LABELS",
    "export busy did not disable other controls",
    "export busy did not restore button label"
)

foreach ($marker in $appMarkers) {
    Assert-Contains "assets/app.js" ([regex]::Escape($marker)) "app marker $marker"
}

Assert-Contains "tools/check_app_features.ps1" "batch-delete-workset" "feature check includes batch delete button"
Assert-Contains "docs/TESTING.md" "testBatchDeleteWorkset=1" "browser test URL for batch delete"
Assert-Contains "docs/TESTING.md" "testExportBusyState=1" "browser test URL for export busy state"

Write-Host "Workset delete and export busy check passed."
