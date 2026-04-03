@echo off
title Lanzador del Panel ROS 2
echo Iniciando el entorno de control ROS 2...

:: 1. Arrancar el contenedor de Docker en segundo plano
docker run -d --rm --name panel_ros2 -p 9090:9090 ricardoav/proyecto_dds:latest

:: 2. Esperar 3 segundos para que el servidor DDS arranque
timeout /t 3 /nobreak > NUL

:: 3. Abrir la interfaz grafica (Ruta relativa segura)
echo Abriendo la interfaz grafica...
start "" "%~dp0index.html"

echo.
echo Sistema ejecutandose. Puedes cerrar esta ventana.