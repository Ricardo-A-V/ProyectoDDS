// --- SPEEDOMETER (VOLUME) LOGIC ---
let volumeValue = 50;
let volumeStep = 1;
let volumeAdjustInterval = null;
let volumeStepInterval = null;

function formatGaugeNum(val) {
    return Math.floor(val).toString().padStart(2, '0') + ",00";
}

// -- ADJUST STEP MAGNITUDE --
function startVolumeStepAdjust(dir, e) {
    if(e) e.stopPropagation();
    adjustVolumeStep(dir);
    if(volumeStepInterval) clearInterval(volumeStepInterval);
    volumeStepInterval = setInterval(() => adjustVolumeStep(dir), 150);
}

function stopVolumeStepAdjust() {
    if (volumeStepInterval) clearInterval(volumeStepInterval);
}

function adjustVolumeStep(dir) {
    volumeStep += dir;
    if (volumeStep < 1) volumeStep = 1; 
    if (volumeStep > 100) volumeStep = 100; 
    
    let disp = document.getElementById('step_disp_volume');
    if(disp) disp.innerText = formatGaugeNum(volumeStep);
}

// -- ADJUST ACTUAL VALUE --
function startVolumeAdjust(dir, e) {
    if(e) e.stopPropagation();
    adjustVolume(dir);
    if(volumeAdjustInterval) clearInterval(volumeAdjustInterval);
    volumeAdjustInterval = setInterval(() => adjustVolume(dir), 150);
}

function stopVolumeAdjust() {
    if (volumeAdjustInterval) clearInterval(volumeAdjustInterval);
}

function adjustVolume(dir) {
    volumeValue += dir * volumeStep;
    if (volumeValue < 0) volumeValue = 0;
    if (volumeValue > 100) volumeValue = 100;
    
    let disp = document.getElementById('val_disp_volume');
    if(disp) disp.innerText = formatGaugeNum(volumeValue);
    
    animateSpeedometer();
}

function animateSpeedometer(isFromROS = false) {
    let angle = (volumeValue / 100) * 360;
    let needle = document.getElementById('img_speed_needle');
    if(needle) needle.style.transform = 'rotate(' + angle + 'deg)';
    
    if (typeof updateDynamicMonitor === "function") {
        updateDynamicMonitor('volume', 'Volume', volumeValue + '%', 'status-neutral');
    }

    if (!isFromROS && typeof sendRealtimeData === "function") {
        sendRealtimeData('volume', 'dial', volumeValue, '');
    }
}

function setVolumeFromROS(val) {
    volumeValue = val;
    let disp = document.getElementById('val_disp_volume');
    if(disp) disp.innerText = formatGaugeNum(volumeValue);
    animateSpeedometer(true);
}