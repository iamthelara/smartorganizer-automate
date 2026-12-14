# SmartOrganizer v3.7.1 — remove Tools & safety menu (test build)
[CmdletBinding()]
param(
    [string]$InputFlow = '',
    [string]$Builder = ''
)
$ErrorActionPreference = 'Stop'
$desktop = Join-Path $env:USERPROFILE 'Desktop'
if ([string]::IsNullOrWhiteSpace($Builder)) {
    $Builder = Join-Path $desktop 'AutomateWebBuilder'
}
if (!(Test-Path -LiteralPath $Builder -PathType Container)) {
    throw "AutomateWebBuilder directory not found: $Builder"
}
if ([string]::IsNullOrWhiteSpace($InputFlow)) {
    foreach ($dir in @($desktop, $PSScriptRoot)) {
        $candidate = Join-Path $dir 'SmartOrganizer-v3_7_0-FINAL.flo'
        if (Test-Path -LiteralPath $candidate -PathType Leaf) {
            $InputFlow = $candidate
            break
        }
    }
}
if ([string]::IsNullOrWhiteSpace($InputFlow) -or !(Test-Path -LiteralPath $InputFlow -PathType Leaf)) {
    throw 'Cannot find SmartOrganizer-v3_7_0-FINAL.flo. Place it on Desktop or supply -InputFlow "C:\path\file.flo".'
}
$InputFlow = (Resolve-Path -LiteralPath $InputFlow).Path
$out = Join-Path (Split-Path -Parent $InputFlow) 'SmartOrganizer-v3_7_1-MENU-CLEANUP-TEST.flo'
if (Test-Path -LiteralPath $out) {
    throw "Refusing to overwrite existing output: $out"
}
$src = Join-Path $PSScriptRoot 'SmartOrganizer_v3_7_1_Remove_Tools_Menu.ts'
if (!(Test-Path -LiteralPath $src -PathType Leaf)) {
    throw "Missing TypeScript source from ZIP: $src"
}
$tsx = Join-Path $Builder 'node_modules\.bin\tsx.cmd'
if (!(Test-Path -LiteralPath $tsx -PathType Leaf)) {
    throw "Missing tsx.cmd in AutomateWebBuilder: $tsx"
}
$dst = Join-Path $Builder 'SmartOrganizer_v3_7_1_Remove_Tools_Menu.ts'
$log = Join-Path $desktop 'SmartOrganizer-v3_7_1-Menu-Cleanup-Log.txt'
Copy-Item -LiteralPath $src -Destination $dst -Force
Write-Host "SOURCE: $InputFlow" -ForegroundColor Cyan
Write-Host "OUTPUT: $out" -ForegroundColor Cyan
Push-Location -LiteralPath $Builder
try {
    & $tsx $dst $InputFlow 2>&1 | Tee-Object -FilePath $log
    if ($LASTEXITCODE -ne 0) { throw "Native patch failed; see $log" }
    if (!(Test-Path -LiteralPath $out -PathType Leaf)) {
        throw "No output created; see $log"
    }
    Write-Host "`nSUCCESS: $out" -ForegroundColor Green
    Write-Host 'Import into Automate and test the home menu before publishing.' -ForegroundColor Yellow
}
finally { Pop-Location }
