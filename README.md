# DDSProject
Ejecución del programa:

**Desarrollador:**
Acceder a Docker:  
*IMPORTANTE: Cambia "C:\dev\mi_workspace_ros" por la ruta real donde tengas el proyecto, el siguiente comando es para mi caso*
```
docker run -it --rm -v C:\dev\mi_workspace_ros:/root/ros_ws osrf/ros:humble-desktop
```

Compilar:
```
cd /root/ros_ws
colcon build --packages-select proyecto_dds
```

Terminal servidor:
```
source /root/ros_ws/install/local_setup.bash
ros2 run proyecto_dds dashboard_server
```

Terminal cliente:
```
source /root/ros_ws/install/local_setup.bash

ros2 run proyecto_dds control_client <element> <type> <value>
```

=======================================================================================

**Otros usuarios:**  
Crear puente:
```
docker network create red_ros
```

Acceder a docker y terminal servidor:  
*Es posible que Windows pida permiso de Firewall, pulsa "Permitir"*
```
docker run -it --rm --net red_ros -p 9090:9090 ricardoav/proyecto_dds:v3
```

Terminal cliente:
```
docker run -it --rm --net red_ros ricardoav/proyecto_dds:v3 bash
```
```
source /opt/ros/humble/setup.bash
source /root/ros_ws/install/local_setup.bash
```
```
ros2 run proyecto_dds control_client <element> <type> <value>
```

=======================================================================================

**Para utilizarlo junto con otras apps:**
```
docker run -it --rm -p 9090:9090 ricardoav/proyecto_dds:v3
```
La aplicación debe conectarse mediante WebSockets a la siguiente dirección:
```
ws://localhost:9090
```

Para interactuar con el panel, la aplicación debe enviar mensajes JSON con el siguiente formato:
```
{
  "op": "call_service",
  "service": "/control_ui",
  "type": "proyecto_dds/srv/ControlElement",
  "args": {
    "name": "nombre_del_elemento",   
    "type": "switch",                
    "state": 1                       
  }
}
```
Parámetros:  
name (string): El identificador único (ej: "luz", "volumen")  
type (string): Puede ser "switch" (interruptor) o "dial" (ruleta)  
state (int):  
- Si es switch: 1 (ON) o 0 (OFF)  
- Si es dial: Un número del 0 al 100  

El servidor debería responder con un JSON así si todo funciona correctamente:
```
{
  "result": true,
  "values": {
    "success": true,
    "message": "OK"
  }
}
```
