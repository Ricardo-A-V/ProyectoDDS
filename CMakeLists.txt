cmake_minimum_required(VERSION 3.8)
project(proyecto_dds)

if(CMAKE_COMPILER_IS_GNUCXX OR CMAKE_CXX_COMPILER_ID MATCHES "Clang")
  add_compile_options(-Wall -Wextra -Wpedantic)
endif()

# find dependencies
find_package(ament_cmake REQUIRED)
find_package(rclcpp REQUIRED)
find_package(example_interfaces REQUIRED)
find_package(rosidl_default_generators REQUIRED)
find_package(std_msgs REQUIRED)

rosidl_generate_interfaces(${PROJECT_NAME}
  "srv/ControlElement.srv"
  "msg/ElementState.msg"
)

if(BUILD_TESTING)
  find_package(ament_lint_auto REQUIRED)
  # the following line skips the linter which checks for copyrights
  # comment the line when a copyright and license is added to all source files
  set(ament_cmake_copyright_FOUND TRUE)
  # the following line skips cpplint (only works in a git repo)
  # comment the line when this package is in a git repo and when
  # a copyright and license is added to all source files
  set(ament_cmake_cpplint_FOUND TRUE)
  ament_lint_auto_find_test_dependencies()
endif()

ament_export_dependencies(rosidl_default_runtime)
ament_package()

# Servidor Dashboard
add_executable(dashboard_server src/dashboard_server.cpp)
ament_target_dependencies(dashboard_server rclcpp)
rosidl_target_interfaces(dashboard_server ${PROJECT_NAME} "rosidl_typesupport_cpp")

# Cliente Control
add_executable(control_client src/control_client.cpp)
ament_target_dependencies(control_client rclcpp)
rosidl_target_interfaces(control_client ${PROJECT_NAME} "rosidl_typesupport_cpp")

# Instalar los ejecutables
install(TARGETS
  dashboard_server 
  control_client       
  DESTINATION lib/${PROJECT_NAME}
)