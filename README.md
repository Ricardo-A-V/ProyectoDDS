---
# DDSProject - Sistema de Instrumentación Virtual ROS 2

Sistema de control y monitorización de cabina de helicóptero distribuido, basado en **ROS 2 Humble** y **Fast DDS**. El proyecto incluye un servidor de estado (C++), un cliente de terminal (C++) y una interfaz web moderna (HTML/JS) conectada mediante WebSockets.
---

## Ejecución del Programa

### Requisitos Previos

1. Tener **Docker** instalado.
2. Tener el archivo `index.html` (Interfaz Web) en tu escritorio o carpeta de proyecto.

---

### Imagen local

Para exportar la imagen de Docker sin utilizar la nube, sigue estas instrucciones:

**Desarrollador:**
Ejecuta este comando y envíale al otro usuario el .tar generado.
```powershell
docker save -o proyecto_dds_v11.tar ricardoav/proyecto_dds:v11
```

**Otro usuario:**
Ejecuta estos comandos en la carpeta en la que hayas guardado el archivo.
```powershell
docker load -i proyecto_dds_v11.tar
docker run -it --rm -p 9090:9090 ricardoav/proyecto_dds:v11
```
---

### Opción A: Desarrollador (Código en vivo)

Utiliza esta opción si tienes el código en tu ordenador (en la carpeta `C:\dev\mi_workspace_ros`) y quieres modificarlo y compilarlo sin crear imágenes nuevas.

**1. Acceder a Docker:**
Ejecuta este comando exacto en PowerShell:

```powershell
docker run -it --rm -p 9090:9090 -v C:\dev\mi_workspace_ros:/root/ros_ws osrf/ros:humble-desktop

```

```powershell
docker run -it --rm -p 9090:9090 -v C:\Users\MSI\Desktop\Archivos\Uni\Cuarto\Indra\mi_workspace_ros:/root/ros_ws osrf/ros:humble-desktop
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

**4. Ejecutar:**
Una vez compilado, sigue los pasos de la sección **"Pasos de Arranque Manual"** (cargar entorno, lanzar rosbridge y lanzar servidor).

---

### Opción B: Usuario Final (Ejecución Automática)

**Utiliza esta opción si solo quieres probar la aplicación sin configurar nada.**
Esta versión (`v10`) descarga todo lo necesario y arranca el servidor.

1. Abre tu terminal (PowerShell o CMD).
2. Ejecuta el siguiente comando:

```powershell
docker run -it --rm -p 9090:9090 ricardoav/proyecto_dds:v10

```

3. Espera unos segundos hasta que veas una tabla negra en la terminal indicando que el sistema está listo.
4. Abre el archivo `index.html` en tu navegador. **¡Listo!**

---

## Conexión en Red Local (Mismo WiFi / LAN)

Utiliza este método si quieres controlar el sistema desde **otro ordenador, móvil o tablet** que esté conectado a la **misma red WiFi** o router que el ordenador principal. Es la conexión más rápida y no requiere programas externos.

### ROL 1: El Anfitrión

1. **Averigua tu IP Local:**
   - Abre PowerShell y escribe `ipconfig`.
   - Busca la línea que dice **Dirección IPv4** (suele empezar por `192.168.X.X` o `10.0.X.X`). Anota ese número.
2. **Arranca Docker:** Utiliza la **Opción B** (o la A) asegurándote de que el puerto está expuesto (`-p 9090:9090`).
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

1. **Arranca Docker:** Utiliza la **Opción B** anterior (asegurando el `-p 9090:9090`).
2. **Arranca Ngrok:** Abre una segunda terminal donde tengas `ngrok.exe` y ejecuta:

```powershell
.\ngrok tcp 9090

```

3. **Comparte la dirección:** Copia la dirección de reenvío que te da Ngrok (ej: `0.tcp.eu.ngrok.io:15899`) y envíasela al otro usuario.

### ROL 2: El Invitado

Solo necesita el navegador, no necesita instalar nada.

1. **Recibir archivo:** Debe tener el archivo `index.html` en su ordenador.
2. **Conectar:**

- Abre el `index.html`.
- Haz clic en "Cambiar IP" en la esquina superior izquierda y pega la que dirección enviada por el anfitrión.
- **IMPORTANTE:** Cambiar el inicio `tcp://` por `ws://`.
- _Ejemplo correcto:_ `ws://0.tcp.eu.ngrok.io:15899`

---

## Pasos de Arranque Manual (Solo Opción A)

Si usas la Opción A (Desarrollador), sigue estrictamente este orden dentro del Docker:

**1. Limpieza preventiva:**

```bash
pkill -f rosbridge; pkill -f dashboard_server

```

**2. Cargar entorno (CRUCIAL):**

```bash
source /root/ros_ws/install/local_setup.bash

```

**3. Iniciar el Puente Web (Rosbridge):**

```bash
ros2 launch rosbridge_server rosbridge_websocket_launch.xml &

```

_(Pulsa ENTER si la terminal no te devuelve el control inmediatamente)_

**4. Iniciar el Servidor Principal:**

```bash
ros2 run proyecto_dds dashboard_server

```

---

## Interfaz Web

Una vez que el sistema esté corriendo:

1. Localiza el archivo `index.html` en tu ordenador.
2. Haz doble clic para abrirlo en tu navegador (Chrome/Edge/Firefox).
3. Verás el indicador: **"🟢 Conectado al Websocket"**.

Cualquier cambio que hagas en la web se reflejará en la terminal, y cualquier comando enviado por terminal actualizará la web automáticamente.

---

### Cómo abrir una Terminal Cliente (Simultánea)

Si ya tienes el servidor corriendo en una terminal y quieres enviar comandos manuales (como encender luces o mover diales) desde otra terminal distinta en tu mismo PC:

1. **Abre una nueva ventana** de PowerShell o CMD (sin cerrar la del servidor).
2. **Busca el ID de tu contenedor:**

```powershell
docker ps

```

_(Copia los primeros caracteres del CONTAINER ID, ej: `a1b2c3d4`)._

3. **Entra en el contenedor:**

```powershell
docker exec -it <ID> bash

```

4. **Carga el entorno (¡Importante!):**

```bash
source /opt/ros/humble/setup.bash && source /root/ros_ws/install/local_setup.bash

```

5. **Ejecuta el cliente:**

```bash
# Ejemplo: Encender la luz
ros2 run proyecto_dds control_client luz toggle_button 1

# Ejemplo: Mover el volumen al 50%
ros2 run proyecto_dds control_client volumen dial 50

```

---

## API para Integraciones (WebSockets)

Si deseas conectar otra aplicación externa a este sistema, utiliza los siguientes parámetros de conexión.

**Endpoint Local:** `ws://localhost:9090`

### 1. Enviar Comandos (Control -> Robot)

Para cambiar el estado de un elemento, envía una petición de **Servicio ROS** con este formato JSON:

```json
{
  "op": "call_service",
  "service": "/control_ui",
  "type": "proyecto_dds/srv/ControlElement",
  "args": {
    "name": "luz",
    "type": "toggle_button",
    "int_value": 1,
    "text_value": ""
  }
}
```

**Parámetros:**

- `name`: Identificador del elemento (ej: "luz", "volumen", "aire").
- `type`: Tipo de elemento ("push_button", "toggle_button", "selector", "dial", "slider", "display").
- `int_value`: Valor numérico (1/0 para booleanos, 0-100 para rangos, índice para selectores).
- `text_value`: Solo necesario para elementos tipo "display".

### 2. Recibir Actualizaciones (Robot -> Control)

Para que tu interfaz reaccione a cambios externos, debes suscribirte al tópico `/gui_updates`.

**Suscripción:**

```json
{
  "op": "subscribe",
  "topic": "/gui_updates",
  "type": "proyecto_dds/msg/ElementState"
}
```

**Mensaje que recibirás (Ejemplo):**

```json
{
  "topic": "/gui_updates",
  "msg": {
    "name": "volumen",
    "type": "dial",
    "int_value": 75,
    "text_value": ""
  }
}
```
