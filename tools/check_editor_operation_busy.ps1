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

$requiredAppMarkers = @(
    "editorOperation",
    "EDITOR_OPERATION_BUSY_LABELS",
    "setEditorOperationBusy",
    "runEditorOperation",
    "runEditorOperationBusyTest",
    "testEditorOperationBusy",
    "editor operation did not disable other controls",
    "editor operation did not restore active button label"
)

foreach ($marker in $requiredAppMarkers) {
    Assert-Contains "assets/app.js" ([regex]::Escape($marker)) "app marker $marker"
}

Assert-Contains "assets/styles.css" "is-editor-busy" "editor busy canvas styling"
Assert-Contains "docs/TESTING.md" "testEditorOperationBusy=1" "browser test URL for editor operation busy state"

Write-Host "Editor operation busy check passed."
