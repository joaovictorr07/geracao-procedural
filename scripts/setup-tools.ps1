# Executar somente após a aprovação de versão e origem.
$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot '..\.tools'
[void][IO.Directory]::CreateDirectory($root)
if ((Get-Item -LiteralPath $root).Attributes -band [IO.FileAttributes]::ReparsePoint) {
    throw 'Diretório indireto'
}
$packages = @(
    @{
        Name = 'blender-4.5.18-windows-x64'
        Base = 'https://download.blender.org/release/Blender4.5/'
        Hash = 'a30713554b8fe83e92114d7792a75cbc5204333b6edd886852c82195572a6c34'
        Binary = 'blender.exe'
    },
    @{
        Name = 'ffmpeg-9.1-essentials_build'
        Base = 'https://www.gyan.dev/ffmpeg/builds/packages/'
        Hash = 'b9bbbb3acece000cbeec994f856649354e52c773807841e78908374b24d658fd'
        Binary = 'bin\ffprobe.exe'
    }
)
foreach ($package in $packages) {
    $zip = Join-Path $root ($package.Name + '.zip')
    $destination = Join-Path $root $package.Name
    if (!(Test-Path -LiteralPath $zip)) {
        Invoke-WebRequest -Uri ($package.Base + $package.Name + '.zip') -OutFile $zip
    }
    if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $package.Hash) {
        throw "SHA-256 divergente em $zip"
    }
    if (!(Test-Path -LiteralPath $destination)) {
        tar.exe -xf $zip -C $root
        if ($LASTEXITCODE) { throw "Falha ao extrair $zip" }
    }
    if (!(Test-Path -LiteralPath (Join-Path $destination $package.Binary))) {
        throw "Extração incompleta em $destination"
    }
    Write-Output "ZIP verificado e executável presente em $destination"
}
