@echo off
setlocal EnableExtensions
title Preparar este computador para administrar ClaroGo!
color 0F
echo.
echo  ===============================================
echo   Preparar este computador para administrar ClaroGo!
echo   Guia completa: TRASPASO-SARAI.md en el repositorio
echo  ===============================================
echo.
echo  No borra nada. Si ya lo usaste antes, solo pone todo al dia.
echo.

rem Carpetas reales de Documentos y Escritorio, aunque esten en OneDrive
for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "[Environment]::GetFolderPath('MyDocuments')"`) do set "DOCS=%%D"
for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "[Environment]::GetFolderPath('Desktop')"`) do set "ESCR=%%D"
if not defined DOCS set "DOCS=%USERPROFILE%\Documents"
if not defined ESCR set "ESCR=%USERPROFILE%\Desktop"
set "BASE=%DOCS%\CLARO"
set "CG=%BASE%\ClaroGo"
set "REPO=%CG%\repo"
set "URL=https://github.com/cotizadora/clarogo.git"

rem 1. Git
call :buscargit
if defined GIT goto :hay_git
echo  [1/6] Instalando Git, sin permisos de administrador...
winget install --id Git.Git -e --source winget --scope user --accept-package-agreements --accept-source-agreements --silent
call :buscargit
if defined GIT goto :hay_git
echo.
echo  No se pudo instalar Git. Instalalo desde https://git-scm.com/download/win y vuelve a abrir este archivo.
start "" "https://git-scm.com/download/win"
pause
exit /b 1
:hay_git
echo  [1/6] Git listo.

rem 2. Repositorio
if not exist "%CG%" mkdir "%CG%"
if exist "%REPO%\.git" goto :actualizar
echo  [2/6] Descargando el repositorio de ClaroGo!...
"%GIT%" clone "%URL%" "%REPO%"
if errorlevel 1 goto :error_repo
goto :repo_ok
:actualizar
echo  [2/6] Poniendo al dia el repositorio...
"%GIT%" -C "%REPO%" pull --ff-only
:repo_ok
set "REPOG=%REPO:\=/%"
"%GIT%" config --global --get-all safe.directory | findstr /x /c:"%REPOG%" >nul || "%GIT%" config --global --add safe.directory "%REPOG%"

rem Nombre para los cambios que se publiquen desde este PC
"%GIT%" -C "%REPO%" config user.name >nul 2>&1
if not errorlevel 1 goto :nombre_ok
echo.
set "NOMBRE="
set /p "NOMBRE=  Tu nombre para los cambios [Sarai]: "
if not defined NOMBRE set "NOMBRE=Sarai"
set "CORREO="
set /p "CORREO=  El correo de tu cuenta de GitHub [Enter para omitir]: "
if not defined CORREO set "CORREO=sarai@users.noreply.github.com"
"%GIT%" -C "%REPO%" config user.name "%NOMBRE%"
"%GIT%" -C "%REPO%" config user.email "%CORREO%"
:nombre_ok

rem 3. Programas de stock y horario (deben estar al lado de la carpeta repo)
echo  [3/6] Preparando los programas de stock y horario...
copy /y "%REPO%\herramientas\actualizar-stock.ps1" "%CG%\" >nul
copy /y "%REPO%\herramientas\actualizar-horario.ps1" "%CG%\" >nul

rem 4. Accesos del escritorio
echo  [4/6] Creando los accesos del escritorio...
> "%ESCR%\Actualizar stock ClaroGo.bat" (
  echo @echo off
  echo title ClaroGo! Actualizar stock
  echo echo Actualizar stock de ClaroGo!
  echo powershell -NoProfile -ExecutionPolicy Bypass -File "%CG%\actualizar-stock.ps1"
)
> "%ESCR%\Actualizar horario ClaroGo.bat" (
  echo @echo off
  echo title ClaroGo! Actualizar horario
  echo echo Actualizar horario de ClaroGo!
  echo powershell -NoProfile -ExecutionPolicy Bypass -File "%CG%\actualizar-horario.ps1"
)

rem 5. Instrucciones para Claude Code (no reemplaza un CLAUDE.md que ya exista)
echo  [5/6] Dejando las instrucciones para Claude Code...
if exist "%BASE%\CLAUDE.md" (
  copy /y "%REPO%\herramientas\CLAUDE-sarai.md" "%BASE%\CLAUDE-sarai.md" >nul
  echo         Ya habia un CLAUDE.md: deje las instrucciones nuevas en CLAUDE-sarai.md
) else (
  copy /y "%REPO%\herramientas\CLAUDE-sarai.md" "%BASE%\CLAUDE.md" >nul
)

rem 6. Sesion de GitHub (con tu propia cuenta, por codigo)
echo.
echo  [6/6] Inicio de sesion en GitHub con TU cuenta.
echo         Si ya lo hiciste en este PC, puedes cerrar Edge y esperar.
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%REPO%\herramientas\login-github.ps1"

rem Claude de escritorio
if not exist "%LOCALAPPDATA%\AnthropicClaude" start "" "https://claude.ai/download"

echo.
echo  ===============================================
echo   Listo.
echo   Carpeta para abrir en Claude Code:  %BASE%
echo   Accesos en el escritorio: Actualizar stock y Actualizar horario
echo  ===============================================
start "" "https://github.com/cotizadora/clarogo/blob/main/TRASPASO-SARAI.md"
echo.
pause
exit /b 0

:error_repo
echo.
echo  No se pudo descargar el repositorio. Revisa tu conexion a internet y vuelve a intentarlo.
pause
exit /b 1

:buscargit
set "GIT="
if exist "%LOCALAPPDATA%\Programs\Git\cmd\git.exe" set "GIT=%LOCALAPPDATA%\Programs\Git\cmd\git.exe"
if not defined GIT if exist "%ProgramFiles%\Git\cmd\git.exe" set "GIT=%ProgramFiles%\Git\cmd\git.exe"
if not defined GIT for /f "delims=" %%G in ('where git 2^>nul') do if not defined GIT set "GIT=%%G"
exit /b 0
