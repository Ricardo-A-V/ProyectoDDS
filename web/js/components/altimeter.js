let altimeterValue = 0;
let altimeterStep = 1;
let altimeterAdjustInterval = null;
let altimeterStepInterval = null;

function formatGaugeNum(val) {
    return Math.floor(val).toString().padStart(2, '0') + ",00";
}

function startAltimeterStepAdjust(dir, e) {
    if(e) e.stopPropagation();
    adjustAltimeterStep(dir);
    if(altimeterStepInterval) clearInterval(altimeterStepInterval);
    altimeterStepInterval = setInterval(() => adjustAltimeterStep(dir), 150);
}

function stopAltimeterStepAdjust() { 
    clearInterval(altimeterStepInterval); 
}

function adjustAltimeterStep(dir) {
    altimeterStep += dir;
    if (altimeterStep < 1) altimeterStep = 1; 
    if (altimeterStep > 100) altimeterStep = 100; 
    let disp = document.getElementById('step_disp_altitude');
    if(disp) disp.innerText = formatGaugeNum(altimeterStep);
}

function startAltimeterAdjust(dir, e) {
    if(e) e.stopPropagation();
    adjustAltimeter(dir);
    if(altimeterAdjustInterval) clearInterval(altimeterAdjustInterval);
    altimeterAdjustInterval = setInterval(() => adjustAltimeter(dir), 150);
}

function stopAltimeterAdjust() { 
    clearInterval(altimeterAdjustInterval); 
}

function adjustAltimeter(dir) {
    altimeterValue += (dir * altimeterStep);
    
    if (altimeterValue < 0) altimeterValue = 0; 
    
    let disp = document.getElementById('val_disp_altitude');
    if(disp) disp.innerText = formatGaugeNum(altimeterValue);
    animateAltimeter();
}

function animateAltimeter(isFromROS = false) {
    let angle = (altimeterValue / 100) * 360;
    let needle = document.getElementById('img_altimeter_needle');
    if(needle) needle.style.transform = 'rotate(' + angle + 'deg)';

    // SE ELIMINÓ LA LÓGICA DE CAMBIO DE FONDO AQUÍ PARA PRESERVAR 'ALTIMETER.png'

    if (typeof updateDynamicMonitor === "function") {
        updateDynamicMonitor('altitude', 'Altitude', altimeterValue, 'status-neutral');
    }

    if (!isFromROS && typeof sendRealtimeData === "function") {
        // ACTUALIZADO: Pasa de 'slider' a 'gauge'
        sendRealtimeData('altitude', 'gauge', altimeterValue, '');
    }
}

function setAltitudeFromROS(val) {
    altimeterValue = val;
    let disp = document.getElementById('val_disp_altitude');
    if(disp) disp.innerText = formatGaugeNum(altimeterValue);
    animateAltimeter(true);
}