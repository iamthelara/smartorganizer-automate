# SmartOrganizer v3.7.3 TEST - Remove menu 05 Tools & safety, renumber
# duplicates as 05, and rename Settings/History folders for modes 01,02,05.
# Bundled stable v3.7.0 native source is the default input.
[CmdletBinding()]
param(
    [string] $InputFlow = '',
    [string] $Builder = ''
)
$ErrorActionPreference = 'Stop'
$desktop = Join-Path $env:USERPROFILE 'Desktop'
if ([string]::IsNullOrWhiteSpace($Builder)) {
    $Builder = Join-Path $desktop 'AutomateWebBuilder'
}
if (!(Test-Path -LiteralPath $Builder -PathType Container)) {
    throw "AutomateWebBuilder folder not found: $Builder"
}
if ([string]::IsNullOrWhiteSpace($InputFlow)) {
    foreach ($place in @($PSScriptRoot, $desktop)) {
        $possible = Join-Path $place 'SmartOrganizer-v3_7_0-FINAL.flo'
        if (Test-Path -LiteralPath $possible -PathType Leaf) {
            $InputFlow = $possible
            break
        }
    }
}
if ([string]::IsNullOrWhiteSpace($InputFlow) -or
    !(Test-Path -LiteralPath $InputFlow -PathType Leaf)) {
    throw 'Missing native v3.7.0 .flo. Use -InputFlow "C:\path\SmartOrganizer-v3_7_0-FINAL.flo"'
}
$InputFlow = (Resolve-Path -LiteralPath $InputFlow).Path
$expectedSha256 = '8241f6856f576bbbe3fac03fe2cec5c1b380fae8d787d7596dd62292b6d20dd2'
$actualSha256 = (Get-FileHash -LiteralPath $InputFlow -Algorithm SHA256).Hash.ToLowerInvariant()
if ($actualSha256 -ne $expectedSha256) {
    throw "Wrong or modified source FLO. Expected $expectedSha256; got $actualSha256"
}
$out = Join-Path (Split-Path -Parent $InputFlow) 'SmartOrganizer-v3_7_3-LARGE-SCAN-TEST.flo'
if (Test-Path -LiteralPath $out -PathType Leaf) {
    throw "Output already exists, refusing overwrite: $out"
}
$typescript = Join-Path $PSScriptRoot 'SmartOrganizer_v3_7_3_Large_Scan_Renumber05_NamedFolders.ts'
if (!(Test-Path -LiteralPath $typescript -PathType Leaf)) {
    throw "TypeScript source missing in extracted ZIP: $typescript"
}
$tsx = Join-Path $Builder 'node_modules\.bin\tsx.cmd'
if (!(Test-Path -LiteralPath $tsx -PathType Leaf)) {
    throw "AutomateWebBuilder tsx.cmd missing: $tsx"
}
$dst = Join-Path $Builder 'SmartOrganizer_v3_7_3_Large_Scan_Renumber05_NamedFolders.ts'
if (Test-Path -LiteralPath $dst -PathType Leaf) {
    $a = (Get-FileHash -LiteralPath $typescript -Algorithm SHA256).Hash
    $b = (Get-FileHash -LiteralPath $dst -Algorithm SHA256).Hash
    if ($a -ne $b) {
        throw "Builder already contains a DIFFERENT v3.7.3 script: $dst. Rename the old file manually instead of overwriting it."
    }
} else {
    Copy-Item -LiteralPath $typescript -Destination $dst
}
$log = Join-Path $desktop 'SmartOrganizer-v3_7_3-Large-Scan-Build-Log.txt'
Write-Host "SOURCE: $InputFlow" -ForegroundColor Cyan
Write-Host "OUTPUT: $out" -ForegroundColor Cyan
Write-Host "SOURCE SHA256 VERIFIED: $actualSha256" -ForegroundColor Green
Write-Host "LOG:    $log" -ForegroundColor Cyan
Push-Location -LiteralPath $Builder
try {
    & $tsx $dst $InputFlow 2>&1 | Tee-Object -FilePath $log
    if ($LASTEXITCODE -ne 0) {
        throw "Native builder failed (exit code $LASTEXITCODE). Check $log"
    }
    if (!(Test-Path -LiteralPath $out -PathType Leaf)) {
        throw "Builder completed without generating the output: $out"
    }
    Write-Host "`nSUCCESS: $out" -ForegroundColor Green
    Write-Host 'TEST ONLY: scan up to 20000 files. Cancel before any moves. See README for details.' -ForegroundColor Yellow
} finally {
    Pop-Location
}
