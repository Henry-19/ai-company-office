@echo off
title AI Company Virtual Office (D:\AICompany)
cd /d D:\AICompany
echo Starting AI Company Virtual Office at http://localhost:4173 ...
start "" http://localhost:4173
node app\server.mjs --port 4173
pause
