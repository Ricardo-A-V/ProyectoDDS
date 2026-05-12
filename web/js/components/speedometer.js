let speedValue = 0;
let speedStep = 100; // Salto por defecto escalado para valores altos
let speedAdjustInterval = null;
let speedStepInterval = null;

function formatGaugeNum(val) {
    // Se elimina el padStart para evitar formato extraño en números negativos y miles
    return Math.floor(val).toString() + ",00";
}

function startSpeedStepAdjust(dir, e) {
    if(e) e.stopPropagation();
    adjustSpeedStep(dir);
    if(speedStepInterval) clearInterval(speedStepInterval);
    speedStepInterval = setInterval(() => adjustSpeedStep(dir), 150);
}

function stopSpeedStepAdjust() { 
    clearInterval(speedStepInterval); 
}

function adjustSpeedStep(dir) {
    speedStep += (dir * 50); // Incrementos de 50 en 50
    if (speedStep < 50) speedStep = 50; 
    if (speedStep > 1000) speedStep = 1000; // Tope máximo del configurador de saltos
    
    let disp = document.getElementById('step_disp_speed');
    if(disp) disp.innerText = formatGaugeNum(speedStep);
}

function startSpeedAdjust(dir, e) {
    if(e) e.stopPropagation();
    adjustSpeed(dir);
    if(speedAdjustInterval) clearInterval(speedAdjustInterval);
    speedAdjustInterval = setInterval(() => adjustSpeed(dir), 150);
}

function stopSpeedAdjust() { 
    clearInterval(speedAdjustInterval); 
}

function adjustSpeed(dir) {
    speedValue += (dir * speedStep);
    
    // Muros matemáticos de la escala física del reloj
    if (speedValue < -6250) speedValue = -6250; 
    if (speedValue > 6250) speedValue = 6250; 
    
    let disp = document.getElementById('val_disp_speed');
    if(disp) disp.innerText = formatGaugeNum(speedValue);
    animateSpeedometer();
}

function animateSpeedometer(isFromROS = false) {
    // LÓGICA DE BARRIDO ANALÓGICO:
    // (speedValue / 6250) da un valor entre -1.0 y 1.0.
    // Al multiplicarlo por 180, obtenemos un barrido de -180º a +180º.
    let sweepAngle = (speedValue / 6250) * 180; 
    
    // El -90 es nuestro punto cero físico (la aguja apuntando a la izquierda)
    let finalAngle = -90 + sweepAngle;

    let needle = document.getElementById('img_speed_needle');
    if(needle) needle.style.transform = 'rotate(' + finalAngle + 'deg)';

    if (typeof updateDynamicMonitor === "function") {
        updateDynamicMonitor('speed', 'Speed', speedValue, 'status-neutral');
    }

    if (!isFromROS && typeof sendRealtimeData === "function") {
        sendRealtimeData('speed', 'gauge', speedValue, '');
    }
}

function setSpeedFromROS(val) {
    speedValue = val;
    let disp = document.getElementById('val_disp_speed');
    if(disp) disp.innerText = formatGaugeNum(speedValue);
    animateSpeedometer(true);
}