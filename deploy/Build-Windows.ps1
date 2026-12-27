# Run on a Windows build host with the official Node 24 distribution.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$exe = (Get-Command node.exe).Source
if ((& $exe -p 'process.versions.node.split(".")[0]') -ne '24') { throw 'Node 24 required' }
$license = Join-Path (Split-Path -Parent $exe) 'LICENSE'
if (!(Test-Path $license)) { throw 'Node distribution LICENSE required' }
$stage = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $stage | Out-Null
try {
 Copy-Item $exe $stage
 Copy-Item $license (Join-Path $stage 'Node-LICENSE.txt')
 foreach ($item in 'assets','frontend','explore-campus','backend','database','config','institutions','package.json','licenses','Start-Windows.cmd','README.md','docs') {
  Copy-Item (Join-Path $root $item) $stage -Recurse
 }
 Compress-Archive -Path "$stage\*" -DestinationPath "$root\SIET-Portable-Windows.zip"
} finally { Remove-Item -LiteralPath $stage -Recurse -Force }
