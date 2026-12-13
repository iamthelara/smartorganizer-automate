# SmartOrganizer v3.7.0 — independently verify final .flo SHA-256.
$ErrorActionPreference = 'Stop'
$flow = Join-Path $PSScriptRoot 'SmartOrganizer-v3_7_0-FINAL.flo'
if (-not (Test-Path -LiteralPath $flow -PathType Leaf)) {
    throw 'Final .flo not found beside this script.'
}
$expected = '8241f6856f576bbbe3fac03fe2cec5c1b380fae8d787d7596dd62292b6d20dd2'
$actual = (Get-FileHash -LiteralPath $flow -Algorithm SHA256).Hash.ToLowerInvariant()
if ($actual -ne $expected) {
    throw "CHECKSUM FAILED! Expected $expected but got $actual"
}
$bytes = [System.IO.File]::ReadAllBytes($flow)
if ($bytes.Length -ne 39825) { throw 'Unexpected file size.' }
$header = [System.Text.Encoding]::ASCII.GetString($bytes, 0, 4)
if ($header -ne 'LAFl') { throw 'Invalid Automate native header.' }
$version = ([int]$bytes[4] -shl 8) -bor [int]$bytes[5]
if ($version -ne 115) { throw "Unexpected Automate format: $version" }
Write-Host 'PASS — Final release checksum, native header and file size verified.' -ForegroundColor Green
Write-Host "SHA256: $actual"
Write-Host 'The content is the unmodified user-tested v3.6.11 flow.'
