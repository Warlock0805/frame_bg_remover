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

Assert-Contains "assets/app.js" "sourceAlpha" "keyer reads source alpha before rewriting alpha"
Assert-Contains "assets/app.js" "Math\.min\(sourceAlpha, alpha\)" "keyer does not increase existing transparency"
Assert-Contains "assets/app.js" "runKeyerPreserveSourceAlphaTest" "browser regression test"
Assert-Contains "assets/app.js" "testKeyerPreserveSourceAlpha" "browser regression URL flag"
Assert-Contains "assets/app.js" "keyer resurrected transparent source pixels as black" "transparent pixel assertion"
Assert-Contains "docs/TESTING.md" "testKeyerPreserveSourceAlpha=1" "browser test URL for preserving source alpha"

Write-Host "Keyer preserve source alpha check passed."
