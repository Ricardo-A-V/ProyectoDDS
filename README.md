# DDSProject
Ejecución del programa:

Acceder a Docker:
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
