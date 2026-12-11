# Dong goi game Snug Nook (Tim do vat) thanh APK/AAB Android (Windows).
# Chay qua build-apk.bat o thu muc goc game. Can JDK 21 va Android SDK (tu cai neu thieu).
# Project Android native nam o apk\android (vo WebView). Script nay:
#   1. chep project Android + game web sang thu muc khong dau (Gradle/AGP hay loi voi duong dan tieng Viet)
#   2. ghi phien ban, duong dan SDK
#   3. goi Gradle build, chep APK/AAB ra ngoai, cai len dien thoai neu can
# File nay chi dung ky tu ASCII de Windows PowerShell 5.1 doc dung.
[CmdletBinding()]
param(
  [string]$GameDir = '',         # mac dinh: thu muc cha cua apk\ (thu muc game)
  [string]$AndroidDir = '',      # mac dinh: apk\android (nam trong repo)
  [string]$OutDir = '',          # mac dinh: %LOCALAPPDATA%\snugnook-apk (duong dan khong dau)
  [switch]$Release,              # build APK release da ky (tu tao khoa neu chua co)
  [switch]$Aab,                  # build file AAB (Android App Bundle) da ky de tai len Google Play
  [switch]$Install,              # cai APK len dien thoai dang cam USB
  [switch]$Clean,                # xoa project Android da chep va tao lai (giu khoa ky)
  [int]$VersionCode = 0,         # tang moi lan phat hanh ban moi, vd 2, 3...
  [string]$VersionName = '',     # vd 1.1
  [string]$ApkDir = '',          # noi nhan file APK; mac dinh apk\out
  [switch]$Portable,             # khong ghi ANDROID_HOME vao cau hinh nguoi dung
  [switch]$NoReveal              # khong mo Explorer sau khi build
)

$ErrorActionPreference = 'Stop'
if ($Aab) { $Release = $true }
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ScriptDir = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $MyInvocation.MyCommand.Definition }

$AppName = 'SnugNook'
$SdkPlatform = 'android-36'
$SdkBuildTools = '36.0.0'
$CmdlineToolsFallback = '16111833'

$Utf8 = New-Object System.Text.UTF8Encoding $false
function Read-Utf8([string]$Path) { [IO.File]::ReadAllText($Path, $Utf8) }
function Write-Utf8([string]$Path, [string]$Text) { [IO.File]::WriteAllText($Path, $Text, $Utf8) }
function Step([string]$Msg) { Write-Host ''; Write-Host "==> $Msg" -ForegroundColor Cyan }
function Info([string]$Msg) { Write-Host "    $Msg" }
function Warn([string]$Msg) { Write-Host "    $Msg" -ForegroundColor Yellow }

function Exec([string]$Exe, [string[]]$ArgList) {
  & $Exe @ArgList | Out-Host
  if ($LASTEXITCODE -ne 0) { throw "Lenh loi (ma $LASTEXITCODE): $Exe $($ArgList -join ' ')" }
}

function Update-Path {
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
}

function Install-WithWinget([string]$Id) {
  if (-not (Get-Command winget.exe -ErrorAction SilentlyContinue)) {
    throw "Khong tim thay winget de cai $Id. Hay cai thu cong roi chay lai."
  }
  Info "Dang cai $Id bang winget (co the hien hop thoai xin quyen Admin)..."
  & winget.exe install -e --id $Id --accept-package-agreements --accept-source-agreements | Out-Host
  Update-Path
}

function Test-AsciiPath([string]$Path) { $Path -match '^[\x20-\x7E]+$' }
function Remove-BuildPath([string]$Path, [string]$Root) {
  $target = [IO.Path]::GetFullPath($Path).TrimEnd('\')
  $allowed = [IO.Path]::GetFullPath($Root).TrimEnd('\')
  if (-not $target.StartsWith($allowed + '\', [StringComparison]::OrdinalIgnoreCase)) { throw "Unsafe cleanup target: $target" }
  if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force }
}

# robocopy: ma thoat 0-7 la thanh cong
function Copy-Tree([string]$Src, [string]$Dst, [string[]]$ExcludeDirs = @(), [string[]]$ExcludeFiles = @()) {
  $args = @($Src, $Dst, '/E', '/NFL', '/NDL', '/NJH', '/NJS', '/NP', '/R:2', '/W:1')
  if ($ExcludeDirs.Count) { $args += '/XD'; $args += $ExcludeDirs }
  if ($ExcludeFiles.Count) { $args += '/XF'; $args += $ExcludeFiles }
  & robocopy.exe @args | Out-Null
  if ($LASTEXITCODE -gt 7) { throw "robocopy loi (ma $LASTEXITCODE): $Src -> $Dst" }
}

# ---------- JDK ----------
function Get-JavaMajor([string]$Dir) {
  $exe = Join-Path $Dir 'bin\java.exe'
  if (-not (Test-Path $exe)) { return 0 }
  $old = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  $out = (& $exe -version 2>&1 | ForEach-Object { "$_" }) -join "`n"
  $ErrorActionPreference = $old
  if ($out -match 'version "(\d+)(\.(\d+))?') {
    $m = [int]$Matches[1]
    if ($m -eq 1 -and $Matches[3]) { $m = [int]$Matches[3] }
    return $m
  }
  0
}

function Find-Jdk {
  $cands = @()
  if ($env:JAVA_HOME) { $cands += $env:JAVA_HOME }
  $cands += "$env:ProgramFiles\Android\Android Studio\jbr"
  foreach ($pat in @("$env:ProgramFiles\Microsoft\jdk-*", "$env:ProgramFiles\Eclipse Adoptium\jdk-*",
                     "$env:ProgramFiles\Java\jdk-*", "$env:ProgramFiles\Zulu\zulu-*")) {
    $cands += @(Get-ChildItem $pat -Directory -ErrorAction SilentlyContinue | Sort-Object Name -Descending | ForEach-Object { $_.FullName })
  }
  # AGP 9 can JDK 17+, Gradle 9.6 chay duoc toi JDK 25
  foreach ($d in $cands) { if ($d -and (Get-JavaMajor $d) -eq 21) { return $d } }
  foreach ($d in $cands) { if ($d) { $m = Get-JavaMajor $d; if ($m -ge 17 -and $m -le 25) { return $d } } }
  $null
}

function Initialize-Jdk {
  Step 'Kiem tra JDK 21'
  $jdk = Find-Jdk
  if (-not $jdk) {
    Install-WithWinget 'Microsoft.OpenJDK.21'
    $jdk = Find-Jdk
  }
  if (-not $jdk) { throw 'Khong tim thay JDK 21. Cai tai https://learn.microsoft.com/java/openjdk/download roi chay lai.' }
  $env:JAVA_HOME = $jdk
  $env:Path = "$jdk\bin;$env:Path"
  Info "JAVA_HOME = $jdk (Java $(Get-JavaMajor $jdk))"
}

# ---------- Android SDK ----------
function Initialize-AndroidSdk {
  Step 'Kiem tra Android SDK'
  $sdk = @($env:ANDROID_HOME, $env:ANDROID_SDK_ROOT, "$env:LOCALAPPDATA\Android\Sdk") | Where-Object { $_ } | Select-Object -First 1
  $ready = (Test-Path "$sdk\platforms\$SdkPlatform") -and (Test-Path "$sdk\platform-tools\adb.exe") -and (Test-Path "$sdk\build-tools\$SdkBuildTools")
  if (-not $ready -and -not (Test-AsciiPath $sdk)) {
    Warn "Duong dan SDK co ky tu dac biet ($sdk), dung C:\Android\Sdk"
    $sdk = 'C:\Android\Sdk'
    $ready = (Test-Path "$sdk\platforms\$SdkPlatform") -and (Test-Path "$sdk\platform-tools\adb.exe") -and (Test-Path "$sdk\build-tools\$SdkBuildTools")
  }
  if (-not $ready) {
    New-Item -ItemType Directory -Force $sdk | Out-Null
    $sm = Get-ChildItem "$sdk\cmdline-tools\*\bin\sdkmanager.bat" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($sm) { $sm = $sm.FullName } else { $sm = Install-CmdlineTools $sdk }
    Info "Dang tai platform-tools, platforms;$SdkPlatform, build-tools;$SdkBuildTools (vai tram MB)..."
    $androidCli = Join-Path (Split-Path -Parent $sm) 'android.exe'
    if (Test-Path -LiteralPath $androidCli) {
      Exec $androidCli @("--sdk=$sdk", '--no-metrics', 'sdk', 'install', 'platform-tools', "platforms/$SdkPlatform", "build-tools/$SdkBuildTools")
    } else {
      Info 'Chap nhan giay phep Android SDK...'
      $old = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
      (@('y') * 60) | & $sm "--sdk_root=$sdk" --licenses | Out-Null
      $ErrorActionPreference = $old
      Exec $sm @("--sdk_root=$sdk", 'platform-tools', "platforms;$SdkPlatform", "build-tools;$SdkBuildTools")
    }
  }
  $env:ANDROID_HOME = $sdk
  $env:ANDROID_SDK_ROOT = $sdk
  if (-not $Portable -and [Environment]::GetEnvironmentVariable('ANDROID_HOME', 'User') -ne $sdk) {
    [Environment]::SetEnvironmentVariable('ANDROID_HOME', $sdk, 'User')
  }
  Info "ANDROID_HOME = $sdk"
  $sdk
}

function Install-CmdlineTools([string]$Sdk) {
  $ver = $CmdlineToolsFallback
  try {
    $xml = (Invoke-WebRequest 'https://dl.google.com/android/repository/repository2-3.xml' -UseBasicParsing).Content
    $m = [regex]::Match($xml, '<remotePackage path="cmdline-tools;latest">.*?commandlinetools-win-(\d+)_latest\.zip', 'Singleline')
    if ($m.Success) { $ver = $m.Groups[1].Value }
  } catch { Warn 'Khong doc duoc danh sach phien ban, dung ban mac dinh.' }
  $url = "https://dl.google.com/android/repository/commandlinetools-win-${ver}_latest.zip"
  $tmp = Join-Path $env:TEMP "snugnook-cmdline-$ver"
  Remove-BuildPath $tmp $env:TEMP
  New-Item -ItemType Directory $tmp | Out-Null
  Info "Dang tai Android command-line tools ($url)..."
  Invoke-WebRequest $url -OutFile "$tmp\tools.zip" -UseBasicParsing
  Expand-Archive "$tmp\tools.zip" -DestinationPath $tmp -Force
  $dest = "$Sdk\cmdline-tools\latest"
  Remove-BuildPath $dest $Sdk
  New-Item -ItemType Directory -Force "$Sdk\cmdline-tools" | Out-Null
  $toolsSource = [IO.Path]::GetFullPath("$tmp\cmdline-tools")
  if (-not $toolsSource.StartsWith([IO.Path]::GetFullPath($tmp) + '\', [StringComparison]::OrdinalIgnoreCase)) { throw 'Unsafe tools source' }
  Move-Item -LiteralPath $toolsSource -Destination $dest
  Remove-BuildPath $tmp $env:TEMP
  "$dest\bin\sdkmanager.bat"
}

# ---------- Chep project + game ----------
function Copy-AndroidProject {
  Step 'Chep project Android sang thu muc build'
  $dst = Join-Path $OutDir 'android'
  Copy-Tree $AndroidDir $dst @('build', '.gradle', '.kotlin', '.idea') @('local.properties', '*.iml')
}

function Copy-Web {
  Step 'Chep game vao www/'
  $www = Join-Path $OutDir 'www'
  Remove-BuildPath $www $OutDir
  Copy-Tree $GameDir $www @('.git', '.github', 'apk', 'node_modules', 'tests', '.claude', '.vscode') @('.gitignore', '*.bat', '*.md')
  if (-not (Test-Path (Join-Path $www 'index.html'))) { throw "Khong thay index.html trong $www" }
  $www
}

function Edit-AndroidProject([string]$Sdk) {
  Step 'Cau hinh project Android'
  $proj = Join-Path $OutDir 'android'
  Write-Utf8 (Join-Path $proj 'local.properties') ("sdk.dir=" + ($Sdk -replace '\\', '/') + "`n")

  # phien ban: nho lai lan build truoc neu khong truyen
  $verFile = Join-Path $OutDir 'version.properties'
  $curCode = 1; $curName = '1.0'
  if (Test-Path $verFile) {
    foreach ($line in (Get-Content $verFile)) {
      if ($line -match '^versionCode=(\d+)') { $curCode = [int]$Matches[1] }
      if ($line -match '^versionName=(.+)$') { $curName = $Matches[1].Trim() }
    }
  }
  if ($VersionCode -gt 0) { $curCode = $VersionCode }
  if ($VersionName) { $curName = $VersionName }
  Write-Utf8 $verFile "versionCode=$curCode`nversionName=$curName`n"
  Info "versionCode = $curCode, versionName = $curName"
  @{ code = $curCode; name = $curName }
}

function New-Keystore {
  Step 'Tao khoa ky ban release (chi lam 1 lan)'
  Warn 'Mat khau toi thieu 6 ky tu. SAO LUU file snugnook.jks va mat khau: mat la khong cap nhat duoc APK tren Google Play!'
  while ($true) {
    $a = Read-Host 'Nhap mat khau khoa' -AsSecureString
    $b = Read-Host 'Nhap lai mat khau' -AsSecureString
    $pa = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($a))
    $pb = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($b))
    if ($pa -ne $pb) { Warn 'Hai mat khau khong khop.'; continue }
    if ($pa.Length -lt 6) { Warn 'Mat khau qua ngan.'; continue }
    break
  }
  $jks = Join-Path $OutDir 'snugnook.jks'
  Exec "$env:JAVA_HOME\bin\keytool.exe" @('-genkeypair', '-keystore', $jks, '-alias', 'snugnook', '-keyalg', 'RSA',
    '-keysize', '2048', '-validity', '10000', '-storepass', $pa, '-keypass', $pa, '-dname', 'CN=Snug Nook')
  $esc = $pa.Replace('\', '\\')
  Write-Utf8 (Join-Path $OutDir 'keystore.properties') "storeFile=snugnook.jks`nstorePassword=$esc`nkeyAlias=snugnook`nkeyPassword=$esc`n"
  Info "Da tao $jks"
  # luu ban sao vao repo (apk\signing, da duoc .gitignore) de may nay build lai lan sau
  $sign = Join-Path $ScriptDir 'signing'
  New-Item -ItemType Directory -Force $sign | Out-Null
  Copy-Item $jks (Join-Path $sign 'snugnook.jks') -Force
  Copy-Item (Join-Path $OutDir 'keystore.properties') (Join-Path $sign 'keystore.properties') -Force
}

function Install-Apk([string]$Sdk, [string]$Apk) {
  Step 'Cai APK len dien thoai'
  $adb = "$Sdk\platform-tools\adb.exe"
  $devices = @(& $adb devices | Where-Object { $_ -match "`tdevice$" })
  if (-not $devices.Count) {
    Warn 'Khong thay dien thoai. Bat Tuy chon nha phat trien > Go loi USB, cam cap, chon "Cho phep" tren dien thoai roi chay lai.'
    return
  }
  Exec $adb @('install', '-r', $Apk)
  Info 'Da cai xong.'
}

# ---------- Main ----------
try {
  if (-not $GameDir) { $GameDir = Split-Path -Parent $ScriptDir }
  $GameDir = [IO.Path]::GetFullPath($GameDir)
  if (-not (Test-Path (Join-Path $GameDir 'js\game.js'))) { throw "GameDir khong phai thu muc game Snug Nook: $GameDir" }
  if (-not $AndroidDir) { $AndroidDir = Join-Path $ScriptDir 'android' }
  $AndroidDir = [IO.Path]::GetFullPath($AndroidDir)
  if (-not (Test-Path (Join-Path $AndroidDir 'app\build.gradle.kts'))) { throw "Khong thay project Android: $AndroidDir" }
  if (-not $OutDir) {
    $OutDir = Join-Path $env:LOCALAPPDATA 'snugnook-apk'
    if (-not (Test-AsciiPath $OutDir)) { $OutDir = 'C:\snugnook-apk' }
  }
  if (-not $env:GRADLE_USER_HOME -and -not (Test-AsciiPath "$env:USERPROFILE\.gradle")) { $env:GRADLE_USER_HOME = 'C:\snugnook-gradle' }
  $OutDir = [IO.Path]::GetFullPath($OutDir)
  Write-Host "Game:        $GameDir"
  Write-Host "Android:     $AndroidDir"
  Write-Host "Project APK: $OutDir"

  Initialize-Jdk
  $sdk = Initialize-AndroidSdk

  if ($Clean -and (Test-Path $OutDir)) {
    Step 'Xoa project cu (giu khoa ky)'
    foreach ($d in @('android', 'www')) { Remove-BuildPath (Join-Path $OutDir $d) $OutDir }
  }
  New-Item -ItemType Directory -Force $OutDir | Out-Null
  # Khoa ky da tao tren may nay: chep tu apk\signing neu thu muc build chua co
  foreach ($k in @('snugnook.jks', 'keystore.properties')) {
    $src = Join-Path $ScriptDir "signing\$k"; $dst = Join-Path $OutDir $k
    if ((Test-Path $src) -and -not (Test-Path $dst)) { Copy-Item $src $dst; Info "Chep khoa ky: $k" }
  }

  Copy-AndroidProject
  $www = Copy-Web
  $ver = Edit-AndroidProject $sdk
  if ($Release -and -not (Test-Path (Join-Path $OutDir 'keystore.properties'))) { New-Keystore }

  $task = if ($Aab) { 'bundleRelease' } elseif ($Release) { 'assembleRelease' } else { 'assembleDebug' }
  $kind = if ($Release) { 'release' } else { 'debug' }
  $what = if ($Aab) { 'AAB' } else { 'APK' }
  Step "Build $what $kind (lan dau Gradle tai them vai tram MB, vui long doi)"
  $gradleArgs = @('--console=plain', "-PsnugWebDir=$www", "-PversionCode=$($ver.code)", "-PversionName=$($ver.name)", $task)
  Push-Location (Join-Path $OutDir 'android')
  try { Exec '.\gradlew.bat' $gradleArgs } finally { Pop-Location }

  if ($Aab) { $apk = Join-Path $OutDir 'android\app\build\outputs\bundle\release\app-release.aab'; $ext = 'aab' }
  else { $apk = Join-Path $OutDir "android\app\build\outputs\apk\$kind\app-$kind.apk"; $ext = 'apk' }
  if (-not (Test-Path $apk)) { throw "Khong thay file $what - $apk" }
  $apkOutputDir = if ($ApkDir) { [IO.Path]::GetFullPath($ApkDir) } else { Join-Path $ScriptDir 'out' }
  if (-not (Test-Path -LiteralPath $apkOutputDir)) { New-Item -ItemType Directory -Path $apkOutputDir | Out-Null }
  $dest = Join-Path $apkOutputDir "$AppName-$kind.$ext"
  Copy-Item -LiteralPath $apk -Destination $dest -Force
  if ($Install) { Install-Apk $sdk $dest }

  Write-Host ''
  Write-Host "XONG! $what - $dest" -ForegroundColor Green
  if ($Release) { Warn "Nho sao luu $OutDir\snugnook.jks va keystore.properties (ban sao: apk\signing)." }
  if (-not $NoReveal) { Start-Process explorer.exe "/select,`"$dest`"" }
  exit 0
} catch {
  Write-Host ''
  Write-Host "LOI: $($_.Exception.Message)" -ForegroundColor Red
  exit 1
}
