function requestSync() {
    if (ros && ros.isConnected) {
        console.log("Solicitando persistencia de estado...");
        sendData('sync', 'system_request', 0, '');
    } else {
        // Reintento si el websocket no está listo
        setTimeout(requestSync, 1000);
    }
}

// --- BOOT INITIALIZATION ---
window.onload = function() {
    // Animación inicial con valores por defecto
    if (typeof animateSpeedometer === "function") animateSpeedometer(true); 
    if (typeof animateAltimeter === "function") animateAltimeter(true); 
    if (typeof updateBrightnessUI === "function") updateBrightnessUI(brightnessValue, brightnessAngle);
    if (typeof initVisualDials === "function") initVisualDials();

    // Solicitamos sincronización cuando todo esté cargado
    requestSync();
};