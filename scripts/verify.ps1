# Use the JDK and the Java Mode compiler shipped in Processing 4 for Windows.
[CmdletBinding()]
param(
    [string]$Processing = "$PSScriptRoot/../.work/Processing",
    [string[]]$Sketch,
    [switch]$BuildOnly
)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$resources = (Resolve-Path "$Processing/app/resources").Path
$java = Join-Path $resources 'jdk/bin/java.exe'
$mode = Join-Path $resources 'modes/java/mode'
$core = Join-Path $resources 'core/library'
$run = New-Item -ItemType Directory -Path "$root/.work/check-$([guid]::NewGuid())"
$preferences = New-Item -ItemType Directory -Path "$run/Processing"
$book = New-Item -ItemType Directory -Path "$run/sketchbook"

$targets = Get-ChildItem -LiteralPath $root -Directory | Where-Object {
    Test-Path -LiteralPath "$($_.FullName)/$($_.Name).pde"
}

if ($Sketch) {
    foreach ($name in $Sketch) {
        if ($name -notin $targets.Name) { throw "Unknown sketch $name" }
    }

    $targets = $targets | Where-Object { $_.Name -in $Sketch }
}

if (!$targets) { throw 'No sketches found' }

$version = (Get-Item "$core/core-*.jar").BaseName -replace '^core-', ''
Write-Host "Processing $version  |  $run"
$settings = @("sketchbook.path.four=$($book.FullName.Replace('\','/'))", 'update.check=false')
$settings | Set-Content -LiteralPath "$preferences/preferences.txt" -Encoding utf8NoBOM

if (!$BuildOnly) {
    & "$resources/jdk/bin/javac.exe" -cp "$core/*" -d $run "$PSScriptRoot/Smoke.java"
    if ($LASTEXITCODE) { throw 'Could not compile the smoke test' }
}

$originalAppData = $env:APPDATA
try {
    $env:APPDATA = $run.FullName
    $classpath = @($run.FullName, "$core/*")

    foreach ($folder in $targets) {
        $name = $folder.Name
        $out = Join-Path $run $name
        $options = @("-Duser.home=$run", "-Dcompose.application.resources.dir=$resources",
                     "-Dprocessing.version=$version", '-cp', "$mode/*", 'processing.mode.java.Commander')
        Write-Host "Building $name"
        & $java @options "--sketch=$($folder.FullName)" "--output=$out" --build

        if ($LASTEXITCODE -or !(Test-Path "$out/$name.class")) {
            throw "$name did not compile"
        }

        if (!$BuildOnly) {
            $classpath += @($out, "$($folder.FullName)/code/*")
            Push-Location -LiteralPath $folder.FullName
            try {
                & $java -cp "$run;$out;$core/*;code/*" processing.core.Smoke $name "$run/$name.png"
                if ($LASTEXITCODE -or !(Test-Path "$run/$name.png")) { throw "$name did not render" }
            } finally {
                Pop-Location
            }
        }
    }

    if (!$BuildOnly -and !$Sketch) {
        $cp = $classpath -join ';'
        & "$resources/jdk/bin/javac.exe" -cp $cp -d $run "$PSScriptRoot/Behavior.java"
        if ($LASTEXITCODE) { throw 'Could not compile the behavior checks' }

        & $java -ea -cp $cp Behavior
        if ($LASTEXITCODE) { throw 'Behavior check failed' }
    }
} finally {
    $env:APPDATA = $originalAppData
}

Write-Host "Passed $(@($targets).Count) sketches"
