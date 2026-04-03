var ros = new ROSLIB.Ros();
var defaultURL = 'ws://localhost:9090';

// --- CONNECTION MANAGEMENT ---
function connectROS(url) {
    console.log("Intentando conectar a: " + url);
    if (ros.isConnected) ros.close();
    try { ros.connect(url); } 
    catch (error) { console.log("Error al intentar conectar: ", error); }
}

function changeIP() {
    var current = localStorage.getItem('ros_url_manual') || "ws://";
    var newIP = prompt("Introduce la dirección del Servidor:", current);
    if (newIP) {
        localStorage.setItem('ros_url_manual', newIP);
        connectROS(newIP);
    }
}

ros.on('connection', function() {
    var statusUI = document.getElementById("status_indicator");
    statusUI.innerHTML = "🟢 Conectado a " + ros.socket.url;
    statusUI.style.color = "#4CAF50";
    console.log('Conectado al servidor websocket.');

    // Safe Boot Request Sequence
    setTimeout(function() {
        if (typeof sendData === "function" && typeof extractAndSendCurrentState === "function") {
            sendData('sync', 'system_request', 0, '');
            extractAndSendCurrentState();
        }
    }, 500);
});

ros.on('error', function(error) {
    var statusUI = document.getElementById("status_indicator");
    statusUI.innerHTML = "🔴 Error de conexión (Revisa Ngrok/Docker)";
    statusUI.style.color = "#e74c3c";
});

ros.on('close', function() {
    var statusUI = document.getElementById("status_indicator");
    statusUI.innerHTML = "⚪ Desconectado";
    statusUI.style.color = "#888";
});

connectROS(defaultURL);

// --- ROS SERVICE CLIENT (SEND) ---
var controlClient = new ROSLIB.Service({
    ros : ros,
    name : '/control_ui',
    serviceType : 'proyecto_dds/srv/ControlElement'
});

function sendData(name, type, intValue, textValue) {
    var request = new ROSLIB.ServiceRequest({
        name : name,
        type : type,
        int_value : parseInt(intValue),
        text_value : textValue
    });
    controlClient.callService(request, function(result) {});
}

// --- ROS TOPIC SUBSCRIBER (RECEIVE) ---
var listener = new ROSLIB.Topic({
    ros : ros,
    name : '/gui_updates',
    messageType : 'proyecto_dds/msg/ElementState'
});

listener.subscribe(function(message) {
    var modifiedElementId = ''; 
    var monitorValue = message.int_value; 
    var monitorClass = "status-neutral";

    // Known UI Component Logic
    if (message.name === 'light') {
        var chk = document.getElementById('chk_light');
        var lbl = document.getElementById('lbl_light');
        if (chk) chk.checked = (message.int_value === 1);
        if (lbl) lbl.innerText = (message.int_value === 1) ? "ON" : "OFF";
        modifiedElementId = 'light_switch_container';
        
        monitorValue = message.int_value === 1 ? "1 (ON)" : "0 (OFF)";
        monitorClass = message.int_value === 1 ? "status-active" : "status-inactive";
    } 
    else if (message.name === 'volume') {
        var rngVol = document.getElementById('rng_volume');
        var valVol = document.getElementById('val_volume');
        if (rngVol) rngVol.value = message.int_value;
        if (valVol) valVol.innerText = message.int_value;
        if (typeof animateSpeedometer === "function") animateSpeedometer(true);
        modifiedElementId = 'rng_volume';
    } 
    else if (message.name === 'brightness') {
        brightnessValue = message.int_value;
        brightnessAngle = (brightnessValue / 100) * 360;
        if (typeof updateBrightnessUI === "function") updateBrightnessUI(brightnessValue, brightnessAngle);
        modifiedElementId = 'img_brightness_dial';
    }
    else if (message.name === 'hvac') {
        if (typeof updateHvacUI === "function") updateHvacUI(message.int_value);
        modifiedElementId = 'img_hvac';

        var hvacStatesStr = ["0 (Calor)", "1 (Frío)", "2 (Ventilación)"];
        monitorValue = hvacStatesStr[message.int_value] || message.int_value;
    }
    else if (message.name === 'bell') {
        var btn = document.getElementById('btn_bell');
        if (btn) {
            if(message.int_value === 1) {
                btn.style.backgroundColor = "#c0392b";
                btn.style.transform = "scale(0.98)";
            } else {
                btn.style.backgroundColor = "#e74c3c";
                btn.style.transform = "scale(1)";
            }
        }
        modifiedElementId = 'btn_bell';
        
        monitorValue = message.int_value === 1 ? "1 (ON)" : "0 (OFF)";
        monitorClass = message.int_value === 1 ? "status-active" : "status-inactive";
    }
    else if (message.name === 'altitude') {
        var rngAlt = document.getElementById('rng_altitude');
        if (rngAlt) rngAlt.value = message.int_value;
        if (typeof animateAltimeter === "function") animateAltimeter(true);
        modifiedElementId = 'rng_altitude';
    }
    else if (message.name === 'messages') {
        var display = document.getElementById('display_box');
        if (display) display.innerText = message.text_value;
        modifiedElementId = 'display_box';
        
        monitorValue = message.text_value;
        monitorClass = "status-active";
        setTimeout(() => updateDynamicMonitor('messages', 'Pantalla', message.text_value, "status-neutral"), 2000);
    }

    // Dynamic Monitor Updates
    if (typeof updateDynamicMonitor === "function") {
        var friendlyName = message.name.charAt(0).toUpperCase() + message.name.slice(1);
        updateDynamicMonitor(message.name, friendlyName, monitorValue, monitorClass);
    }

    // Trigger Observer Layer
    if (modifiedElementId !== '' && typeof triggerHighlight === "function") {
        triggerHighlight(modifiedElementId);
    }
});