param([switch]$Initialize)

$ErrorActionPreference = 'Stop'
$site = 'https://kampusai.alperenayleon-67a.workers.dev/yonetim'
$credentialPath = Join-Path ([Environment]::GetFolderPath('UserProfile')) '.kampusai\site-admin-login.dpapi'
$wrangler = Join-Path $PSScriptRoot '..\node_modules\.bin\wrangler.cmd'

function Read-SecureValue([Security.SecureString]$Value) {
    $buffer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Value)
    try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($buffer) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($buffer) }
}

function Read-LocalLogin {
    $secret = Get-Content -LiteralPath $credentialPath -Raw | ConvertTo-SecureString
    Read-SecureValue $secret | ConvertFrom-Json
}

function Get-RandomBytes([int]$Size) {
    $data = New-Object byte[] $Size
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($data) } finally { $rng.Dispose() }
    return ,$data
}

function Convert-AdminHex([byte[]]$Data) {
    [BitConverter]::ToString($Data).Replace('-', '').ToLowerInvariant()
}

function Save-LocalLogin([string]$Username, [string]$Password) {
    if ($Username -notmatch '^[\p{L}\p{N}._-]{3,40}$') {
        throw 'Kullanıcı adı 3–40 karakter olmalı. Harf, rakam, nokta, alt çizgi veya kısa çizgi kullan.'
    }
    if ($Password.Length -lt 16 -or $Password.Length -gt 128 -or $Password -match '[\x00-\x1f\x7f]') {
        throw 'Şifre için 16–128 karakterlik bir parola kullan.'
    }

    $salt = Get-RandomBytes 16
    $session = Get-RandomBytes 32
    $kdf = [Security.Cryptography.Rfc2898DeriveBytes]::new(
        [string]($Username + [char]0 + $Password), [byte[]]$salt, 100000, [Security.Cryptography.HashAlgorithmName]::SHA256
    )
    try { $derived = $kdf.GetBytes(32) } finally { $kdf.Dispose() }
    $serverSecret = (Convert-AdminHex $salt) + '.' + (Convert-AdminHex $derived) + '.' + (Convert-AdminHex $session)

    $staging = $credentialPath + '.pending'
    $local = @{ username = $Username; password = $Password } | ConvertTo-Json -Compress
    $protected = ConvertTo-SecureString -String $local -AsPlainText -Force | ConvertFrom-SecureString
    [IO.File]::WriteAllText($staging, $protected)
    Push-Location $PSScriptRoot
    try {
        $serverSecret | & $wrangler secret put ADMIN_LOGIN
        if ($LASTEXITCODE -ne 0) { throw 'Yeni giriş bilgileri kaydedilemedi.' }
    } finally {
        Pop-Location
    }
    if (Test-Path -LiteralPath $credentialPath) {
        [IO.File]::Replace($staging, $credentialPath, [NullString]::Value)
    } else {
        [IO.File]::Move($staging, $credentialPath)
    }
    Write-Host 'Giriş bilgileri kaydedildi.'
}

if ($Initialize) {
    if (Test-Path -LiteralPath $credentialPath) { exit }
    $name = 'yonetim-' + (Convert-AdminHex (Get-RandomBytes 5))
    $password = [Convert]::ToBase64String((Get-RandomBytes 32)).TrimEnd('=').Replace('+','-').Replace('/','_')
    Save-LocalLogin $name $password
    exit
}

$account = Read-LocalLogin
Start-Process $site
while ($true) {
    Write-Host ''
    Write-Host '1  Kullanıcı adını panoya kopyala'
    Write-Host '2  Şifreyi panoya kopyala'
    Write-Host '3  Kullanıcı adı ve şifreyi değiştir'
    Write-Host '0  Çık'
    switch (Read-Host 'Seçim') {
        '1' { Set-Clipboard -Value $account.username; Write-Host 'Kullanıcı adı kopyalandı.' }
        '2' { Set-Clipboard -Value $account.password; Write-Host 'Şifre kopyalandı.' }
        '3' {
            try {
                $newName = (Read-SecureValue (Read-Host 'Yeni kullanıcı adı' -AsSecureString)).Trim()
                $newPassword = Read-SecureValue (Read-Host 'Yeni şifre (en az 16 karakter)' -AsSecureString)
                $repeat = Read-SecureValue (Read-Host 'Yeni şifreyi tekrar gir' -AsSecureString)
                if ($newPassword -cne $repeat) { throw 'Şifreler eşleşmedi.' }
                Save-LocalLogin $newName $newPassword
                $account = Read-LocalLogin
            } catch {
                Write-Host $_.Exception.Message
            } finally {
                $newName = $null
                $newPassword = $null
                $repeat = $null
            }
        }
        '0' { exit }
    }
}
