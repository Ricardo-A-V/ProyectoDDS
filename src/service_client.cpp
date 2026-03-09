#include "rclcpp/rclcpp.hpp"
#include "example_interfaces/srv/add_two_ints.hpp"

#include <chrono>
#include <memory>

using namespace std::chrono_literals;

int main(int argc, char **argv)
{
  rclcpp::init(argc, argv);

  // Comprobación simple de argumentos
  if (argc != 3)
  {
    RCLCPP_INFO(rclcpp::get_logger("rclcpp"), "Uso: service_client <num1> <num2>");
    return 1;
  }

  // Creamos un nodo temporal para el cliente
  std::shared_ptr<rclcpp::Node> node = rclcpp::Node::make_shared("add_two_ints_client");

  // Creamos un cliente para el servicio "add_two_ints"
  rclcpp::Client<example_interfaces::srv::AddTwoInts>::SharedPtr client =
      node->create_client<example_interfaces::srv::AddTwoInts>("add_two_ints");

  // Creamos el objeto de la petición (request)
  auto request = std::make_shared<example_interfaces::srv::AddTwoInts::Request>();
  request->a = atoll(argv[1]); // Convertimos el argumento 1 a número
  request->b = atoll(argv[2]); // Convertimos el argumento 2 a número

  // Esperamos a que el servidor esté disponible (máximo 1 segundo)
  while (!client->wait_for_service(1s))
  {
    if (!rclcpp::ok())
    {
      RCLCPP_ERROR(rclcpp::get_logger("rclcpp"), "Interrumpido mientras se esperaba el servicio. Saliendo.");
      return 0;
    }
    RCLCPP_INFO(rclcpp::get_logger("rclcpp"), "Servicio no disponible, esperando de nuevo...");
  }

  // Enviamos la petición de forma asíncrona
  auto result_future = client->async_send_request(request);

  // Esperamos a que la respuesta (el 'futuro') se complete
  if (rclcpp::spin_until_future_complete(node, result_future) ==
      rclcpp::FutureReturnCode::SUCCESS)
  {
    auto result = result_future.get();
    RCLCPP_INFO(rclcpp::get_logger("rclcpp"), "Suma: %ld", result->sum);
  }
  else
  {
    RCLCPP_ERROR(rclcpp::get_logger("rclcpp"), "Fallo al llamar al servicio add_two_ints");
  }

  rclcpp::shutdown();
  return 0;
}