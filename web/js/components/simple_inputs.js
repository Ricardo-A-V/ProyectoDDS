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

// --- DISPLAY TEXT ROTATION ---
var displayTexts = [
    "VIRTUAL COCKPIT", 
    "SISTEMA ACTIVO", 
    function() { 
        var s = (typeof speedValue !== 'undefined' ? Math.floor(speedValue) : "0");
        var a = (typeof altimeterValue !== 'undefined' ? Math.floor(altimeterValue) : "0");
        return "SPD: " + s + " ft/min<br>ALT: " + a + " ft"; 
    }
];
var currentTextIndex = 0;

function cycleDisplayText(direction, silent = false) {
    currentTextIndex += direction;
    if (currentTextIndex >= displayTexts.length) currentTextIndex = 0;
    if (currentTextIndex < 0) currentTextIndex = displayTexts.length - 1;
    
    var entry = displayTexts[currentTextIndex];
    var newText = (typeof entry === 'function') ? entry() : entry;
    
    // Si es silent, actualizamos el DOM directamente sin pasar por ROS (evita saltos de highlight)
    if (silent) {
        var displays = document.querySelectorAll('.virtual-display-text');
        displays.forEach(function(display) {
            display.innerHTML = newText;
        });
        return;
    }

    // Enviamos el nuevo texto a ROS 2
    if (typeof sendData === "function") {
        sendData('messages', 'display', 0, newText);
    }
}

// Nueva función para sincronizar el índice al recibir datos de ROS
function syncDisplayTextIndex(text) {
    for (var i = 0; i < displayTexts.length; i++) {
        var entry = displayTexts[i];
        var entryText = (typeof entry === 'function') ? entry() : entry;
        if (entryText === text || (typeof entry === 'function' && text.includes('SPD:'))) {
            currentTextIndex = i;
            break;
        }
    }
}

function pressEventButton(elementId, topic, isPressed) {
    var btn = document.getElementById(elementId);
    if (!btn) return;

    // Prevenir enviar múltiples ceros solo por hacer hover y salir
    if (!isPressed && btn.src.includes('_0.png')) return;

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

    // Prevenir enviar múltiples ceros solo por hacer hover y salir
    if (!isPressed && btn.src.includes('_0.png')) return;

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

    // Prevenir enviar múltiples ceros solo por hacer hover y salir
    if (!isPressed && btn.src.includes('_0.png')) return;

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

    // Prevenir enviar múltiples ceros solo por hacer hover y salir
    if (!isPressed && btn.src.includes('_0.png')) return;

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