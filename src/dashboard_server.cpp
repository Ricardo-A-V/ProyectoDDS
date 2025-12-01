#include "rclcpp/rclcpp.hpp"
#include "proyecto_dds/srv/control_element.hpp"

#include <memory>
#include <map>
#include <string>
#include <iostream>
#include <iomanip> // Para std::setw (alinear texto)

// Definimos una estructura para agrupar el valor y el tipo
struct ElementData {
    std::string type; // "switch" o "dial"
    int64_t value;
};

// Nuestro mapa ahora guarda esa estructura
std::map<std::string, ElementData> ui_states;

// --- DIBUJAR PANTALLA ---
void draw_dashboard()
{
  std::cout << "\033[2J\033[H"; // Limpiar pantalla
  std::cout << "===================================================" << std::endl;
  std::cout << "          PANEL DE CONTROL (PROFESIONAL)           " << std::endl;
  std::cout << "===================================================" << std::endl;
  std::cout << " Elemento             | Tipo       | Estado Visual " << std::endl;
  std::cout << "----------------------|------------|---------------" << std::endl;

  if (ui_states.empty()) {
      std::cout << " (Esperando elementos...)" << std::endl;
  }

  for (auto const& [name, data] : ui_states)
  {
      // 1. Nombre (Alineado a 20 espacios)
      std::cout << " " << std::left << std::setw(20) << name << " | ";

      // 2. Tipo (Alineado a 10 espacios)
      std::string type_display = (data.type == "switch") ? "INTERRUPT." : "RULETA";
      std::cout << std::left << std::setw(10) << type_display << " | ";

      // 3. Estado Visual (Aquí está la lógica visual distinta)
      if (data.type == "switch") {
          // Lógica para Interruptor
          if (data.value == 1) std::cout << "\033[1;32m[ON]\033[0m"; // Verde
          else                 std::cout << "\033[1;31m[OFF]  \033[0m"; // Rojo
      } 
      else {
          // Lógica para Ruleta (Barra de progreso)
          int bars = data.value / 10; // 1 barra por cada 10%
          std::cout << "[";
          for(int i=0; i<10; i++) {
              if (i < bars) std::cout << "#";
              else std::cout << "-";
          }
          std::cout << "] " << data.value << "%";
      }
      std::cout << std::endl;
  }
  std::cout << "===================================================" << std::endl;
  std::cout << std::flush;
}

// --- CALLBACK ---
void handle_request(
  const std::shared_ptr<proyecto_dds::srv::ControlElement::Request> request,
  std::shared_ptr<proyecto_dds::srv::ControlElement::Response> response)
{
  // VALIDACIÓN: Asegurar que los valores son correctos para cada tipo
  int64_t final_value = request->state;
  std::string msg = "OK";

  if (request->type == "switch") {
      // Si es interruptor, forzamos que sea 0 o 1
      if (final_value != 0 && final_value != 1) {
          final_value = (final_value > 0) ? 1 : 0; // Corrección automática
          msg = "Valor corregido a binario";
      }
  } 
  else if (request->type == "dial") {
      // Si es ruleta, limitamos entre 0 y 100
      if (final_value < 0) final_value = 0;
      if (final_value > 100) final_value = 100;
  }

  // Guardamos Tipo y Valor
  ElementData data;
  data.type = request->type;
  data.value = final_value;
  
  ui_states[request->name] = data;

  response->success = true;
  response->message = msg;
  
  draw_dashboard();
}

int main(int argc, char **argv)
{
  rclcpp::init(argc, argv);
  
  // Elementos por defecto para probar
  ui_states["luz_principal"] = {"switch", 0};
  ui_states["velocidad_motor"] = {"dial", 50};

  std::shared_ptr<rclcpp::Node> node = rclcpp::Node::make_shared("dashboard_server");
  auto service = node->create_service<proyecto_dds::srv::ControlElement>("control_ui", &handle_request);

  draw_dashboard();
  rclcpp::spin(node);
  rclcpp::shutdown();
}