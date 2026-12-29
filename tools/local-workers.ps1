[CmdletBinding()]
param(
    [ValidateSet('Start', 'Stop', 'Status', 'Run')]
    [string]$Action = 'Start',
    [ValidateSet('server', 'admin')]
    [string]$Worker
)

$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$Wrangler = Join-Path $Root 'node_modules\.bin\wrangler.cmd'
$StateDir = Join-Path $Root '.wrangler\kampusai-local'
$StatePath = Join-Path $StateDir 'workers.json'
$LogDir = Join-Path $Root '.wrangler\local-worker-logs'
$Ports = @{ server = 8787; admin = 8788 }
$Endpoints = @{
    server = 'http://127.0.0.1:8787/health'
    admin = 'http://127.0.0.1:8788/'
}

function Test-WorkerReady([string]$Name) {
    try {
        $response = Invoke-WebRequest -UseBasicParsing -Uri $Endpoints[$Name] -TimeoutSec 3
        if ($response.StatusCode -ne 200) { return $false }
        if ($Name -eq 'server') {
            return $response.Headers['Content-Type'] -match 'application/json' -and
                $null -ne ($response.Content | ConvertFrom-Json -ErrorAction Stop)
        }
        return $response.Content -match '(?is)<title>\s*Kamp.sAI|Kamp.sAI'
    } catch { return $false }
}

function Test-PortInUse([int]$Port) {
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $result = $client.BeginConnect('127.0.0.1', $Port, $null, $null)
        if (-not $result.AsyncWaitHandle.WaitOne(500)) { return $false }
        $client.EndConnect($result)
        return $true
    } catch { return $false }
    finally { $client.Close() }
}

function Get-WorkerState {
    if (-not (Test-Path -LiteralPath $StatePath)) { return @{} }
    try {
        $raw = Get-Content -LiteralPath $StatePath -Raw
        if (-not $raw.Trim()) { return @{} }
        $state = $raw | ConvertFrom-Json
        $result = @{}
        foreach ($name in @('server', 'admin')) {
            if ($state.$name) { $result[$name] = $state.$name }
        }
        return $result
    } catch { return @{} }
}

function Save-WorkerState($State) {
    if (-not (Test-Path -LiteralPath $StateDir)) {
        New-Item -ItemType Directory -Path $StateDir -Force | Out-Null
    }
    $json = $State | ConvertTo-Json -Depth 4
    [IO.File]::WriteAllText($StatePath, $json, [Text.Encoding]::UTF8)
}

function Stop-TrackedWorker([string]$Name, $Entry) {
    $id = 0
    if (-not [int]::TryParse([string]$Entry.pid, [ref]$id) -or $id -lt 1) { return $false }
    $process = Get-CimInstance Win32_Process -Filter "ProcessId=$id" -ErrorAction SilentlyContinue
    if (-not $process -or $process.Name -notmatch '^powershell(\.exe)?$') { return $false }
    $commandLine = [string]$process.CommandLine
    if ($commandLine -notmatch [regex]::Escape($PSCommandPath) -or
        $commandLine -notmatch '(?i)-Action\s+Run' -or
        $commandLine -notmatch ('(?i)-Worker\s+' + [regex]::Escape($Name))) { return $false }
    $taskkill = Join-Path $env:SystemRoot 'System32\taskkill.exe'
    # Ağaçtaki bir alt süreç bu sırada kendiliğinden kapanmış olabilir; taskkill'in uyarısı hata sayılmaz, sonuca bakılır.
    $ErrorActionPreference = 'Continue'
    & $taskkill /PID $id /T /F *> $null
    $ErrorActionPreference = 'Stop'
    Wait-Process -Id $id -Timeout 30 -ErrorAction SilentlyContinue
    # Kapanan süreç, Windows onu listeden silene kadar kısa süre görünür; bitmiş sayılana dek beklenir.
    for ($wait = 0; $wait -lt 60; $wait++) {
        $left = Get-Process -Id $id -ErrorAction SilentlyContinue
        if (-not $left -or $left.HasExited) { return $true }
        Start-Sleep -Milliseconds 500
    }
    if (Get-Process -Id $id -ErrorAction SilentlyContinue) { throw ("Yerel {0} Worker durdurulamadı." -f $Name) }
    return $true
}

if ($Action -eq 'Run') {
    if (-not $Worker) { throw 'Worker adı eksik.' }
    $config = if ($Worker -eq 'server') { Join-Path $Root 'server\wrangler.toml' } else { Join-Path $Root 'site\admin\wrangler.toml' }
    if (-not (Test-Path -LiteralPath $Wrangler)) { throw 'Wrangler bulunamadı. Proje klasöründe npm install çalıştırın.' }
    Push-Location $Root
    try {
        & $Wrangler dev --local --config $config --port $Ports[$Worker] --log-level error --show-interactive-dev-session=false
        exit $LASTEXITCODE
    } finally { Pop-Location }
}

if ($Action -eq 'Status') {
    foreach ($name in @('server', 'admin')) {
        $label = if (Test-WorkerReady $name) { 'hazır' } elseif (Test-PortInUse $Ports[$name]) { 'port dolu, KampüsAI Worker doğrulanamadı' } else { 'kapalı' }
        Write-Host ("{0} (localhost:{1}): {2}" -f $name, $Ports[$name], $label)
    }
    exit 0
}

$state = Get-WorkerState
if ($Action -eq 'Stop') {
    $stopNames = if ($Worker) { @($Worker) } else { @('server', 'admin') }
    foreach ($name in $stopNames) {
        if ($state.ContainsKey($name)) {
            if (Stop-TrackedWorker $name $state[$name]) {
                Write-Host ("Yerel {0} Worker durduruldu." -f $name)
            } elseif (Test-WorkerReady $name) {
                Write-Host ("Yerel {0} Worker başka bir süreç tarafından başlatılmış; ona dokunulmadı." -f $name)
            }
            $state.Remove($name)
        }
    }
    Save-WorkerState $state
    exit 0
}

if (-not (Test-Path -LiteralPath (Join-Path $Root 'server\.dev.vars'))) {
    throw 'server/.dev.vars bulunamadı; yerel AI servis anahtarları yapılandırılmamış.'
}
if (-not (Test-Path -LiteralPath (Join-Path $Root 'site\admin\.dev.vars'))) {
    throw 'site/admin/.dev.vars bulunamadı; yerel yönetici giriş ayarı yapılandırılmamış.'
}
if (-not (Test-Path -LiteralPath $Wrangler)) {
    throw 'Wrangler bulunamadı. Proje klasöründe npm install çalıştırın.'
}
foreach ($name in @('server', 'admin')) {
    if (-not (Test-WorkerReady $name) -and (Test-PortInUse $Ports[$name])) {
        throw ("localhost:{0} başka bir servis tarafından kullanılıyor; o süreç kapatılmadı." -f $Ports[$name])
    }
}

if (-not (Test-Path -LiteralPath $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
}
$started = @{}
foreach ($name in @('server', 'admin')) {
    if (Test-WorkerReady $name) {
        Write-Host ("Yerel {0} Worker hazır (localhost:{1})." -f $name, $Ports[$name])
        continue
    }
    if (Test-PortInUse $Ports[$name]) {
        throw ("localhost:{0} başka bir servis tarafından kullanılıyor; o süreç kapatılmadı." -f $Ports[$name])
    }

    $stdout = Join-Path $LogDir ($name + '.out.log')
    $stderr = Join-Path $LogDir ($name + '.err.log')
    $arguments = '-NoLogo -NoProfile -ExecutionPolicy Bypass -File "' + $PSCommandPath + '" -Action Run -Worker ' + $name
    $process = Start-Process -FilePath (Join-Path $PSHOME 'powershell.exe') -ArgumentList $arguments `
        -WorkingDirectory $Root -WindowStyle Hidden -RedirectStandardOutput $stdout -RedirectStandardError $stderr -PassThru
    $started[$name] = @{ pid = $process.Id; startedUtc = [DateTime]::UtcNow.ToString('o') }
    $ready = $false
    for ($try = 0; $try -lt 60; $try++) {
        if (Test-WorkerReady $name) { $ready = $true; break }
        if (-not (Get-Process -Id $process.Id -ErrorAction SilentlyContinue)) { break }
        Start-Sleep -Seconds 1
    }
    if (-not $ready) {
        foreach ($startedName in @($started.Keys)) { Stop-TrackedWorker $startedName $started[$startedName] | Out-Null }
        throw ("Yerel {0} Worker başlatılamadı. Ayrıntı için .wrangler/local-worker-logs klasöründeki günlükleri kontrol edin." -f $name)
    }
    $state[$name] = $started[$name]
    Write-Host ("Yerel {0} Worker hazır (localhost:{1})." -f $name, $Ports[$name])
}
Save-WorkerState $state

# Öğretmen kayıtları admin Worker'dadır; iki yerel Worker birbirine hazır göründükten sonra bağlanır.
# Bağlantı kurulmadan gelen istekler "Network connection lost" ile düştüğü için 200 yanıtı beklenir.
$linked = $false
for ($try = 0; $try -lt 20 -and -not $linked; $try++) {
    try {
        $probe = Invoke-WebRequest -UseBasicParsing -Method Post -Uri 'http://127.0.0.1:8787/teacher/session' `
            -Headers @{ Origin = 'http://localhost:8765' } -ContentType 'application/json' -Body '{"token":"yerel-baglanti-denemesi"}' -TimeoutSec 5
        $code = [int]$probe.StatusCode
    } catch { $code = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { 0 } }
    $linked = $code -eq 200
    if (-not $linked) { Start-Sleep -Seconds 4 }
}
if (-not $linked) { throw 'Yerel server ve admin Worker birbirine bağlanamadı.' }
