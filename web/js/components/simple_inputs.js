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
        if(typeof sendData === "function") sendData('disp_hm_msg', 'display', 0, txtInput.value);
    }
}

// --- DISPLAY TEXT ROTATION ---
var displayTexts = [
    "VIRTUAL COCKPIT: ACTIVE", 
    "SYSTEM STATUS: ONLINE",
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
        sendData('disp_hm_msg', 'display', 0, newText);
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

// --- RED LIGHTING ASSET LOGIC ---
var isRedLightingActive = false;
var observerLightStates = {};

function getOnButtonImage(elementId, state) {
    var suffix = state === 1 ? "_1" : "_0";
    var light = "";
    if (isRedLightingActive || observerLightStates[elementId]) {
        light = "_LIGHT";
    }
    return "img/BUTTON_ON" + suffix + light + ".png";
}

function getBiteButtonImage(elementId, state) {
    var suffix = state === 1 ? "_1" : "_0";
    var light = "";
    var obsState = observerLightStates[elementId] || 0;
    
    if (isRedLightingActive) {
        light = "_LIGHT";
    } else {
        if (obsState === 3) light = "_LIGHT";
        else if (obsState === 2) light = "_LIGHTD";
        else if (obsState === 1) light = "_LIGHTU";
    }
    return "img/BUTTON_BITE" + suffix + light + ".png";
}

function getYellowIndicatorImage(elementId) {
    var baseName = elementId.replace("ind_hm_", "YELLOW_").toUpperCase();
    var light = observerLightStates[elementId] ? "_LIGHT" : "";
    return "img/" + baseName + light + ".png";
}

function pressYellowIndicator(elementId) {
    if (!isObserver) return;
    var currentState = observerLightStates[elementId] || 0;
    var newState = currentState === 0 ? 1 : 0;
    if (typeof sendData === "function") {
        sendData('lt_' + elementId, 'observer_light', newState, '');
    }
}

function refreshRedLightingAssets() {
    // Refresh ON buttons
    var sasInds = ['btn_sas_p1', 'btn_sas_r1', 'btn_sas_y1', 'btn_sas_c1', 'btn_sas_p2', 'btn_sas_r2', 'btn_sas_y2', 'btn_sas_c2', 'btn_sas_bar', 'btn_sas_rad'];
    for(var i=0; i<sasInds.length; i++) {
        var btnId = sasInds[i];
        var btn = document.getElementById(btnId);
        if(btn) {
            var state = toggleOnButtonStates[btnId] || 0;
            btn.src = getOnButtonImage(btnId, state);
        }
    }
    // Refresh BITE buttons
    var biteInds = ['btn_ase_bite', 'btn_sys1_bite', 'btn_sys2_bite'];
    for(var i=0; i<biteInds.length; i++) {
        var btnId = biteInds[i];
        var btn = document.getElementById(btnId);
        if(btn) {
            btn.src = getBiteButtonImage(btnId, 0); 
        }
    }
    // Refresh Yellow Indicators
    var yellowInds = ['ind_hm_hums', 'ind_hm_fdr', 'ind_hm_cvr'];
    for(var i=0; i<yellowInds.length; i++) {
        var indId = yellowInds[i];
        var ind = document.getElementById(indId);
        if(ind) {
            ind.src = getYellowIndicatorImage(indId);
        }
    }
}


function pressEventButton(elementId, topic, isPressed) {
    if (isObserver) return; // Observador no interactúa con botones de evento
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
    if (isObserver) {
        if (isPressed && !isRedLightingActive) {
            // Observador envía la señal de iluminación para que todos (incluido el editor) la vean
            var newState = observerLightStates[elementId] ? 0 : 1;
            if (typeof sendData === "function") {
                sendData('lt_' + elementId, 'observer_light', newState, '');
            }
        }
        return; // No enviar datos de pulsación real a ROS
    }

    var btn = document.getElementById(elementId);
    if (!btn) return;

    // Prevenir enviar múltiples ceros solo por hacer hover y salir
    if (!isPressed && (btn.src.includes('_0.png') || btn.src.includes('_0_LIGHT.png'))) return;

    var state = isPressed ? 1 : 0;

    // Cambiamos visualmente el botón al presionarlo/soltarlo
    btn.src = getOnButtonImage(elementId, state);

    // Enviamos el evento a ROS 2
    if (typeof sendData === "function") {
        sendData(topic, 'push_button', state, '');
    }
}

var toggleOnButtonStates = {};

function toggleOnButton(elementId, topic) {
    if (isObserver) {
        if (!isRedLightingActive) {
            var newState = observerLightStates[elementId] ? 0 : 1;
            if (typeof sendData === "function") {
                sendData('lt_' + elementId, 'observer_light', newState, '');
            }
        }
        return;
    }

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
    btn.src = getOnButtonImage(elementId, state);

    // Enviamos el evento a ROS 2
    if (typeof sendData === "function") {
        sendData(topic, 'toggle_button', state, '');
    }
}

function toggleLightingRedButton(elementId, topic) {
    if (isObserver) return; // Observador no usa la iluminación maestra

    var btn = document.getElementById(elementId);
    if (!btn) return;

    if (typeof toggleOnButtonStates[elementId] === 'undefined') {
        toggleOnButtonStates[elementId] = 0;
    }

    toggleOnButtonStates[elementId] = toggleOnButtonStates[elementId] === 0 ? 1 : 0;
    var state = toggleOnButtonStates[elementId];

    btn.src = state === 1 ? 'img/BUTTON_LIGHTING_RED_1.png' : 'img/BUTTON_LIGHTING_RED_0.png';
    
    // Update global state and refresh assets
    isRedLightingActive = (state === 1);
    refreshRedLightingAssets();

    if (typeof sendData === "function") {
        sendData(topic, 'toggle_button', state, '');
    }
}

function updateRedLightingFromROS(state) {
    isRedLightingActive = (state === 1);
    refreshRedLightingAssets();
}

function pressBiteButton(event, elementId, topic, isPressed) {
    var isTopHalf = false;
    var btn = document.getElementById(elementId);
    if (event && btn) {
        var rect = btn.getBoundingClientRect();
        // Fallback for touches or standard mouse events
        var clientY = event.clientY || (event.touches && event.touches[0].clientY) || rect.top;
        var y = clientY - rect.top;
        if (y < rect.height / 2) {
            isTopHalf = true;
        }
    }

    if (isObserver) {
        if (isPressed && !isRedLightingActive) {
            var currentState = observerLightStates[elementId] || 0;
            var flag = isTopHalf ? 1 : 2;
            var newState = currentState ^ flag;
            if (typeof sendData === "function") {
                sendData('lt_' + elementId, 'observer_light', newState, '');
            }
        }
        return;
    }

    if (!btn) return;

    // Prevenir enviar múltiples ceros solo por hacer hover y salir
    if (!isPressed && btn.src.includes('_0')) return;

    var state = isPressed ? 1 : 0;

    // Cambiamos visualmente el botón al presionarlo/soltarlo
    btn.src = getBiteButtonImage(elementId, state);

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
