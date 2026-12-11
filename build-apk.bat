@echo off
setlocal EnableExtensions
cd /d "%~dp0"

REM Build game Snug Nook (Tim do vat) thanh APK/AAB Android
REM Che do: debug, install, release, aab
REM Dung: build-apk.bat aab -VersionCode 4 -VersionName 1.3   (co san version thi khong hoi lai)

set "MODE=%~1"
if defined MODE goto :havemode

echo.
echo ==========================================
echo          SNUG NOOK - BUILD APK
echo ==========================================
echo 1. APK debug (choi thu)
echo 2. APK debug + cai qua USB
echo 3. APK release (da ky)
echo 4. AAB release (tai len Google Play)
echo.
choice /c 1234 /n /m "Chon [1-4]: "
set "CH=%errorlevel%"
if "%CH%"=="4" set "MODE=aab"
if "%CH%"=="3" set "MODE=release"
if "%CH%"=="2" set "MODE=install"
if "%CH%"=="1" set "MODE=debug"

:havemode
set "FLAGS="
if /i "%MODE%"=="install" set "FLAGS=-Install"
if /i "%MODE%"=="release" set "FLAGS=-Release"
if /i "%MODE%"=="aab" set "FLAGS=-Aab"
if /i not "%MODE%"=="aab" goto :build

REM AAB: neu da truyen -VersionCode tren dong lenh thi bo qua buoc nhap
echo %* | findstr /i /c:"-VersionCode" >nul
if not errorlevel 1 goto :build

set "CURVER=%LOCALAPPDATA%\snugnook-apk\version.properties"
set "CURCODE="
set "CURNAME="
if exist "%CURVER%" (
    for /f "tokens=2 delims==" %%a in ('findstr /b /c:"versionCode=" "%CURVER%"') do set "CURCODE=%%a"
    for /f "tokens=2 delims==" %%a in ('findstr /b /c:"versionName=" "%CURVER%"') do set "CURNAME=%%a"
)

echo.
echo ==========================================
echo        NHAP PHIEN BAN GOOGLE PLAY
echo ==========================================
if defined CURCODE echo Ban build gan nhat: versionCode %CURCODE%, versionName %CURNAME%  (phai nhap so LON HON)

:inputcode
set "VERSION_CODE="
set /p "VERSION_CODE=Nhap versionCode moi (VD: 2): "
if not defined VERSION_CODE goto :inputcode
echo %VERSION_CODE%| findstr /r "^[1-9][0-9]*$" >nul
if errorlevel 1 (
    echo versionCode phai la so nguyen duong.
    goto :inputcode
)

:inputname
set "VERSION_NAME="
set /p "VERSION_NAME=Nhap versionName (VD: 1.1): "
if not defined VERSION_NAME goto :inputname

echo.
echo versionCode = %VERSION_CODE%
echo versionName = %VERSION_NAME%
set "FLAGS=-Aab -VersionCode %VERSION_CODE% -VersionName %VERSION_NAME%"

:build
echo.
echo ==^> Bat dau build: %MODE%
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0apk\build-apk.ps1" %FLAGS% %2 %3 %4 %5 %6 %7 %8 %9

set "RC=%errorlevel%"

echo.
if not "%RC%"=="0" (
    echo BUILD THAT BAI - Kiem tra loi phia tren.
) else (
    echo BUILD HOAN TAT!
)

pause
exit /b %RC%
