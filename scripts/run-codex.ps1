param(
  [Parameter(Mandatory = $true)]
  [string]$Model
)

$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)
[Console]::InputEncoding = $utf8
[Console]::OutputEncoding = $utf8
$OutputEncoding = $utf8
$codexPath = $env:CODEX_CLI_PATH

if (-not $codexPath) {
  $extensionRoots = @(
    (Join-Path $env:USERPROFILE '.vscode\extensions'),
    (Join-Path $env:USERPROFILE '.vscode-insiders\extensions')
  )
  $architectureFolders = if ([System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture -eq 'Arm64') {
    @('windows-arm64', 'windows-x86_64')
  } else {
    @('windows-x86_64', 'windows-arm64')
  }

  foreach ($root in $extensionRoots) {
    if (-not (Test-Path -LiteralPath $root)) {
      continue
    }
    $extensions = Get-ChildItem -LiteralPath $root -Directory -Filter 'openai.chatgpt-*' |
      Sort-Object Name -Descending
    foreach ($extension in $extensions) {
      foreach ($architecture in $architectureFolders) {
        $candidate = Join-Path $extension.FullName bin\$architecture\codex.exe
        if (Test-Path -LiteralPath $candidate) {
          $codexPath = $candidate
          break
        }
      }
      if ($codexPath) {
        break
      }
    }
    if ($codexPath) {
      break
    }
  }
}

if (-not $codexPath) {
  $command = Get-Command codex -ErrorAction SilentlyContinue
  if ($command) {
    $codexPath = $command.Source
  }
}

if (-not $codexPath) {
  throw 'Codex CLI est introuvable. Installe Codex ou définis CODEX_CLI_PATH.'
}

$promptText = [Console]::In.ReadToEnd()
$codexArguments = @(
  'exec',
  '--ephemeral',
  '--ignore-user-config',
  '--ignore-rules',
  '--sandbox',
  'read-only',
  '--skip-git-repo-check',
  '--color',
  'never',
  '--model',
  $Model,
  '-'
)
$promptText | & $codexPath $codexArguments
exit $LASTEXITCODE
