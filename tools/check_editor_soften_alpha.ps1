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

$appMarkers = @(
    "softenEditorAlpha",
    "runEditorSoftenAlphaTest",
    "testEditorSoftenAlpha",
    "editorSoftenAlphaTest",
    "hard opaque edge was not softened",
    "hard transparent edge was not softened"
)

foreach ($marker in $appMarkers) {
    Assert-Contains "assets/app.js" ([regex]::Escape($marker)) "app marker $marker"
}

Assert-Contains "docs/TESTING.md" "testEditorSoftenAlpha=1" "browser test URL for editor soften alpha"

Write-Host "Editor soften alpha check passed."
