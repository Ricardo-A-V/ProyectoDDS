#include "rclcpp/rclcpp.hpp"
#include "example_interfaces/srv/add_two_ints.hpp" // El tipo de servicio

#include <memory>

// Definimos la función de callback que se llamará cuando el servicio sea invocado
void add(const std::shared_ptr<example_interfaces::srv::AddTwoInts::Request> request,
         std::shared_ptr<example_interfaces::srv::AddTwoInts::Response> response)
{
  // Sumamos los números 'a' y 'b' del request y los guardamos en 'sum' del response
  response->sum = request->a + request->b;

  RCLCPP_INFO(rclcpp::get_logger("rclcpp"), "Petición recibida: %ld + %ld",
              request->a, request->b);
  RCLCPP_INFO(rclcpp::get_logger("rclcpp"), "Enviando respuesta: %ld", (long int)response->sum);
}

int main(int argc, char **argv)
{
  rclcpp::init(argc, argv);

  // Creamos un nodo
  std::shared_ptr<rclcpp::Node> node = rclcpp::Node::make_shared("add_two_ints_server");

  // Creamos el servicio llamado "add_two_ints" y le asignamos el callback 'add'
  rclcpp::Service<example_interfaces::srv::AddTwoInts>::SharedPtr service =
      node->create_service<example_interfaces::srv::AddTwoInts>("add_two_ints", &add);

  RCLCPP_INFO(rclcpp::get_logger("rclcpp"), "Servidor 'add_two_ints' listo.");

  // Hacemos 'spin' para que el nodo siga vivo y pueda recibir peticiones
  rclcpp::spin(node);
  rclcpp::shutdown();
}