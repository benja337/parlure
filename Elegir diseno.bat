@echo off
chcp 65001 >nul
cd /d "%~dp0"
start "Diseno" /min node diseno\servidor.js
ping -n 2 127.0.0.1 >nul
start "" http://localhost:8792/
