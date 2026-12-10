@echo off
title ClaroGo! Actualizar oferta
echo Actualizar oferta comercial de ClaroGo!
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0actualizar-oferta.ps1"
