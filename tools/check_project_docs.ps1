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

function Assert-MarkdownLinksExist {
    param([Parameter(Mandatory = $true)][string]$RelativePath)
    $path = Join-ProjectPath $RelativePath
    $baseDir = Split-Path -Parent $path
    $content = Get-Content -LiteralPath $path -Raw -Encoding UTF8
    $matches = [regex]::Matches($content, '\]\(([^)#]+\.md)\)')
    foreach ($match in $matches) {
        $target = $match.Groups[1].Value
        if ($target -match '^[a-zA-Z]+:') {
            continue
        }
        $targetPath = Join-Path -Path $baseDir -ChildPath $target
        if (-not (Test-Path -LiteralPath $targetPath -PathType Leaf)) {
            throw "Broken markdown link: $RelativePath -> $target"
        }
    }
}

$requiredFiles = @(
    "AGENTS.md",
    "docs/design.md",
    "docs/HARNESS_ENGINEERING_WORKFLOW.md",
    "docs/issues/README.md",
    "docs/issues/ISSUE_TEMPLATE.md",
    "docs/TESTING.md",
    "tools/check_issue_001.ps1",
    "tools/check_app_features.ps1",
    "tools/check_play_preview_perf.ps1",
    "tools/check_video_seek_resilience.ps1",
    "tools/check_startup_open_source.ps1"
)

$issueFiles = @(
    "docs/issues/001-single-page-shell.md",
    "docs/issues/002-video-frame-extraction.md",
    "docs/issues/003-image-sequence-import.md",
    "docs/issues/004-gif-import-decision.md",
    "docs/issues/005-framestore-organizer.md",
    "docs/issues/006-keyer-batch-background-removal.md",
    "docs/issues/007-keyer-preview-controls.md",
    "docs/issues/008-single-frame-editor.md",
    "docs/issues/009-png-zip-export.md",
    "docs/issues/010-sprite-sheet-export.md",
    "docs/issues/011-gif-export.md",
    "docs/issues/012-performance-progress-cancel.md"
)

foreach ($file in $requiredFiles) {
    Assert-File $file
}

foreach ($file in $issueFiles) {
    Assert-File $file
}

$numberedIssues = Get-ChildItem -LiteralPath (Join-ProjectPath "docs/issues") -Filter "*.md" |
    Where-Object { $_.Name -match '^\d{3}-.*\.md$' }
if ($numberedIssues.Count -ne 12) {
    throw "Expected 12 numbered issue files, found $($numberedIssues.Count)"
}

Assert-Contains "AGENTS.md" "docs/design\.md" "design doc entry"
Assert-Contains "AGENTS.md" "docs/TESTING\.md" "testing doc entry"
Assert-Contains "AGENTS.md" "docs/issues/README\.md" "issue index entry"
Assert-Contains "AGENTS.md" "tools\\check_project_docs\.ps1|tools/check_project_docs\.ps1" "harness check command"

Assert-Contains "docs/design.md" "Problem Statement" "PRD problem statement"
Assert-Contains "docs/design.md" "User Stories" "PRD user stories"
Assert-Contains "docs/design.md" "Implementation Decisions" "PRD implementation decisions"
Assert-Contains "docs/design.md" "Testing Decisions" "PRD testing decisions"
Assert-Contains "docs/design.md" "Out of Scope" "PRD out of scope"
Assert-Contains "docs/design.md" "FrameSource" "frame source module"
Assert-Contains "docs/design.md" "Keyer" "background keyer module"
Assert-Contains "docs/design.md" "FrameStore" "frame store module"
Assert-Contains "docs/design.md" "PNG ZIP" "PNG ZIP export"
Assert-Contains "docs/design.md" "Sprite Sheet" "Sprite Sheet export"
Assert-Contains "docs/design.md" "GIF" "GIF export"
Assert-Contains "docs/design.md" "200" "first-version frame limit"

Assert-Contains "docs/HARNESS_ENGINEERING_WORKFLOW.md" "RED" "RED/GREEN workflow"
Assert-Contains "docs/HARNESS_ENGINEERING_WORKFLOW.md" "GREEN" "RED/GREEN workflow"
Assert-Contains "docs/HARNESS_ENGINEERING_WORKFLOW.md" "docs/issues/README\.md" "issue index workflow"
Assert-Contains "docs/issues/ISSUE_TEMPLATE.md" "RED" "RED field"
Assert-Contains "docs/issues/ISSUE_TEMPLATE.md" "GREEN" "GREEN field"
Assert-Contains "docs/issues/ISSUE_TEMPLATE.md" "AFK / HITL" "slice type field"
Assert-Contains "docs/issues/ISSUE_TEMPLATE.md" "check_project_docs\.ps1" "verification command"
Assert-Contains "docs/issues/README.md" "001-single-page-shell\.md" "issue 001 index entry"
Assert-Contains "docs/issues/README.md" "012-performance-progress-cancel\.md" "issue 012 index entry"
Assert-Contains "docs/issues/README.md" "004-gif-import-decision\.md.*done" "GIF decision done status"
Assert-Contains "docs/issues/004-gif-import-decision.md" "done" "GIF decision status"
Assert-Contains "docs/issues/004-gif-import-decision.md" "HITL" "GIF decision slice type"
Assert-Contains "docs/issues/004-gif-import-decision.md" "vendored" "GIF local dependency decision"
Assert-Contains "docs/TESTING.md" "npm install" "npm install command"
Assert-Contains "docs/TESTING.md" "npm start" "local server test command"
Assert-Contains "docs/TESTING.md" "start\.ps1" "PowerShell startup script command"
Assert-Contains "docs/TESTING.md" "check_startup_open_source\.ps1" "startup check command"
Assert-Contains "docs/TESTING.md" "check_issue_001\.ps1" "issue 001 check command"
Assert-Contains "docs/TESTING.md" "check_app_features\.ps1" "app feature check command"
Assert-Contains "docs/TESTING.md" "check_play_preview_perf\.ps1" "play preview performance check command"
Assert-Contains "docs/TESTING.md" "check_video_seek_resilience\.ps1" "video seek resilience check command"
Assert-Contains "docs/TESTING.md" "gifuct-js@2\.1\.2" "GIF decoder dependency"
Assert-Contains "docs/TESTING.md" "gif\.js\.optimized@1\.0\.1" "GIF encoder dependency"
Assert-Contains "docs/TESTING.md" "jszip@3\.10\.1" "ZIP dependency"

foreach ($file in $issueFiles) {
    Assert-Contains $file "ready-for-agent|needs-decision|done" "issue status"
    Assert-Contains $file "AFK|HITL" "issue slice type"
    Assert-Contains $file "check_project_docs\.ps1" "issue verification command"
}

Assert-MarkdownLinksExist "docs/issues/README.md"

Write-Host "Harness docs check passed."
