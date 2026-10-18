Add-Type -AssemblyName System.Drawing

$logoPath = (Resolve-Path "src/assets/logo.png").Path
$img = [System.Drawing.Image]::FromFile($logoPath)
$tempPath = [System.IO.Path]::GetTempFileName() + ".png"

$img.Save($tempPath, [System.Drawing.Imaging.ImageFormat]::Png)
$img.Dispose()

Copy-Item $tempPath $logoPath -Force
Remove-Item $tempPath -Force

$mipmapDirs = @(
  "android/app/src/main/res/mipmap-mdpi",
  "android/app/src/main/res/mipmap-hdpi",
  "android/app/src/main/res/mipmap-xhdpi",
  "android/app/src/main/res/mipmap-xxhdpi",
  "android/app/src/main/res/mipmap-xxxhdpi"
)

foreach ($dir in $mipmapDirs) {
  Copy-Item $logoPath (Join-Path $dir "ic_launcher.png") -Force
  Copy-Item $logoPath (Join-Path $dir "ic_launcher_round.png") -Force
  Copy-Item $logoPath (Join-Path $dir "ic_launcher_foreground.png") -Force
}

Copy-Item $logoPath "android/app/src/main/res/drawable/app_logo.png" -Force
Write-Output "Successfully converted and copied true PNG icons."
