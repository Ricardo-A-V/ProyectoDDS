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