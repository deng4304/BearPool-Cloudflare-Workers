@echo off
setlocal
cd /d "%~dp0"
title Bear Pool - Cloudflare Workers
where.exe node.exe >nul 2>&1 || goto neednode
where.exe npm.cmd >nul 2>&1 || goto neednode
echo This publishes your game to Cloudflare Workers.
echo Check the project name in wrangler.jsonc before deploying.
echo Use a new name if a different project already uses this name.
pause
call npm.cmd ci --no-audit --no-fund
if errorlevel 1 goto fail
call npm.cmd run check
if errorlevel 1 goto fail
call node_modules\.bin\wrangler.cmd login
if errorlevel 1 goto fail
call npm.cmd run deploy
if errorlevel 1 goto fail
echo Done. Open the workers.dev URL printed above.
pause
exit /b 0
:neednode
echo Please install Node.js 24 LTS with npm.
:fail
echo Deployment did not complete.
pause
exit /b 1
