let speedValue = 0;
let speedStep = 100;
let speedAdjustInterval = null;
let speedStepInterval = null;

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
    speedStep += (dir * 50);
    if (speedStep < 50) speedStep = 50; 
    if (speedStep > 1000) speedStep = 1000; 
    let disp = document.getElementById('step_disp_speed');
    if(disp) disp.innerText = formatInstrumentNumber(speedStep);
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
    if (speedValue < -6250) speedValue = -6250; 
    if (speedValue > 6250) speedValue = 6250; 
    
    let disp = document.getElementById('val_disp_speed');
    if(disp) disp.innerText = formatInstrumentNumber(speedValue);
    animateSpeedometer();
}

function animateSpeedometer(isFromROS = false) {
    let sweepAngle = (speedValue / 6250) * 180; 
    let finalAngle = -90 + sweepAngle;

    let needle = document.getElementById('img_speed_needle');
    if(needle) needle.style.transform = 'rotate(' + finalAngle + 'deg)';

    if (typeof updateDynamicMonitor === "function") {
        updateDynamicMonitor('gauge_vsi', 'Gauge_vsi', speedValue, 'status-neutral');
    }

    if (!isFromROS && typeof sendData === "function") {
        sendData('gauge_vsi', 'gauge', speedValue, '');
    }

    if (typeof currentTextIndex !== 'undefined' && typeof displayTexts !== 'undefined') {
        if (typeof displayTexts[currentTextIndex] === 'function') {
            cycleDisplayText(0, true);
        }
    }
}

function setSpeedFromROS(val) {
    speedValue = parseFloat(val) || 0;
    let disp = document.getElementById('val_disp_speed');
    if(disp) disp.innerText = formatInstrumentNumber(speedValue);
    animateSpeedometer(true);
}