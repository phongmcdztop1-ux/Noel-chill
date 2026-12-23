$env:Path = "$env:USERPROFILE\.cargo\bin;$env:TEMP\opencode\noel-tools\trunk;$env:Path"
if (-not $env:CARGO_BUILD_JOBS) { $env:CARGO_BUILD_JOBS = '1' }
Set-Location $PSScriptRoot
trunk serve --release --public-url ./
