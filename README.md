---
# DDSProject - Sistema de Instrumentación Virtual ROS 2

Sistema de control y monitorización de cabina de helicóptero distribuido, basado en **ROS 2 Humble** y **Fast DDS**. El proyecto incluye un servidor de estado (C++), un cliente de terminal (C++) y una interfaz web moderna (HTML/JS) conectada mediante WebSockets.
---

## Ejecución del Programa

### Requisitos Previos

1. Tener **Docker** (Docker Desktop) instalado y ejecutándose.
2. Mantener la estructura de esta carpeta de proyecto.

---

### Opción A: Usuario Final (Ejecución Automática / Launcher)

**Utiliza esta opción si solo quieres probar la aplicación o si vas a hacer cambios únicamente en la interfaz web (Frontend).**

1. Asegúrate de tener **Docker Desktop** abierto en segundo plano.
2. Haz doble clic en el archivo `Launcher` (el script `.bat` o `.sh` incluido en la carpeta `web`). 
3. El Launcher se encargará automáticamente de ejecutar el contenedor de Docker y abrirá la interfaz web en tu navegador. 

> **Nota sobre modificaciones en el Frontend:** Si modificas el código de la web (HTML, CSS o JS), los cambios se aplicarán instantáneamente simplemente **guardando el archivo y refrescando tu navegador (F5)**. No necesitas reiniciar el Launcher ni Docker.

---

### Opción B: Desarrollador Backend (Código en vivo)

Utiliza esta opción si necesitas modificar el **código C++ de ROS 2** (el Backend). Al montar un volumen, puedes modificar y compilar el código en vivo sin necesidad de crear una imagen nueva de Docker tras cada cambio.

**1. Acceder a Docker:**
Ejecuta este comando en PowerShell, reemplazando `<RUTA_ABSOLUTA_A_TU_WORKSPACE>` con la ruta completa a la carpeta de tu proyecto (por ejemplo, `C:\ruta\a\mi_workspace_ros`):

```powershell
docker run -it --rm -p 9090:9090 -v <RUTA_ABSOLUTA_A_TU_WORKSPACE>:/root/ros_ws osrf/ros:humble-desktop
```

**2. Instalar dependencias (¡Obligatorio!):**
Como estás usando una imagen base limpia, debes instalar el puente web antes de nada. Ejecuta esto dentro del Docker:

```bash
apt-get update && apt-get install -y ros-humble-rosbridge-suite
```

**3. Compilar el proyecto:**

```bash
cd /root/ros_ws
colcon build --packages-select proyecto_dds
```

**4. Pasos de Arranque Manual:**
Una vez compilado, sigue estrictamente este orden dentro del Docker:

- **Limpieza preventiva:**
  ```bash
  pkill -f rosbridge; pkill -f dashboard_server
  ```
- **Cargar entorno (CRUCIAL):**
  ```bash
  source /root/ros_ws/install/local_setup.bash
  ```
- **Iniciar el Puente Web (Rosbridge):**
  ```bash
  ros2 launch rosbridge_server rosbridge_websocket_launch.xml &
  ```
  *(Pulsa ENTER si la terminal no te devuelve el control inmediatamente)*
- **Iniciar el Servidor Principal:**
  ```bash
  ros2 run proyecto_dds dashboard_server
  ```

> **Nota sobre modificaciones en el Backend:** Si cambias archivos C++ en tu editor, los cambios *no* serán inmediatos. Necesitas parar el servidor (`Ctrl+C`), volver al paso 3 para compilar (`colcon build...`) y repetir el paso 4 para relanzarlo.

---

## Cómo exportar/importar la Imagen Local (Offline)

Si necesitas compartir la imagen de Docker sin depender de descargas de internet (ej. para un entorno aislado), sigue estas instrucciones usando una versión genérica (ej. `v_latest`):

**Para exportar (Desarrollador):**
```powershell
docker save -o proyecto_dds_local.tar ricardoav/proyecto_dds:latest
```

**Para importar (Otro usuario):**
```powershell
docker load -i proyecto_dds_local.tar
docker run -it --rm -p 9090:9090 ricardoav/proyecto_dds:latest
```
*(Tras arrancar el contenedor manualmente, abre el archivo `web/index.html` en el navegador).*

---

## Conexión en Red Local (Mismo WiFi / LAN)

Utiliza este método si quieres controlar el sistema desde **otro ordenador, móvil o tablet** que esté conectado a la **misma red WiFi** o router que el ordenador principal. Es la conexión más rápida y no requiere programas externos.

### ROL 1: El Anfitrión

1. **Averigua tu IP Local:**
   - Abre PowerShell y escribe `ipconfig`.
   - Busca la línea que dice **Dirección IPv4** (suele empezar por `192.168.X.X` o `10.0.X.X`). Anota ese número.
2. **Arranca Docker:** Utiliza el **Launcher** (asegurándote de que el puerto 9090 está en uso).
3. **⚠️ IMPORTANTE - El Firewall:** Windows bloquea las conexiones entrantes por defecto. Debes abrir el puerto:
   - Busca en Windows: _Firewall de Windows Defender con seguridad avanzada_.
   - Ve a _Reglas de entrada_ -> _Nueva regla..._ -> _Puerto_.
   - Elige **TCP** y escribe el puerto **9090**.
   - Dale a _Permitir la conexión_, ponle un nombre (ej: "ROS2 Web") y finaliza.

### ROL 2: El Invitado

Solo necesita un navegador web y estar conectado al mismo WiFi.

1. **Recibir archivo:** Debe tener el archivo `index.html` (y la carpeta `web` con las imágenes) en su dispositivo.
2. **Conectar:**
   - Abre el `index.html` en el navegador. (Inicialmente dará error porque buscará su propio localhost).
   - Pulsa el botón superior izquierdo **"📡 Cambiar IP"**.
   - Escribe la IP del anfitrión seguida del puerto 9090 usando el protocolo `ws://`.
   - _Ejemplo exacto:_ `ws://192.168.1.35:9090`

Si el indicador cambia a **🟢 Conectado**, la conexión directa se ha establecido con éxito.

---

## Conexión Remota desde Internet (Ngrok)

Si quieres utilizar la aplicación con alguien que está en otra ubicación (diferente red WiFi) sin configurar routers, utiliza este método.

### ROL 1: El Anfitrión

Eres quien ejecuta el "cerebro" del sistema.

1. **Arranca Docker:** Utiliza el **Launcher**.
2. **Arranca Ngrok:** Abre una terminal donde tengas `ngrok.exe` y ejecuta:

```powershell
.\ngrok tcp 9090
```

3. **Comparte la dirección:** Copia la dirección de reenvío que te da Ngrok (ej: `0.tcp.eu.ngrok.io:15899`) y envíasela al otro usuario.

### ROL 2: El Invitado

Solo necesita el navegador, no necesita instalar nada.

1. **Recibir archivo:** Debe tener el archivo `index.html` (y sus assets) en su ordenador.
2. **Conectar:**
   - Abre el `index.html`.
   - Haz clic en "Cambiar IP" en la esquina superior izquierda y pega la dirección enviada por el anfitrión.
   - **IMPORTANTE:** Cambia el inicio `tcp://` por `ws://`.
   - _Ejemplo correcto:_ `ws://0.tcp.eu.ngrok.io:15899`

---

## Cómo usar la Terminal Cliente (Línea de comandos)

Si tienes el servidor corriendo y quieres enviar comandos manuales mediante la terminal para modificar la cabina virtual:

1. **Abre una nueva ventana** de PowerShell o CMD (sin cerrar la original ni el Launcher).
2. **Busca el ID de tu contenedor:**
```powershell
docker ps
```
*(Copia los primeros caracteres del CONTAINER ID, ej: `a1b2c3d4`).*

3. **Entra en el contenedor:**
```powershell
docker exec -it <ID> bash
```

4. **Carga el entorno (¡Importante!):**
```bash
source /opt/ros/humble/setup.bash && source /root/ros_ws/install/local_setup.bash
```

5. **Ejecuta el cliente de control con los parámetros de la UI:**
```bash
# Ejemplo: Presionar un botón On/Off (Toggle)
ros2 run proyecto_dds control_client btn_sas_c1 toggle_button 1

# Ejemplo: Ajustar un dial visual
ros2 run proyecto_dds control_client knob_dim dial 50

# Ejemplo: Actualizar la velocidad del indicador (Gauge)
ros2 run proyecto_dds control_client gauge_vsi gauge 1500
```

---

## API para Integraciones (WebSockets)

Si deseas conectar otra aplicación externa a este sistema, los parámetros de conexión vía rosbridge siguen el estándar:

**Endpoint Local:** `ws://localhost:9090`

### 1. Enviar Comandos (Control -> Robot)

Para cambiar el estado de un elemento, envía una petición de **Servicio ROS** con este formato JSON:

```json
{
  "op": "call_service",
  "service": "/control_ui",
  "type": "proyecto_dds/srv/ControlElement",
  "args": {
    "name": "btn_sas_c1",
    "type": "toggle_button",
    "int_value": 1,
    "text_value": ""
  }
}
```

### 2. Recibir Actualizaciones (Robot -> Control)

Para que tu interfaz externa reaccione a los cambios generados, suscríbete al tópico `/gui_updates`.

**Suscripción:**

```json
{
  "op": "subscribe",
  "topic": "/gui_updates",
  "type": "proyecto_dds/msg/ElementState"
}
```

**Mensaje recibido (Ejemplo):**

```json
{
  "topic": "/gui_updates",
  "msg": {
    "name": "knob_dim",
    "type": "dial",
    "int_value": 75,
    "text_value": ""
  }
}
```
