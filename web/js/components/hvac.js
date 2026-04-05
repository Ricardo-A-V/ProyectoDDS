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