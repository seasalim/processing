# Use the JDK and the Java Mode compiler shipped in Processing 4 for Windows.
[CmdletBinding()]
param(
    [string]$Processing = "$PSScriptRoot/../.work/Processing",
    [string[]]$Sketch,
    [ValidateSet('All', 'Original', 'Reimagined')]
    [string]$Edition = 'All',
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
$drivers = New-Item -ItemType Directory -Path "$run/drivers"
$book = New-Item -ItemType Directory -Path "$run/sketchbook"

$sets = if ($Edition -eq 'All') { 'Original', 'Reimagined' } else { $Edition }
$total = 0

function Test-Edition([string]$set) {
    $sketchRoot = if ($set -eq 'Original') { $root } else { "$root/reimagined" }
    $output = New-Item -ItemType Directory -Path "$run/$set"
    $targets = Get-ChildItem -LiteralPath $sketchRoot -Directory | Where-Object {
        Test-Path -LiteralPath "$($_.FullName)/$($_.Name).pde"
    }

    if ($Sketch) {
        foreach ($name in $Sketch) {
            if ($name -notin $targets.Name) { throw "Unknown $set sketch $name" }
        }
        $targets = $targets | Where-Object { $_.Name -in $Sketch }
    }
    if (!$targets) { throw "No $set sketches found" }
    $script:total += @($targets).Count
    $classpath = @($drivers.FullName, "$core/*")

    foreach ($folder in $targets) {
        $name = $folder.Name
        $out = Join-Path $output $name
        $options = @("-Duser.home=$run", "-Dcompose.application.resources.dir=$resources",
                     "-Dprocessing.version=$version", '-cp', "$mode/*", 'processing.mode.java.Commander')
        Write-Host "Building $set/$name"
        & $java @options "--sketch=$($folder.FullName)" "--output=$out" --build

        if ($LASTEXITCODE -or !(Test-Path "$out/$name.class")) {
            throw "$name did not compile"
        }

        if (!$BuildOnly) {
            $classpath += @($out, "$($folder.FullName)/code/*")
            Push-Location -LiteralPath $folder.FullName
            try {
                & $java -cp "$drivers;$out;$core/*;code/*" processing.core.Smoke $name "$output/$name.png" $set
                if ($LASTEXITCODE -or !(Test-Path "$output/$name.png")) { throw "$name did not render" }
            } finally {
                Pop-Location
            }
        }
    }

    if (!$BuildOnly -and !$Sketch) {
        $cp = $classpath -join ';'
        & "$resources/jdk/bin/javac.exe" -cp $cp -d $drivers "$PSScriptRoot/${set}Behavior.java"
        if ($LASTEXITCODE) { throw 'Could not compile the behavior checks' }

        Push-Location -LiteralPath "$sketchRoot/angrypigs"
        try {
            & $java -ea -cp $cp "${set}Behavior"
            if ($LASTEXITCODE) { throw "$set behavior check failed" }
        } finally {
            Pop-Location
        }
    }
}

$version = (Get-Item "$core/core-*.jar").BaseName -replace '^core-', ''
Write-Host "Processing $version  |  $run"
$settings = @("sketchbook.path.four=$($book.FullName.Replace('\','/'))", 'update.check=false')
$settings | Set-Content -LiteralPath "$preferences/preferences.txt" -Encoding utf8NoBOM

if (!$BuildOnly) {
    & "$resources/jdk/bin/javac.exe" -cp "$core/*" -d $drivers "$PSScriptRoot/Smoke.java"
    if ($LASTEXITCODE) { throw 'Could not compile the smoke test' }
}

$originalAppData = $env:APPDATA
try {
    $env:APPDATA = $run.FullName
    foreach ($set in $sets) { Test-Edition $set }
} finally {
    $env:APPDATA = $originalAppData
}

Write-Host "Passed $total sketches"
