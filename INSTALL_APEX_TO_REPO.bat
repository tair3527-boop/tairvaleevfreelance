@echo off
setlocal
chcp 65001 >nul
set "SOURCE=%~dp0"
set "TARGET=C:\Documents\GitHub\tairvaleevfreelance"
set "BACKUP=%USERPROFILE%\Desktop\APEX_BACKUP_2026-12-29"

if not exist "%TARGET%" (
  echo Не найдена папка проекта:
  echo %TARGET%
  echo Измени путь TARGET в этом файле на папку своего репозитория.
  pause
  exit /b 1
)

if not exist "%TARGET%\.git" (
  echo В указанной папке не найден каталог .git:
  echo %TARGET%
  echo Проверь путь к локальному репозиторию.
  pause
  exit /b 1
)

echo APEX будет скопирован в:
echo %TARGET%
echo.
echo Резервная копия текущих файлов будет сохранена на рабочем столе:
echo %BACKUP%
echo.
echo Продолжить?
choice /c YN /m "Y — продолжить, N — отмена"
if errorlevel 2 exit /b 0

if not exist "%BACKUP%" mkdir "%BACKUP%"
robocopy "%TARGET%" "%BACKUP%" /E /XD ".git" ".wrangler" "node_modules" /XF ".env" ".env.*" ".dev.vars" ".dev.vars.*" "*.pem" "*.p12" >nul
if errorlevel 8 (
  echo Не удалось создать резервную копию. Копирование отменено.
  pause
  exit /b 1
)

robocopy "%SOURCE%" "%TARGET%" /MIR /XD ".git" ".wrangler" "node_modules" /XF "INSTALL_APEX_TO_REPO.bat" ".env" ".env.*" ".dev.vars" ".dev.vars.*" "*.pem" "*.p12" >nul
if errorlevel 8 (
  echo Ошибка при копировании файлов APEX.
  pause
  exit /b 1
)

echo.
echo Готово. Файлы APEX скопированы в локальный репозиторий.
echo Старую версию сохранил в резервной копии на рабочем столе.
echo Для проверки запусти START_LOCAL.bat из папки проекта.
echo Затем открой GitHub Desktop: Commit to main и Push origin.
pause
