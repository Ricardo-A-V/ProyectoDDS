---

# DDSProject - Sistema de Instrumentación Virtual ROS 2

Sistema de control y monitorización de cabina de helicóptero distribuido, basado en **ROS 2 Humble** y **Fast DDS**. El proyecto incluye un servidor de estado (C++), un cliente de terminal (C++) y una interfaz web moderna (HTML/JS) conectada mediante WebSockets.

---

## Ejecución del Programa

### Requisitos Previos

1. Tener **Docker** instalado.
2. Tener el archivo `index.html` (Interfaz Web) en tu escritorio o carpeta de proyecto.

---

### Opción A: Desarrollador (Código en vivo)

Utiliza esta opción si tienes el código en tu ordenador (en la carpeta `C:\dev\mi_workspace_ros`) y quieres modificarlo y compilarlo sin crear imágenes nuevas.

**1. Acceder a Docker:**
Ejecuta este comando exacto en PowerShell:

```powershell
docker run -it --rm -p 9090:9090 -v C:\dev\mi_workspace_ros:/root/ros_ws osrf/ros:humble-desktop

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

## Pasos de Arranque (Dentro del Docker)

Una vez dentro de la terminal del contenedor (sea opción A o B), sigue estrictamente este orden para iniciar los servicios:

**1. Limpieza preventiva (Opcional pero recomendado):**
Evita errores de "Address already in use" si has reiniciado el contenedor rápido.

```bash
pkill -f rosbridge; pkill -f dashboard_server

```

**2. Cargar entorno (CRUCIAL):**
Carga las definiciones de mensajes para que Python y C++ se entiendan.

```bash
source /root/ros_ws/install/local_setup.bash

```

**3. Iniciar el Puente Web (Rosbridge):**
Este comando conecta la web con ROS 2. Se ejecuta en segundo plano (`&`).

```bash
ros2 launch rosbridge_server rosbridge_websocket_launch.xml &

```

*(Pulsa ENTER si la terminal no te devuelve el control inmediatamente)*

**4. Iniciar el Servidor Principal:**

```bash
ros2 run proyecto_dds dashboard_server

```

---

## Interfaz Web

Una vez que el paso 4 anterior esté mostrando la tabla de estado en la terminal:

1. Localiza el archivo `index.html` en tu ordenador.
2. Haz doble clic para abrirlo en tu navegador (Chrome/Edge/Firefox).
3. Verás el indicador: **"🟢 Conectado al Websocket"**.

Cualquier cambio que hagas en la web se reflejará en la terminal, y cualquier comando enviado por terminal actualizará la web automáticamente.

---
Aquí tienes el bloque de texto exacto para añadir a tu `README.md`. Te recomiendo ponerlo justo después de la sección **"Pasos de Arranque Manual"** y antes de **"Interfaz Web"**.

---

### Cómo abrir una Terminal Cliente (Simultánea)

Si ya tienes el servidor corriendo en una terminal y quieres enviar comandos manuales (como encender luces o mover diales) desde otra terminal distinta, sigue estos pasos:

1. **Abre una nueva ventana** de PowerShell o CMD (sin cerrar la del servidor).
2. **Busca el ID de tu contenedor:**
```powershell
docker ps

```


*(Copia los primeros caracteres del CONTAINER ID, ej: `a1b2c3d4`).*
3. **Entra en el contenedor:**
Sustituye `<ID>` por el código que copiaste.
```powershell
docker exec -it <ID> bash

```


4. **Carga el entorno (¡Importante!):**
Al entrar en una terminal nueva, ROS 2 no está activado. Ejecuta esto para evitar el error `command not found`:
```bash
source /opt/ros/humble/setup.bash && source /root/ros_ws/install/local_setup.bash

```


5. **Ejecuta el cliente:**
```bash
# Sintaxis: ros2 run proyecto_dds control_client <nombre> <tipo> <valor>

# Ejemplo: Encender la luz
ros2 run proyecto_dds control_client luz toggle_button 1

# Ejemplo: Mover el volumen al 50%
ros2 run proyecto_dds control_client volumen dial 50

```
---

## API para Integraciones (WebSockets)

Si deseas conectar otra aplicación externa a este sistema, utiliza los siguientes parámetros de conexión.

**Endpoint:** `ws://localhost:9090`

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

* `name`: Identificador del elemento (ej: "luz", "volumen", "aire").
* `type`: Tipo de elemento ("push_button", "toggle_button", "selector", "dial", "slider", "display").
* `int_value`: Valor numérico (1/0 para booleanos, 0-100 para rangos, índice para selectores).
* `text_value`: Solo necesario para elementos tipo "display".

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
---

### Opción B: Usuario Final (Ejecución Automática)

**Utiliza esta opción si solo quieres probar la aplicación sin configurar nada.**
Esta versión (`v10_final`) descarga todo lo necesario y arranca el servidor automáticamente.

1. Abre tu terminal (PowerShell o CMD).
2. Ejecuta el siguiente comando:
```powershell
docker run -it --rm -p 9090:9090 ricardoav/proyecto_dds:v10

```

3. Espera unos segundos hasta que veas una tabla negra en la terminal indicando que el sistema está listo.
4. Abre el archivo `index.html` en tu navegador. **¡Listo!**

