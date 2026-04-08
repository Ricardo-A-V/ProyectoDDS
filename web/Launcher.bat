@echo off
title Lanzador del Panel ROS 2
echo Iniciando el entorno de control ROS 2...

:: 0. Liberar el puerto 9090 si esta en uso por Docker
echo Verificando si el puerto 9090 esta ocupado por algun contenedor...
for /f %%i in ('docker ps -q --filter "publish=9090"') do (
	echo Cerrando contenedor %%i para liberar el puerto 9090...
	docker rm -f %%i > NUL 2>&1
)

:: 1. Programar apertura de la interfaz web en paralelo
echo La interfaz grafica se abrira automaticamente en 5 segundos...
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 5; Start-Process '%~dp0index.html'"

:: 2. Arrancar el contenedor de Docker en primer plano (mantener este comando)
:: docker run -d --rm --name panel_ros2 -p 9090:9090 ricardoav/proyecto_dds:latest
docker run -it --rm -p 9090:9090 ricardoav/proyecto_dds:latest

:: 3. Mantener la terminal abierta al finalizar Docker

echo.
echo Sistema ejecutandose. Puedes cerrar esta ventana.
echo Esta terminal permanecera abierta hasta que la cierres manualmente.

:mantener_abierta
timeout /t 3600 /nobreak > NUL
goto mantener_abierta