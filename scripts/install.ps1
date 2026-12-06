<#
.SYNOPSIS
  One-click installer, updater, and uninstaller for Antigravity CoT Translator on Windows.
.DESCRIPTION
  Installs or updates the cot-translator plugin into:
    %USERPROFILE%\.gemini\config\plugins\cot-translator
  User settings, stored API keys, cache, and exports under:
    %USERPROFILE%\.gemini\antigravity\plugin_data\cot-translator
  are ALWAYS preserved.
.EXAMPLE
  irm https://raw.githubusercontent.com/zjj1280637679-ship-it/antigravity-cot-translator/main/scripts/install.ps1 | iex
.EXAMPLE
  .\scripts\install.ps1 -Uninstall
#>
[CmdletBinding()]
param(
  [switch]$Uninstall,
  [string]$Ref = 'main',
  [string]$RepoUrl = 'https://github.com/zjj1280637679-ship-it/antigravity-cot-translator'
)

$ErrorActionPreference = 'Stop'

$PluginId = 'cot-translator'
$PluginsRoot = Join-Path $env:USERPROFILE '.gemini\config\plugins'
$TargetDir = Join-Path $PluginsRoot $PluginId
$DataDir = Join-Path $env:USERPROFILE '.gemini\antigravity\plugin_data\cot-translator'

function Write-Step([string]$Message) {
  Write-Host "[cot-translator] $Message" -ForegroundColor Cyan
}

function Write-Ok([string]$Message) {
  Write-Host "[cot-translator] $Message" -ForegroundColor Green
}

function Write-Warn([string]$Message) {
  Write-Host "[cot-translator] $Message" -ForegroundColor Yellow
}

if ($Uninstall) {
  if (Test-Path $TargetDir) {
    Write-Step "Removing plugin directory: $TargetDir"
    Remove-Item -Path $TargetDir -Recurse -Force
    Write-Ok 'Plugin removed.'
  } else {
    Write-Warn "Plugin directory not found: $TargetDir"
  }
  Write-Step "User data preserved at: $DataDir"
  Write-Host 'Restart Antigravity to complete removal.'
  exit 0
}

# 1. Verify Node.js >= 20
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
  throw 'Node.js >= 20 is required but was not found on PATH. Install from https://nodejs.org/ and retry.'
}
$nodeVerRaw = (& node -v).Trim()
if ($nodeVerRaw -match '^v(\d+)\.') {
  $nodeMajor = [int]$Matches[1]
  if ($nodeMajor -lt 20) {
    throw "Node.js >= 20 is required (found $nodeVerRaw). Please upgrade Node.js and retry."
  }
  Write-Step "Detected Node.js $nodeVerRaw"
} else {
  Write-Warn "Could not parse Node.js version '$nodeVerRaw'; continuing..."
}

# 2. Prepare staging directory
New-Item -ItemType Directory -Path $PluginsRoot -Force | Out-Null
$StageParent = Join-Path ([System.IO.Path]::GetTempPath()) ("cot-translator-install-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Path $StageParent -Force | Out-Null

try {
  $gitCmd = Get-Command git -ErrorAction SilentlyContinue
  $SourceRoot = $null

  if ($gitCmd) {
    $CloneDir = Join-Path $StageParent 'repo'
    Write-Step "Cloning $RepoUrl (ref: $Ref) via git..."
    & git clone --depth 1 --branch $Ref "$RepoUrl.git" $CloneDir
    if ($LASTEXITCODE -ne 0) {
      throw "git clone failed with exit code $LASTEXITCODE"
    }
    $SourceRoot = $CloneDir
  } else {
    $ZipPath = Join-Path $StageParent 'archive.zip'
    $ExtractDir = Join-Path $StageParent 'extracted'
    $ZipUrl = "$RepoUrl/archive/refs/heads/$Ref.zip"
    if ($Ref -match '^v\d') {
      $ZipUrl = "$RepoUrl/archive/refs/tags/$Ref.zip"
    }
    Write-Step "git not found; downloading archive $ZipUrl..."
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $ZipUrl -OutFile $ZipPath -UseBasicParsing
    Expand-Archive -Path $ZipPath -DestinationPath $ExtractDir -Force
    $TopDir = Get-ChildItem -Path $ExtractDir -Directory | Select-Object -First 1
    if (-not $TopDir) {
      throw 'Downloaded archive did not contain a top-level folder.'
    }
    $SourceRoot = $TopDir.FullName
  }

  # 3. Copy runtime plugin files into target directory (preserving user plugin_data)
  $RuntimeItems = @(
    'plugin.json',
    'hooks.json',
    'package.json',
    'LICENSE',
    'README.md',
    'README.zh-CN.md',
    'assets',
    'hooks',
    'lib',
    'sidecars',
    'skills',
    'tests'
  )

  if (Test-Path $TargetDir) {
    Write-Step "Updating existing installation at $TargetDir..."
    Remove-Item -Path $TargetDir -Recurse -Force
  }
  New-Item -ItemType Directory -Path $TargetDir -Force | Out-Null

  foreach ($item in $RuntimeItems) {
    $src = Join-Path $SourceRoot $item
    if (Test-Path $src) {
      Copy-Item -Path $src -Destination (Join-Path $TargetDir $item) -Recurse -Force
    }
  }

  Write-Ok "Installed CoT Translator into: $TargetDir"
  Write-Step "User settings, API keys & cache remain safely in: $DataDir"
  Write-Host ''
  Write-Host 'Next steps:' -ForegroundColor White
  Write-Host '  1. Restart or reload Antigravity so it discovers the updated plugin.'
  Write-Host '  2. Run /cot-translator or open the "CoT Translator" Aux-Pane in the sidebar.'
  Write-Host ''
} finally {
  if (Test-Path $StageParent) {
    Remove-Item -Path $StageParent -Recurse -Force -ErrorAction SilentlyContinue
  }
}
