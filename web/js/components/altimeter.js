let altimeterValue = 0;
let altimeterStep = 1;
let altimeterAdjustInterval = null;
let altimeterStepInterval = null;

function formatGaugeNum(val) {
    return Math.floor(val).toString().padStart(2, '0') + ",00";
}

// -- Ajuste de Magnitud (Fila Inferior) --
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
    if (altimeterStep > 100) altimeterStep = 100; // El salto máximo se queda en 100 por usabilidad
    let disp = document.getElementById('step_disp_altitude');
    if(disp) disp.innerText = formatGaugeNum(altimeterStep);
}

// -- Ajuste del Valor (Fila Superior) --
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
    
    // Mantenemos el suelo en 0 (sin altitudes negativas) 
    // pero HEMOS ELIMINADO el tope superior. Puede subir infinitamente.
    if (altimeterValue < 0) altimeterValue = 0; 
    
    let disp = document.getElementById('val_disp_altitude');
    if(disp) disp.innerText = formatGaugeNum(altimeterValue);
    animateAltimeter();
}

function animateAltimeter(isFromROS = false) {
    // La rotación ahora escalará libremente (ej: 360deg, 720deg, 1440deg...)
    let angle = (altimeterValue / 100) * 360;
    let needle = document.getElementById('img_altimeter_needle');
    if(needle) needle.style.transform = 'rotate(' + angle + 'deg)';

    // Matemáticas cíclicas (Módulo 10) para el fondo: 
    // Garantiza que los dígitos siempre estén en el rango 0-9, evitando que el src de la imagen se rompa.
    let digit1 = Math.floor(altimeterValue / 10) % 10;
    let digit2 = (digit1 + 1) % 10;
    let bg = document.getElementById('img_altimeter_bg');
    if(bg) bg.src = "img/altimeter" + digit1 + digit2 + ".png";

    if (typeof updateDynamicMonitor === "function") {
        // En el monitor mostraremos el valor puro sin límite
        updateDynamicMonitor('altitude', 'Altitude', altimeterValue, 'status-neutral');
    }

    if (!isFromROS && typeof sendRealtimeData === "function") {
        sendRealtimeData('altitude', 'slider', altimeterValue, '');
    }
}

function setAltitudeFromROS(val) {
    altimeterValue = val;
    let disp = document.getElementById('val_disp_altitude');
    if(disp) disp.innerText = formatGaugeNum(altimeterValue);
    animateAltimeter(true);
}