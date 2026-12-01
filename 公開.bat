@echo off
rem ---------------------------------------------------------------
rem  このファイルは Shift-JIS(cp932) で保存されています。
rem  空き家の管理人サイト（Imura451/akiya）を GitHub に送ります。
rem ---------------------------------------------------------------
setlocal
cd /d "%~dp0"

where git >nul 2>&1
if %errorlevel%==0 goto GIT_OK
echo.
echo [エラー] Git が見つかりません。
pause
exit /b 1
:GIT_OK

echo ============================================================
echo  空き家の管理人サイトを GitHub に送ります
echo ------------------------------------------------------------
echo  アカウントを選ぶ画面が出たら「Imura451」を選んでください。
echo  （minobordo49-ship-it ではありません）
echo ============================================================
echo.

git add -A
git diff --cached --quiet
if %errorlevel%==0 goto PUSH
git commit -m "update" >nul 2>&1

:PUSH
git push origin main
if not %errorlevel%==0 goto PUSH_NG

echo.
echo ============================================================
echo  送信しました。
echo ------------------------------------------------------------
echo  2?3分後に、次のページに反映されます。
echo.
echo  https://imura451.github.io/akiya/ja/properties.html
echo ============================================================
echo.
pause
exit /b 0

:PUSH_NG
echo.
echo [エラー] GitHub に送れませんでした。
echo         Imura451 でログインしているか確認してください。
echo         もう一度このファイルを実行すれば、やり直せます。
pause
exit /b 1