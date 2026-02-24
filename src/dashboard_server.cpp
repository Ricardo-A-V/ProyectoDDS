#include "rclcpp/rclcpp.hpp"
#include "proyecto_dds/srv/control_element.hpp"
#include "proyecto_dds/msg/element_state.hpp"

#include <memory>
#include <map>
#include <string>
#include <iostream>
#include <iomanip>
#include <fstream>

// Estructura de datos interna
struct ElementData {
    std::string type;
    int64_t int_val;
    std::string text_val;
};

std::map<std::string, ElementData> ui_states;

// Variable global para el Publisher
rclcpp::Publisher<proyecto_dds::msg::ElementState>::SharedPtr publisher_;

// --- ESCRIBIR TEXTO LIMPIO ---
void guardar_estado_limpio() {
    // Lo guardamos como .txt porque ya no es formato JSON
    std::ofstream archivo("/root/ros_ws/estado.txt");
    
    if (archivo.is_open()) {
        // Recorremos todos los elementos
        for (auto const& [name, data] : ui_states) {
            
            // Escribimos el nombre de la variable y los dos puntos
            archivo << name << ": ";
            
            // Si es texto, imprimimos el texto directamente (sin comillas)
            if (data.type == "display") {
                archivo << data.text_val;
            } else {
                // Si es número, imprimimos el número
                archivo << data.int_val;
            }
            
            // Salto de línea al final de cada variable
            archivo << "\n";
        }
        
        archivo.close();
    } else {
        std::cerr << "Error: No se pudo abrir el archivo de estado." << std::endl;
    }
}

// --- FUNCIONES DE DIBUJO ---
void draw_bar(int value, char symbol) {
    int bars = value / 5;
    std::cout << "[";
    for(int i=0; i<20; i++) {
        if (i < bars) std::cout << symbol;
        else std::cout << "-";
    }
    std::cout << "] " << value << "%";
}

void draw_dashboard() {
  std::cout << "\033[2J\033[H";
  std::cout << "==================================================================" << std::endl;
  std::cout << "              SISTEMA DE CONTROL (CON PUBLISHER)                  " << std::endl;
  std::cout << "==================================================================" << std::endl;
  std::cout << " Elemento             | Tipo         | Estado Visual " << std::endl;
  std::cout << "----------------------|--------------|----------------------------" << std::endl;

  if (ui_states.empty()) std::cout << " (Esperando elementos...)" << std::endl;

  for (auto const& [name, data] : ui_states) {
      std::cout << " " << std::left << std::setw(20) << name << " | ";
      std::cout << std::left << std::setw(12) << data.type << " | ";

      if (data.type == "push_button") {
          if (data.int_val == 1) std::cout << "\033[1;42m[ PRESIONADO ]\033[0m"; 
          else                   std::cout << "[   libre    ]";
      } else if (data.type == "toggle_button") {
          if (data.int_val == 1) std::cout << "\033[1;32m(ON)\033[0m";
          else                   std::cout << "\033[1;31m(OFF)\033[0m";
      } else if (data.type == "selector") {
          std::cout << "Pos: < " << data.int_val << " >";
      } else if (data.type == "dial") {
          draw_bar(data.int_val, '#');
      } else if (data.type == "slider") {
          draw_bar(data.int_val, '=');
      } else if (data.type == "display") {
          std::cout << "\033[1;36m\"" << data.text_val << "\"\033[0m";
      }
      std::cout << std::endl;
  }
  std::cout << "==================================================================" << std::endl;
  std::cout << std::flush;
}

// --- CALLBACK DEL SERVICIO ---
void handle_request(
  const std::shared_ptr<proyecto_dds::srv::ControlElement::Request> request,
  std::shared_ptr<proyecto_dds::srv::ControlElement::Response> response)
{
  // 1. Guardar datos
  ElementData data;
  data.type = request->type;
  data.int_val = request->int_value;
  data.text_val = request->text_value;

  if (data.type == "dial" || data.type == "slider") {
      if (data.int_val < 0) data.int_val = 0;
      if (data.int_val > 100) data.int_val = 100;
  }
  
  ui_states[request->name] = data;

  // 2. Responder al cliente
  response->success = true;
  response->message = "OK";
  
  // 3. Redibujar interfaz de consola
  draw_dashboard();

  // 4. Actualizar el archivo en el disco duro
  guardar_estado_limpio();

  // 5. PUBLICAR EL CAMBIO
  auto message = proyecto_dds::msg::ElementState();
  message.name = request->name;
  message.type = data.type;
  message.int_value = data.int_val;
  message.text_value = data.text_val;

  publisher_->publish(message);
}

int main(int argc, char **argv)
{
  rclcpp::init(argc, argv);
  
  std::shared_ptr<rclcpp::Node> node = rclcpp::Node::make_shared("dashboard_server");
  
  auto service = node->create_service<proyecto_dds::srv::ControlElement>("control_ui", &handle_request);
  publisher_ = node->create_publisher<proyecto_dds::msg::ElementState>("gui_updates", 10);

  // Datos iniciales
  ui_states["timbre"] = {"push_button", 0, ""};
  ui_states["luz"] = {"toggle_button", 0, ""};
  ui_states["aire"] = {"selector", 0, ""};
  ui_states["volumen"] = {"dial", 50, ""};
  ui_states["brillo"] = {"slider", 75, ""};
  ui_states["mensajes"] = {"display", 0, "Sistema Listo"};
  
  draw_dashboard();
  
  // Generamos el archivo inicial nada más arrancar
  guardar_estado_limpio();

  rclcpp::spin(node);
  rclcpp::shutdown();
}