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

Assert-Contains "assets/styles.css" "#animation-canvas" "animation preview canvas rule"
Assert-Contains "assets/styles.css" "aspect-ratio:\s*4\s*/\s*3" "fixed animation preview aspect ratio"
Assert-Contains "assets/styles.css" "height:\s*auto" "canvas display height is not stretched"
Assert-Contains "assets/styles.css" "align-self:\s*start" "animation canvas avoids grid row stretch"

Assert-Contains "assets/app.js" "runAnimationPreviewAspectTest" "browser regression test"
Assert-Contains "assets/app.js" "testAnimationPreviewAspect" "browser regression URL flag"
Assert-Contains "assets/app.js" "animation preview display ratio changed when file list is tall" "aspect assertion"

Assert-Contains "docs/TESTING.md" "testAnimationPreviewAspect=1" "browser test URL for animation preview aspect"

Write-Host "Animation preview aspect check passed."
