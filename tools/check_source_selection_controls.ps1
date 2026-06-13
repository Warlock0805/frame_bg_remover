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
    "source-resource-budget",
    "source-option-video",
    "source-option-gif",
    "source-option-images",
    "source-remove-video",
    "source-remove-gif",
    "source-remove-images",
    "source-remove-button"
)

foreach ($marker in $htmlMarkers) {
    Assert-Contains "index.html" ([regex]::Escape($marker)) "html marker $marker"
}

$appMarkers = @(
    "updateSourceSelectionState",
    "clearSelectedSource",
    "setActiveSourceFiles",
    "sourceProcessing",
    "source selection delete button stayed enabled while busy",
    "source selection did not hide selected file input",
    "source selection did not restore file input",
    "runSourceSelectionLockClearTest",
    "testSourceSelectionLockClear",
    "source selection delete did not clear frames",
    "source selection did not disable other upload options"
)

foreach ($marker in $appMarkers) {
    Assert-Contains "assets/app.js" ([regex]::Escape($marker)) "app marker $marker"
}

Assert-Contains "assets/styles.css" "source-budget-notice" "resource budget notice style"
Assert-Contains "assets/styles.css" "source-option.is-disabled" "disabled source option style"
Assert-Contains "assets/styles.css" "source-option.is-selected .file-input" "selected source hides file input"
Assert-Contains "package.json" "check:source-selection" "npm script for source selection controls"
Assert-Contains "docs/TESTING.md" "testSourceSelectionLockClear=1" "browser test URL for source selection lock and clear"

Write-Host "Source selection controls check passed."
