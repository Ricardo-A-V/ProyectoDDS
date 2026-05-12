// --- SIMPLE SWITCHES & TEXT ---
function toggleLight() {
    var state = document.getElementById('chk_light').checked ? 1 : 0;
    var lbl = document.getElementById('lbl_light');
    if(lbl) lbl.innerText = state ? "ON" : "OFF";
    if(typeof sendData === "function") sendData('light', 'toggle_button', state, '');
}

function sendTextMessage() {
    var txtInput = document.getElementById('txt_input');
    if(txtInput) {
        if(typeof sendData === "function") sendData('messages', 'display', 0, txtInput.value);
    }
}

function pressEventButton(elementId, topic, isPressed) {
    var btn = document.getElementById(elementId);
    if (!btn) return;
    
    var state = isPressed ? 1 : 0;
    
    // Cambiamos visualmente el botón al presionarlo/soltarlo
    btn.src = isPressed ? 'img/DISPLAY_BUTTON_1.png' : 'img/DISPLAY_BUTTON_0.png';
    
    // Enviamos el evento a ROS 2
    if (typeof sendData === "function") {
        sendData(topic, 'push_button', state, '');
    }
}

function pressOnButton(elementId, topic, isPressed) {
    var btn = document.getElementById(elementId);
    if (!btn) return;
    
    var state = isPressed ? 1 : 0;
    
    // Cambiamos visualmente el botón al presionarlo/soltarlo
    btn.src = isPressed ? 'img/BUTTON_ON_1.png' : 'img/BUTTON_ON_0.png';
    
    // Enviamos el evento a ROS 2
    if (typeof sendData === "function") {
        sendData(topic, 'push_button', state, '');
    }
}

var toggleOnButtonStates = {};

function toggleOnButton(elementId, topic) {
    var btn = document.getElementById(elementId);
    if (!btn) return;
    
    // Initialize state if it doesn't exist
    if (typeof toggleOnButtonStates[elementId] === 'undefined') {
        toggleOnButtonStates[elementId] = 0;
    }
    
    // Toggle the state
    toggleOnButtonStates[elementId] = toggleOnButtonStates[elementId] === 0 ? 1 : 0;
    var state = toggleOnButtonStates[elementId];
    
    // Cambiamos visualmente el botón al presionarlo/soltarlo
    btn.src = state === 1 ? 'img/BUTTON_ON_1.png' : 'img/BUTTON_ON_0.png';
    
    // Enviamos el evento a ROS 2
    if (typeof sendData === "function") {
        sendData(topic, 'toggle_button', state, '');
    }
}

function pressBiteButton(elementId, topic, isPressed) {
    var btn = document.getElementById(elementId);
    if (!btn) return;
    
    var state = isPressed ? 1 : 0;
    
    // Cambiamos visualmente el botón al presionarlo/soltarlo
    btn.src = isPressed ? 'img/BUTTON_BITE_1.png' : 'img/BUTTON_BITE_0.png';
    
    // Enviamos el evento a ROS 2
    if (typeof sendData === "function") {
        sendData(topic, 'push_button', state, '');
    }
}

function pressLightingRedButton(elementId, topic, isPressed) {
    var btn = document.getElementById(elementId);
    if (!btn) return;
    
    var state = isPressed ? 1 : 0;
    
    // Cambiamos visualmente el botón al presionarlo/soltarlo
    btn.src = isPressed ? 'img/BUTTON_LIGHTING_RED_1.png' : 'img/BUTTON_LIGHTING_RED_0.png';
    
    // Enviamos el evento a ROS 2
    if (typeof sendData === "function") {
        sendData(topic, 'push_button', state, '');
    }
}

function setLightingSwitch(elementId, topic, state) {
    var container = document.getElementById(elementId);
    if (!container) return;

    // Desactivamos todas las imágenes del switch
    var images = container.getElementsByClassName('switch-img');
    for (var i = 0; i < images.length; i++) {
        images[i].classList.remove('active');
    }

    // Activamos la imagen correspondiente al estado seleccionado
    var activeImg = container.querySelector('.switch-img-' + state);
    if (activeImg) {
        activeImg.classList.add('active');
    }

    // Enviamos el estado a ROS 2
    if (typeof sendData === "function") {
        sendData(topic, 'switch3', state, '');
    }
}