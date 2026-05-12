// --- BOOT INITIALIZATION ---
window.onload = function() {
    animateSpeedometer(true); 
    animateAltimeter(true); 
    updateBrightnessUI(brightnessValue, brightnessAngle);
    if (typeof initVisualDials === "function") initVisualDials();
};