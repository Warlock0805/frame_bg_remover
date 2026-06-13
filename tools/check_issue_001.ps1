$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$indexPath = Join-Path -Path $projectRoot -ChildPath "index.html"

if (-not (Test-Path -LiteralPath $indexPath -PathType Leaf)) {
    throw "Missing index.html"
}

$content = Get-Content -LiteralPath $indexPath -Raw -Encoding UTF8

function Assert-Contains {
    param(
        [Parameter(Mandatory = $true)][string]$Pattern,
        [Parameter(Mandatory = $true)][string]$Description
    )
    if ($content -notmatch $Pattern) {
        throw "index.html missing: $Description"
    }
}

Assert-Contains 'data-testid="app-shell"' "app shell"
Assert-Contains 'data-testid="step-extract"' "extract step"
Assert-Contains 'data-testid="step-edit-organize"' "edit and organize step"
Assert-Contains 'data-testid="step-export"' "export step"
Assert-Contains 'data-testid="video-input"' "video input"
Assert-Contains 'data-testid="gif-input"' "gif input"
Assert-Contains 'data-testid="image-sequence-input"' "image sequence input"
Assert-Contains 'data-testid="selected-files"' "selected files status"
Assert-Contains 'data-testid="local-only-notice"' "local only notice"
Assert-Contains 'data-testid="empty-state"' "empty state"
Assert-Contains 'data-testid="blocked-state"' "blocked state"
Assert-Contains 'accept="video/\*"' "video accept filter"
Assert-Contains 'accept="image/gif"' "gif accept filter"
Assert-Contains 'accept="image/\*"' "image accept filter"
Assert-Contains 'multiple' "image sequence multiple select"
Assert-Contains 'disabled' "disabled next-step controls"

Write-Host "Issue 001 shell check passed."
