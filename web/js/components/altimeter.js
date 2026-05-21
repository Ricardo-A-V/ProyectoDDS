// --- ALTIMETER LOGIC ---
let altimeterStep = 10;
let altimeterValue = 0;
let altimeterStepInterval = null;
let altimeterAdjustInterval = null;

function startAltimeterStepAdjust(dir, e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    adjustAltimeterStep(dir);
    if(altimeterStepInterval) clearInterval(altimeterStepInterval);
    altimeterStepInterval = setInterval(() => adjustAltimeterStep(dir), 150);
}

function stopAltimeterStepAdjust() {
    clearInterval(altimeterStepInterval);
}

function adjustAltimeterStep(dir) {
    altimeterStep += (dir * 10);
    if (altimeterStep < 10) altimeterStep = 10;
    if (altimeterStep > 1000) altimeterStep = 1000;
    var disp = document.getElementById('step_disp_altitude');
    if(disp) disp.innerText = formatInstrumentNumber(altimeterStep);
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
    if(disp) disp.innerText = formatInstrumentNumber(altimeterValue);
    animateAltimeter();
}

function animateAltimeter(isFromROS = false) {
    let sweepAngle = (altimeterValue / 1000) * 360;
    let needle = document.getElementById('img_altimeter_needle');
    if(needle) needle.style.transform = 'rotate(' + sweepAngle + 'deg)';

    // LÓGICA DEL TAMBOR NUMÉRICO (CARRUSEL)
    // Cada dígito mide 40px. El carrete tiene 10 dígitos (0-9) + 0 final (440px total).
    // Para completar un ciclo de 1000 pies, el carrete debe moverse 10 dígitos (400px).
    let reel = document.getElementById('altimeter_drum_reel');
    if (reel) {
        // Altura de un solo dígito
        let digitHeight = 40; 
        // Calculamos cuánto del ciclo de 1000 se ha completado (0.0 a 1.0)
        let ratio = (altimeterValue % 1000) / 1500;
        // El desplazamiento total para 1000 pies es exactamente el espacio de 10 dígitos
        let offset = ratio * (digitHeight * 10);
        reel.style.transform = 'translateY(-' + offset + 'px)';
    }

    if (typeof updateDynamicMonitor === "function") {
        updateDynamicMonitor('gauge_alt', 'Gauge_alt', altimeterValue, 'status-neutral');
    }

    if (!isFromROS && typeof sendData === "function") {
        sendData('gauge_alt', 'gauge', altimeterValue, '');
    }

    if (typeof currentTextIndex !== 'undefined' && typeof displayTexts !== 'undefined') {
        if (typeof displayTexts[currentTextIndex] === 'function') {
            cycleDisplayText(0, true);
        }
    }
}

function setAltitudeFromROS(val) {
    altimeterValue = parseFloat(val) || 0;
    let disp = document.getElementById('val_disp_altitude');
    if(disp) disp.innerText = formatInstrumentNumber(altimeterValue);
    animateAltimeter(true);
}