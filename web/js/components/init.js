// --- BOOT INITIALIZATION ---
window.onload = function() {
    // Animación inicial con valores por defecto
    if (typeof animateSpeedometer === "function") animateSpeedometer(true); 
    if (typeof animateAltimeter === "function") animateAltimeter(true); 
    if (typeof updateBrightnessUI === "function") updateBrightnessUI(brightnessValue, brightnessAngle);
    if (typeof initVisualDials === "function") initVisualDials();

    // Iniciamos la secuencia de arranque segura (registra componentes, setea lighting y hace sync)
    if (typeof bootSequence === "function") {
        bootSequence();
    }
};