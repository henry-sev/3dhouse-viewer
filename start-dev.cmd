@echo off
cd /d "%~dp0"
npm.cmd --cache .npm-cache run dev -- --port 5173
