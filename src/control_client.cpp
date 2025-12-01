#include "rclcpp/rclcpp.hpp"
#include "proyecto_dds/srv/control_element.hpp"
#include <chrono>
#include <memory>

using namespace std::chrono_literals;

int main(int argc, char **argv)
{
  rclcpp::init(argc, argv);

  // Ahora esperamos 4 argumentos: programa, nombre, tipo, valor
  if (argc != 4) {
      RCLCPP_INFO(rclcpp::get_logger("rclcpp"), "Uso: control_client <nombre> <tipo: switch/dial> <valor>");
      return 1;
  }

  auto node = rclcpp::Node::make_shared("control_client");
  auto client = node->create_client<proyecto_dds::srv::ControlElement>("control_ui");
  auto request = std::make_shared<proyecto_dds::srv::ControlElement::Request>();

  request->name = argv[1];
  request->type = argv[2]; // ¡Nuevo campo!
  request->state = atoll(argv[3]);

  while (!client->wait_for_service(1s)) {
    if (!rclcpp::ok()) return 0;
    RCLCPP_INFO(rclcpp::get_logger("rclcpp"), "Esperando dashboard...");
  }

  auto result_future = client->async_send_request(request);
  if (rclcpp::spin_until_future_complete(node, result_future) == rclcpp::FutureReturnCode::SUCCESS) {
    auto result = result_future.get();
    RCLCPP_INFO(rclcpp::get_logger("rclcpp"), "Resultado: %s", result->message.c_str());
  } else {
    RCLCPP_ERROR(rclcpp::get_logger("rclcpp"), "Fallo al llamar servicio");
  }

  rclcpp::shutdown();
  return 0;
}