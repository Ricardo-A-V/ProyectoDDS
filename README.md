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

Utiliza esta opción si vas a modificar el código C++ y quieres compilar los cambios sin reconstruir la imagen.

1. **Acceder a Docker (Montando volúmenes):**
*Ejecuta esto desde la carpeta raíz de tu proyecto en Windows (PowerShell).*
```powershell
docker run -it --rm -p 9090:9090 -v ${PWD}/src:/root/ros_ws/src osrf/ros:humble-desktop

```


*(Nota: Si usas esta imagen base, tendrás que instalar `ros-humble-rosbridge-suite` manualmente dentro con `apt-get` antes de empezar).*
2. **Compilar:**
```bash
cd /root/ros_ws
colcon build --packages-select proyecto_dds

```



---

### Opción B: Ejecución Rápida (Imagen Local)

Utiliza esta opción para empaquetar tu configuración actual y ejecutarla limpiamente (recomendado para demostrar el proyecto a otros).

1. **Construir la imagen local:**
*Desde la carpeta donde está tu Dockerfile:*
```powershell
docker build -t mi_pr .

```


2. **Acceder al contenedor:**
```powershell
docker run -it --rm -p 9090:9090 mi_pr bash

```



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

Aquí tienes el README completo y actualizado. He añadido la **"Opción A"** específicamente para usuarios finales usando tu imagen **`v10_final`**, destacando que es la opción automática y más sencilla.

Puedes copiar y pegar todo el bloque:

---

# DDSProject - Sistema de Instrumentación Virtual ROS 2

Sistema de control y monitorización de cabina de helicóptero distribuido, basado en **ROS 2 Humble** y **Fast DDS**. El proyecto incluye un servidor de estado (C++), un cliente de terminal (C++) y una interfaz web moderna (HTML/JS) conectada mediante WebSockets.

---

## 🚀 Ejecución del Programa

### Requisitos Previos

1. Tener **Docker** instalado.
2. Tener el archivo `index.html` (Interfaz Web) en tu escritorio o carpeta de proyecto.

---

### Opción A: Usuario Final (Ejecución Automática)

**Utiliza esta opción si solo quieres probar la aplicación sin configurar nada.**
Esta versión (`v10_final`) descarga todo lo necesario y arranca el servidor automáticamente.

1. Abre tu terminal (PowerShell o CMD).
2. Ejecuta el siguiente comando:
```powershell
docker run -it --rm -p 9090:9090 ricardoav/proyecto_dds:v10_final

```


3. Espera unos segundos hasta que veas una tabla negra en la terminal indicando que el sistema está listo.
4. Abre el archivo `index.html` en tu navegador. **¡Listo!**

---

### Opción B: Desarrollador (Código en vivo)

Utiliza esta opción si vas a modificar el código C++ localmente y quieres compilar los cambios.

1. **Acceder a Docker (Montando volúmenes):**
*Ejecuta esto desde la carpeta raíz de tu proyecto en Windows.*
```powershell
docker run -it --rm -p 9090:9090 -v ${PWD}/src:/root/ros_ws/src osrf/ros:humble-desktop

```


*(Nota: Requiere instalar dependencias manualmente).*
2. **Compilar y Ejecutar:**
Tendrás que seguir los pasos manuales de la sección "Pasos de Arranque Manual".

---

### Opción C: Ejecución Rápida (Imagen Local)

Utiliza esta opción si has creado tu propia imagen localmente (`mi_pr`) y quieres probarla.

1. **Construir la imagen local:**
```powershell
docker build -t mi_pr .

```


2. **Acceder al contenedor:**
```powershell
docker run -it --rm -p 9090:9090 mi_pr bash

```


*(Luego sigue los "Pasos de Arranque Manual").*

---

## ⚙️ Pasos de Arranque Manual (Solo Opción B y C)

Si NO estás usando la versión automática (`v10_final`), debes ejecutar estos comandos dentro del Docker:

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

*(Pulsa ENTER si la terminal no te devuelve el control)*

**4. Iniciar el Servidor Principal:**

```bash
ros2 run proyecto_dds dashboard_server

```

---

## 🖥️ Interfaz Web

Una vez que el sistema esté corriendo (ya sea automática o manualmente):

1. Localiza el archivo `index.html` en tu ordenador.
2. Haz doble clic para abrirlo en tu navegador.
3. Verás el indicador: **"🟢 Conectado al Websocket"**.

---

## 🔌 API para Integraciones (WebSockets)

Si deseas conectar otra aplicación externa a este sistema:

**Endpoint:** `ws://localhost:9090`

### 1. Enviar Comandos (JSON)

Enviar al servicio `/control_ui`:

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

### 2. Recibir Actualizaciones

Suscribirse al tópico `/gui_updates`:

```json
{
  "op": "subscribe",
  "topic": "/gui_updates",
  "type": "proyecto_dds/msg/ElementState"
}

```

Aquí tienes el README completo y actualizado. He añadido la **"Opción A"** específicamente para usuarios finales usando tu imagen **`v10_final`**, destacando que es la opción automática y más sencilla.

Puedes copiar y pegar todo el bloque:

---

# DDSProject - Sistema de Instrumentación Virtual ROS 2

Sistema de control y monitorización de cabina de helicóptero distribuido, basado en **ROS 2 Humble** y **Fast DDS**. El proyecto incluye un servidor de estado (C++), un cliente de terminal (C++) y una interfaz web moderna (HTML/JS) conectada mediante WebSockets.

---

### Opción C: Usuario Final (Ejecución Automática)

**Utiliza esta opción si solo quieres probar la aplicación sin configurar nada.**
Esta versión (`v10_final`) descarga todo lo necesario y arranca el servidor automáticamente.

1. Abre tu terminal (PowerShell o CMD).
2. Ejecuta el siguiente comando:
```powershell
docker run -it --rm -p 9090:9090 ricardoav/proyecto_dds:v10_final

```


3. Espera unos segundos hasta que veas una tabla negra en la terminal indicando que el sistema está listo.
4. Abre el archivo `index.html` en tu navegador. **¡Listo!**


```
