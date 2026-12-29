# android-imzala.ps1 — APK'yı kalıcı yayın anahtarıyla derleyip imzalar (tools/yayinla.mjs, Android adımı),
# sonra Drive'a yükleyip yüklemediğini ve siteyi yayınlayıp yayınlamayacağını sorar.
#   npm run release:android
# Anahtar şifresi ekranda görünmez, hiçbir dosyaya yazılmaz; komut bitince bellekten silinir.
param([string]$Surum = "")
$root = Split-Path -Parent $PSScriptRoot
if (-not $Surum) { $Surum = (Get-Content (Join-Path $root "package.json") -Raw | ConvertFrom-Json).version }
Write-Host "KampüsAI $Surum — Android APK"
Write-Host "1.72'yi imzalayan anahtar gerekir; farklı anahtarla imzalanan APK eski uygulamanın üzerine kurulmaz."
$ks = (Read-Host "Yayın anahtarı dosyasının (.jks / .keystore) tam yolu").Trim().Trim('"')
if (-not $ks -or -not (Test-Path -LiteralPath $ks)) { Write-Host "Dosya bulunamadı: $ks"; exit 1 }
$alias = (Read-Host "Anahtar takma adı (boş bırakırsan: kampusai)").Trim()
$sec = Read-Host "Anahtar şifresi" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
Push-Location $root
try {
  $env:KAMPUSAI_KEYSTORE = $ks
  $env:KAMPUSAI_KEYSTORE_PASS = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  if ($alias) { $env:KAMPUSAI_KEY_ALIAS = $alias }
  node tools/yayinla.mjs --surum $Surum --atla testler,web,windows
  $code = $LASTEXITCODE
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  Remove-Item Env:KAMPUSAI_KEYSTORE_PASS, Env:KAMPUSAI_KEYSTORE, Env:KAMPUSAI_KEY_ALIAS -ErrorAction SilentlyContinue
  Pop-Location
}
exit $code
