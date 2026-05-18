// --- DYNAMIC COCKPIT ILLUMINATION ---
var currentLightingSwitchState = 0; // 0=OFF, 1=POS1, 2=POS2
var currentLightingDialValue = 0;   // 0-100

function refreshGreenLighting() {
    var imgGreen = document.getElementById('img_green_lighting');
    var imgNight = document.getElementById('img_night_lighting');
    var dimmer = document.getElementById('master_dimmer_overlay');
    
    // Capas nocturnas de los joysticks
    var crossNight = document.getElementById('cross_base_night');
    var crosshNight = document.getElementById('crossh_base_night');
    
    if (!imgGreen || !imgNight || !dimmer) return;

    // 1. LÓGICA NIGHT LIGHTING (Posiciones 1 y 2)
    var isNightActive = (currentLightingSwitchState === 1 || currentLightingSwitchState === 2);
    var nightOpacity = isNightActive ? 1 : 0;
    
    imgNight.style.opacity = nightOpacity;
    if (crossNight) crossNight.style.opacity = nightOpacity;
    if (crosshNight) crosshNight.style.opacity = nightOpacity;

    // 2. LÓGICA GREEN LIGHTING (Posición 1 o 2, regulado por Dial)
    if (currentLightingSwitchState === 1 || currentLightingSwitchState === 2) {
        imgGreen.style.opacity = currentLightingDialValue / 100;
    } else {
        imgGreen.style.opacity = 0;
    }

    // 3. LÓGICA DEL FILTRO MASTER (Posición 2 únicamente)
    if (currentLightingSwitchState === 2) {
        dimmer.style.opacity = 0.4;
    } else {
        dimmer.style.opacity = 0;
    }
}

// Inyectamos la lógica en los manejadores globales
function updateLightingState(type, value) {
    if (type === 'switch') {
        currentLightingSwitchState = parseInt(value);
    } else if (type === 'dial') {
        currentLightingDialValue = parseInt(value);
    }
    refreshGreenLighting();
}
