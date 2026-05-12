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

// --- VISUAL ONLY DIALS ---
var visualDialsState = {};
try {
    var stored = localStorage.getItem('visualDialsState');
    if (stored) {
        visualDialsState = JSON.parse(stored);
    }
} catch (e) {}

var activeVisualDial = null;
var visualRotationInterval = null;

function initVisualDials() {
    for (var dialId in visualDialsState) {
        var angle = (visualDialsState[dialId] / 100) * 360;
        var img = document.getElementById(dialId);
        if(img) img.style.transform = 'rotate(' + angle + 'deg)';
    }
}

function startVisualDialRotation(event, dialId) {
    var image = event.target;
    var rect = image.getBoundingClientRect(); 
    var centerX = rect.left + (rect.width / 2); 
    var clickX = event.clientX; 
    var direction = clickX > centerX ? 1 : -1;
    
    activeVisualDial = dialId;
    if (typeof visualDialsState[dialId] === 'undefined') {
        visualDialsState[dialId] = 0;
    }

    if (visualRotationInterval) clearInterval(visualRotationInterval);
    visualRotationInterval = setInterval(function() {
        processVisualRotation(direction);
    }, ROTATION_SPEED);
}

function processVisualRotation(direction) {
    if (!activeVisualDial) return;
    visualDialsState[activeVisualDial] += direction; 
    
    if (visualDialsState[activeVisualDial] < 0) visualDialsState[activeVisualDial] = 0;
    if (visualDialsState[activeVisualDial] > 100) visualDialsState[activeVisualDial] = 100;
    
    localStorage.setItem('visualDialsState', JSON.stringify(visualDialsState));

    var angle = (visualDialsState[activeVisualDial] / 100) * 360;
    
    var img = document.getElementById(activeVisualDial);
    if(img) img.style.transform = 'rotate(' + angle + 'deg)';

    if (typeof updateDynamicMonitor === "function") {
        updateDynamicMonitor(activeVisualDial, activeVisualDial, visualDialsState[activeVisualDial], 'status-neutral');
    }

    if (typeof sendData === "function") {
        sendData(activeVisualDial, 'dial', visualDialsState[activeVisualDial], '');
    }
}

function stopVisualDialRotation() {
    if (visualRotationInterval) {
        clearInterval(visualRotationInterval);
        visualRotationInterval = null;
        if (activeVisualDial && typeof sendData === "function") {
            sendData(activeVisualDial, 'dial', visualDialsState[activeVisualDial], '');
        }
        activeVisualDial = null;
    }
}