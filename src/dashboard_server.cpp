#include "rclcpp/rclcpp.hpp"
#include "proyecto_dds/srv/control_element.hpp"
#include "proyecto_dds/msg/element_state.hpp"

#include <memory>
#include <map>
#include <string>
#include <iostream>
#include <iomanip>
#include <fstream>

struct ElementData
{
    std::string type;
    int64_t int_val;
    std::string text_val;
};

std::map<std::string, ElementData> ui_states;
rclcpp::Publisher<proyecto_dds::msg::ElementState>::SharedPtr publisher_;

// --- DATA PERSISTENCE ---
void save_clean_state()
{
    std::ofstream output_file("/root/ros_ws/estado.txt");

    if (output_file.is_open())
    {
        for (auto const &[name, data] : ui_states)
        {
            output_file << name << ": ";
            if (data.type == "display")
            {
                output_file << data.text_val;
            }
            else
            {
                output_file << data.int_val;
            }
            output_file << "\n";
        }
        output_file.close();
    }
    else
    {
        std::cerr << "Error: No se pudo abrir el archivo de estado." << std::endl;
    }
}

// --- CONSOLE UI RENDERING ---
void draw_bar(int value, char symbol)
{
    int bars = value / 5;
    std::cout << "[";
    for (int i = 0; i < 20; i++)
    {
        if (i < bars)
            std::cout << symbol;
        else
            std::cout << "-";
    }
    // Símbolo % eliminado por estándar visual
    std::cout << "] " << value;
}

void draw_dashboard()
{
    std::cout << "\033[2J\033[H";
    std::cout << "==========================================================================" << std::endl;
    std::cout << "                            SISTEMA DE CONTROL                            " << std::endl;
    std::cout << "==========================================================================" << std::endl;
    std::cout << " Elemento             | Tipo                 | Estado Visual " << std::endl;
    std::cout << "----------------------|----------------------|----------------------------" << std::endl;

    if (ui_states.empty())
        std::cout << " (Esperando elementos...)" << std::endl;

    for (auto const &[name, data] : ui_states)
    {
        std::cout << " " << std::left << std::setw(20) << name << " | ";
        std::cout << std::left << std::setw(20) << data.type << " | ";

        if (data.type == "push_button")
        {
            if (data.int_val == 1)
                std::cout << "\033[1;42m[ PRESIONADO ]\033[0m";
            else
                std::cout << "[   libre    ]";
        }
        else if (data.type == "toggle_button")
        {
            if (data.int_val == 1)
                std::cout << "\033[1;32m(ON)\033[0m";
            else
                std::cout << "\033[1;31m(OFF)\033[0m";
        }
        else if (data.type == "selector")
        {
            std::cout << "Pos: < " << data.int_val << " >";
        }
        else if (data.type == "dial")
        {
            draw_bar(data.int_val, '#');
        }
        else if (data.type == "slider")
        {
            draw_bar(data.int_val, '=');
        }
        else if (data.type == "gauge")
        {
            std::cout << data.int_val;
        }
        else if (data.type == "display")
        {
            std::cout << "\033[1;36m\"" << data.text_val << "\"\033[0m";
        }
        std::cout << std::endl;
    }
    std::cout << "==========================================================================" << std::endl;
    std::cout << std::flush;
}

// --- SERVICE CALLBACK ---
void handle_request(
    const std::shared_ptr<proyecto_dds::srv::ControlElement::Request> request,
    std::shared_ptr<proyecto_dds::srv::ControlElement::Response> response)
{
    // 1. Petición de Sincronización (Cliente nuevo solicitando estado actual)
    if (request->name == "sync")
    {
        for (auto const &[name, data] : ui_states)
        {
            auto message = proyecto_dds::msg::ElementState();
            message.name = name;
            message.type = data.type;
            message.int_value = data.int_val;
            message.text_value = data.text_val;
            publisher_->publish(message);
        }
        response->success = true;
        response->message = "Sincronizacion completada";
        return;
    }

    // 2. Registro Seguro (Protección contra condiciones de carrera al arrancar clientes)
    std::string received_type = request->type;

    if (received_type.find("register_") == 0)
    {
        received_type = received_type.substr(9);

        // Si el elemento ya existe, se descarta el valor por defecto del cliente
        if (ui_states.find(request->name) != ui_states.end())
        {
            response->success = true;
            response->message = "Ignorado: Componente existente.";
            return;
        }
    }

    // 3. Procesamiento de Datos Estándar
    ElementData data;
    data.type = received_type;
    data.int_val = request->int_value;
    data.text_val = request->text_value;

    // LÍMITES ESPECÍFICOS POR INSTRUMENTO
    if (request->name == "speed")
    {
        // El Vertical Speed Indicator permite de -6250 a +6250
        if (data.int_val < -6250)
            data.int_val = -6250;
        if (data.int_val > 6250)
            data.int_val = 6250;
    }
    else if (request->name == "altitude")
    {
        // El altímetro no debería dar valores negativos en condiciones normales
        if (data.int_val < 0)
            data.int_val = 0;
    }
    else if (data.type == "dial" || data.type == "slider" || data.type == "gauge")
    {
        // Regla por defecto (0 a 100) para otros controles futuros
        if (data.int_val < 0)
            data.int_val = 0;
        if (data.int_val > 100)
            data.int_val = 100;
    }

    ui_states[request->name] = data;

    response->success = true;
    response->message = "OK";

    // 4. Actualización Visual y Persistencia
    draw_dashboard();
    save_clean_state();

    // 5. Difusión de Novedades (Broadcast)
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

    draw_dashboard();
    save_clean_state();

    rclcpp::spin(node);
    rclcpp::shutdown();
}