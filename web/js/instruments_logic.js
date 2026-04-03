// --- THROTTLING SYSTEM ---
// Limits the frequency of continuous network requests (e.g., dragging sliders)
function throttle(func, limit) {
    var inThrottle;
    return function() {
        var args = arguments;
        var context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(function() {
                inThrottle = false;
            }, limit);
        }
    }
}

var sendRealtimeData = throttle(function(name, type, intValue, textValue) {
    if(typeof sendData === "function") sendData(name, type, intValue, textValue);
}, 100);

// --- BRIGHTNESS DIAL LOGIC ---
var brightnessValue = 0; 
var brightnessAngle = 0; 
var rotationInterval = null; 
const ROTATION_SPEED = 50; 

function startDialRotation(event) {
    var image = event.target;
    var rect = image.getBoundingClientRect(); 
    var centerX = rect.left + (rect.width / 2); 
    var clickX = event.clientX; 
    var direction = clickX > centerX ? 1 : -1;

    if (rotationInterval) clearInterval(rotationInterval);
    rotationInterval = setInterval(function() {
        processRotation(direction);
    }, ROTATION_SPEED);
}

function processRotation(direction) {
    brightnessValue += direction;
    if (brightnessValue < 0) brightnessValue = 0;
    if (brightnessValue > 100) brightnessValue = 100;

    brightnessAngle = (brightnessValue / 100) * 360;
    updateBrightnessUI(brightnessValue, brightnessAngle);

    if (typeof updateDynamicMonitor === "function") {
        updateDynamicMonitor('brightness', 'Brightness', brightnessValue, 'status-neutral');
    }

    sendRealtimeData('brightness', 'slider', brightnessValue, '');
}

function stopDialRotation() {
    if (rotationInterval) {
        clearInterval(rotationInterval);
        rotationInterval = null;
        if(typeof sendData === "function") sendData('brightness', 'slider', brightnessValue, '');
    }
}

function updateBrightnessUI(val, angle) {
    var img = document.getElementById('img_brightness_dial');
    var txt = document.getElementById('val_brightness');
    if(img) img.style.transform = 'rotate(' + angle + 'deg)';
    if(txt) txt.innerText = val;
}

// --- ALTIMETER LOGIC ---
function animateAltimeter(isFromROS = false) {
    var elem = document.getElementById('rng_altitude');
    if(!elem) return;
    
    var val = parseInt(elem.value);
    var txtVal = document.getElementById('val_altitude');
    if(txtVal) txtVal.innerText = val;
    
    var angle = (val / 100) * 360;
    var needle = document.getElementById('img_altimeter_needle');
    if(needle) needle.style.transform = 'rotate(' + angle + 'deg)';

    var digit1 = Math.floor(val / 10);
    if (digit1 > 9) digit1 = 9;
    var digit2 = (digit1 + 1) % 10;
    var bg = document.getElementById('img_altimeter_bg');
    if(bg) bg.src = "img/altimeter" + digit1 + digit2 + ".png";

    if (typeof updateDynamicMonitor === "function") {
        updateDynamicMonitor('altitude', 'Altitude', val, 'status-neutral');
    }

    if (!isFromROS) sendRealtimeData('altitude', 'slider', val, '');
}

function sendAltitudeToROS() {
    var val = document.getElementById('rng_altitude').value;
    if(typeof sendData === "function") sendData('altitude', 'slider', val, '');
}

// --- SPEEDOMETER (VOLUME) LOGIC ---
function animateSpeedometer(isFromROS = false) {
    var elem = document.getElementById('rng_volume');
    if(!elem) return;
    
    var val = elem.value;
    var txtVal = document.getElementById('val_volume');
    if(txtVal) txtVal.innerText = val;

    var angle = (val / 100) * 360;
    var needle = document.getElementById('img_speed_needle');
    if(needle) needle.style.transform = 'rotate(' + angle + 'deg)';
    
    if (typeof updateDynamicMonitor === "function") {
        updateDynamicMonitor('volume', 'Volume', val, 'status-neutral');
    }

    if (!isFromROS) sendRealtimeData('volume', 'dial', val, '');
}

function sendVolumeToROS() {
    var val = document.getElementById('rng_volume').value;
    if(typeof sendData === "function") sendData('volume', 'dial', val, '');
}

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

// --- HVAC SELECTOR LOGIC ---
var hvacState = 0; 

function calculateHvacPosition(event) {
    var image = event.target;
    var totalHeight = image.clientHeight;
    var clickY = event.offsetY; 

    var third = totalHeight / 3; 
    var newState = clickY < third ? 0 : (clickY < third * 2 ? 1 : 2);

    if (newState !== hvacState) {
        updateHvacUI(newState);
        if(typeof sendData === "function") sendData('hvac', 'selector', newState, '');
    }
}

function updateHvacUI(newState) {
    hvacState = newState;
    var img = document.getElementById('img_hvac');
    if(img) img.src = 'img/switch' + hvacState + '.png';

    for (var i = 0; i <= 2; i++) {
        var led = document.getElementById('led_hvac_' + i);
        if(led) led.src = (i === hvacState) ? 'img/led1.png' : 'img/led0.png';
    }
}

// --- BOOT INITIALIZATION ---
window.onload = function() {
    animateSpeedometer(true); 
    animateAltimeter(true); 
    updateBrightnessUI(brightnessValue, brightnessAngle);
};