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

@(
    "package.json",
    "package-lock.json",
    "start.ps1",
    "start.cmd",
    "README.md",
    ".gitignore"
) | ForEach-Object { Assert-File $_ }

Assert-Contains "package.json" '"start"\s*:\s*"http-server \. -a 127\.0\.0\.1 -p 5177 -c-1 -o"' "npm start static HTTP server"
Assert-Contains "package.json" '"http-server"\s*:' "http-server dependency"
Assert-Contains "package.json" '"check:startup"' "startup check npm script"

Assert-Contains "start.ps1" '\$PSScriptRoot' "PowerShell script changes to its own directory"
Assert-Contains "start.ps1" '\$npmCommand\.Source install' "PowerShell script installs dependencies"
Assert-Contains "start.ps1" '\$npmCommand\.Source start' "PowerShell script starts npm server"
Assert-Contains "start.ps1" 'Get-NetTCPConnection' "PowerShell script checks whether the port is already in use"
Assert-Contains "start.ps1" '\$env:ComSpec /c start "" \$appUrl' "PowerShell script opens existing URL when server is already running"

Assert-Contains "start.cmd" 'cd /d "%~dp0"' "cmd script changes to its own directory"
Assert-Contains "start.cmd" 'chcp 65001' "cmd script uses UTF-8 console output"
Assert-Contains "start.cmd" 'title Frame BG Remover' "cmd script sets a readable window title"
Assert-Contains "start.cmd" 'npm install' "cmd script installs dependencies"
Assert-Contains "start.cmd" 'npm start' "cmd script starts npm server"
Assert-Contains "start.cmd" 'Get-NetTCPConnection' "cmd script checks whether the port is already in use"
Assert-Contains "start.cmd" 'Port %APP_PORT% is already in use' "cmd script reports existing local server"
Assert-Contains "start.cmd" 'pause' "cmd script keeps the window open after startup errors or server stop"
Assert-Contains "start.cmd" '127\.0\.0\.1:5177' "cmd script prints local URL"

Assert-Contains "README.md" 'npm install' "README install command"
Assert-Contains "README.md" 'npm start' "README start command"
Assert-Contains "README.md" 'http://127\.0\.0\.1:5177/' "README local URL"
Assert-Contains "README.md" 'EADDRINUSE' "README explains occupied port behavior"

Assert-Contains ".gitignore" 'node_modules/' "ignore node_modules"

$gitignore = Get-Content -LiteralPath (Join-ProjectPath ".gitignore") -Raw -Encoding UTF8
if ($gitignore -match '(^|\r?\n)\s*package-lock\.json\s*(\r?\n|$)') {
    throw ".gitignore must not ignore package-lock.json"
}

Write-Host "Startup and open-source packaging check passed."
