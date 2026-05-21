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
    if(statusUI) {
        statusUI.innerHTML = "🟢 Conectado a " + ros.socket.url;
        statusUI.style.color = "#4CAF50";
    }
    console.log('Conectado al servidor websocket.');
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
    else if (message.name === 'speed') {
        if (typeof setSpeedFromROS === "function") {
            setSpeedFromROS(message.int_value);
        }
        modifiedElementId = 'gauge_speed';
        monitorValue = message.int_value;
    }
    else if (message.name === 'altitude' || message.name === 'altura') {
        if (typeof setAltitudeFromROS === "function") {
            setAltitudeFromROS(message.int_value);
        }
        modifiedElementId = 'gauge_altitude';
        monitorValue = message.int_value;
    }
    else if (message.name === 'volumen' || message.name === 'volume') {
        if (typeof setVolumeFromROS === "function") setVolumeFromROS(message.int_value);
        monitorValue = message.int_value;
    }
    else if (message.name === 'brightness') {
        brightnessValue = message.int_value;
        brightnessAngle = (brightnessValue / 100) * 360;
        localStorage.setItem('dial_brightness', brightnessValue);
        if (typeof updateBrightnessUI === "function") updateBrightnessUI(brightnessValue, brightnessAngle);
        modifiedElementId = 'img_brightness_dial';
    }
    else if (message.name === 'hvac') {
        if (typeof updateHvacUI === "function") updateHvacUI(message.int_value);
        modifiedElementId = 'img_hvac';
        var hvacStatesStr = ["0 (Calor)", "1 (Frío)", "2 (Ventilación)"];
        monitorValue = hvacStatesStr[message.int_value] || message.int_value;
    }
    else if (message.name.startsWith('event_button_')) {
        var btnId = message.name.replace('event_button_', 'btn_event_');
        var btn = document.getElementById(btnId);
        if (btn) btn.src = message.int_value === 1 ? 'img/DISPLAY_BUTTON_1.png' : 'img/DISPLAY_BUTTON_0.png';
        modifiedElementId = btnId;
    }
    else if (message.name.startsWith('obs_')) {
        var elemId = message.name.replace('obs_', '');
        if (typeof observerLightStates !== 'undefined') {
            observerLightStates[elemId] = message.int_value;
        }
        var elem = document.getElementById(elemId);
        if (elem) {
            if (elemId.includes('btn_on_') && typeof getOnButtonImage === "function") {
                var state = toggleOnButtonStates[elemId] || 0;
                elem.src = getOnButtonImage(elemId, state);
            } else if (elemId.includes('btn_bite_') && typeof getBiteButtonImage === "function") {
                elem.src = getBiteButtonImage(elemId, 0);
            } else if (elemId.includes('ind_yellow_') && typeof getYellowIndicatorImage === "function") {
                elem.src = getYellowIndicatorImage(elemId);
            }
        }
        // No se asigna modifiedElementId para evitar el highlight del observador
    }
    else if (message.name.startsWith('on_button_')) {
        var btnId = message.name.replace('on_button_', 'btn_on_'); 
        var btn = document.getElementById(btnId);
        if (btn) {
            if (typeof toggleOnButtonStates !== 'undefined') {
                toggleOnButtonStates[btnId] = message.int_value;
            }
            if (typeof getOnButtonImage === "function") {
                btn.src = getOnButtonImage(btnId, message.int_value);
            } else {
                btn.src = message.int_value === 1 ? 'img/BUTTON_ON_1.png' : 'img/BUTTON_ON_0.png';
            }
        }
        modifiedElementId = btnId;
    }
    else if (message.name.startsWith('bite_button_')) {
        var btnId = message.name.replace('bite_button_', 'btn_bite_'); 
        var btn = document.getElementById(btnId);
        if (btn) {
            if (typeof getBiteButtonImage === "function") {
                btn.src = getBiteButtonImage(btnId, message.int_value);
            } else {
                btn.src = message.int_value === 1 ? 'img/BUTTON_BITE_1.png' : 'img/BUTTON_BITE_0.png';
            }
        }
        modifiedElementId = btnId;
    }
    else if (message.name.startsWith('lighting_red_button_')) {
        var btnId = message.name.replace('lighting_red_button_', 'btn_lighting_red_'); 
        var btn = document.getElementById(btnId);
        if (btn) btn.src = message.int_value === 1 ? 'img/BUTTON_LIGHTING_RED_1.png' : 'img/BUTTON_LIGHTING_RED_0.png';
        if (typeof toggleOnButtonStates !== 'undefined') toggleOnButtonStates[btnId] = message.int_value;
        if (typeof updateRedLightingFromROS === "function") updateRedLightingFromROS(message.int_value);
        modifiedElementId = btnId;
    }
    else if (message.name.startsWith('lighting_switch_')) {
        var switchId = message.name.replace('lighting_switch_', 'switch_lighting_');
        var container = document.getElementById(switchId);
        if (container) {
            var images = container.getElementsByClassName('switch-img');
            for (var i = 0; i < images.length; i++) images[i].classList.remove('active');
            var activeImg = container.querySelector('.switch-img-' + message.int_value);
            if (activeImg) activeImg.classList.add('active');
        }
        // Actualizamos la lógica de iluminación dinámica
        if (typeof updateLightingState === "function") {
            updateLightingState('switch', message.int_value);
        }
        modifiedElementId = switchId;
    }
    else if (message.name.startsWith('dial_')) {
        var dialId = message.name;
        var img = document.getElementById(dialId);
        if (img) {
            var angle = (message.int_value / 100) * 360;
            img.style.transform = 'rotate(' + angle + 'deg)';
            if (typeof visualDialsState !== 'undefined') {
                visualDialsState[dialId] = message.int_value;
                localStorage.setItem('visualDialsState', JSON.stringify(visualDialsState));
            }
        }
        // Si es el dial de iluminación, actualizamos la imagen verde
        if (dialId === 'dial_lighting' && typeof updateLightingState === "function") {
            updateLightingState('dial', message.int_value);
        }
        modifiedElementId = dialId;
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
    }
    else if (message.name === 'cross_input' || message.name === 'crossh_input') {
        var containerId = message.name === 'cross_input' ? 'cross_joystick' : 'crossh_joystick';
        var container = document.getElementById(containerId);
        if (container) {
            var stick = container.querySelector('.cross-stick, .crossh-stick');
            if (stick) {
                var scale = (message.int_value === 0) ? 0.85 : 1;
                var moveX = 0, moveY = 0;
                if (message.int_value === 1) moveX = -15;
                else if (message.int_value === 2) moveX = 15;
                else if (message.int_value === 3) moveY = -15;
                else if (message.int_value === 4) moveY = 15;
                stick.style.transform = 'translate(' + moveX + 'px, ' + moveY + 'px) scale(' + scale + ')';
            }
        }
        if (message.int_value >= 0) modifiedElementId = containerId;
    }
    else if (message.name === 'messages') {
        var displays = document.querySelectorAll('.virtual-display-text');
        displays.forEach(function(display) { display.innerHTML = message.text_value; });
        if (typeof syncDisplayTextIndex === "function") syncDisplayTextIndex(message.text_value);
        monitorValue = message.text_value;
    }

    if (typeof updateDynamicMonitor === "function") {
        var friendlyName = message.name.charAt(0).toUpperCase() + message.name.slice(1);
        updateDynamicMonitor(message.name, friendlyName, monitorValue, monitorClass);
    }

    if (modifiedElementId !== '' && typeof triggerHighlight === "function") {
        triggerHighlight(modifiedElementId);
    }
});