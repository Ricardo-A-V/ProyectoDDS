// --- MOTOR DE CÁMARA 2D (PAN & ZOOM) ---
let globalZoom = 1;
let panOffsetX = 0;
let panOffsetY = 0;
let isPanning = false;
let startPanX = 0;
let startPanY = 0;

const dashboardContainer = document.getElementById('controls_container');
const btnZoomOut = document.getElementById('btn_zoom_out');

// --- BLINDAJE DE CSS ---
if (dashboardContainer) {
    dashboardContainer.style.position = 'absolute';
    dashboardContainer.style.top = '0';
    dashboardContainer.style.left = '0';
    dashboardContainer.style.width = 'max-content';
    dashboardContainer.style.transformOrigin = '0 0'; 
}

// 1. Calcula límites y aplica transformación
function applyPanZoom() {
    const windowW = window.innerWidth;
    const windowH = window.innerHeight;
    
    // Tamaño real de la interfaz tras aplicar la lupa
    const scaledW = dashboardContainer.offsetWidth * globalZoom;
    const scaledH = dashboardContainer.offsetHeight * globalZoom;

    // --- MARGEN DE HOLGURA (OVERSCROLL) ---
    // Aumentado a 250px para permitir desplazarse más allá de los bordes.
    // Cámbialo aquí si necesitas más o menos espacio libre.
    const margenArrastre = 250; 

    // LÍMITES HORIZONTALES
    if (scaledW <= windowW) {
        panOffsetX = (windowW - scaledW) / 2; 
    } else {
        const minX = windowW - scaledW - margenArrastre;
        const maxX = margenArrastre;
        if (panOffsetX < minX) panOffsetX = minX;
        if (panOffsetX > maxX) panOffsetX = maxX;
    }

    // LÍMITES VERTICALES
    if (scaledH <= windowH) {
        panOffsetY = (windowH - scaledH) / 2;
    } else {
        const minY = windowH - scaledH - margenArrastre;
        const maxY = margenArrastre;
        if (panOffsetY < minY) panOffsetY = minY;
        if (panOffsetY > maxY) panOffsetY = maxY;
    }

    dashboardContainer.style.transform = `translate(${panOffsetX}px, ${panOffsetY}px) scale(${globalZoom})`;
}

// 2. Lógica de Zoom hacia el centro del monitor
function changeZoom(delta) {
    const oldZoom = globalZoom;
    globalZoom += delta;
    
    if (globalZoom <= 1.0) globalZoom = 1.0;
    if (globalZoom > 3.0) globalZoom = 3.0;

    if (btnZoomOut) {
        btnZoomOut.style.opacity = globalZoom <= 1.0 ? "0.3" : "1";
        btnZoomOut.style.cursor = globalZoom <= 1.0 ? "not-allowed" : "pointer";
    }

    if (globalZoom === oldZoom) return; 

    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    panOffsetX = centerX - (centerX - panOffsetX) * (globalZoom / oldZoom);
    panOffsetY = centerY - (centerY - panOffsetY) * (globalZoom / oldZoom);

    applyPanZoom();
}

function zoomInUI() { changeZoom(0.2); }
function zoomOutUI() { changeZoom(-0.2); }

function resetViewUI() {
    globalZoom = 1;
    dashboardContainer.style.transition = 'transform 0.2s ease-out';
    if (btnZoomOut) {
        btnZoomOut.style.opacity = "0.3";
        btnZoomOut.style.cursor = "not-allowed";
    }
    applyPanZoom();
}

window.addEventListener('DOMContentLoaded', resetViewUI);
window.addEventListener('resize', () => {
    dashboardContainer.style.transition = 'none';
    applyPanZoom();
});

// 3. Lógica de Arrastre Fluido
document.addEventListener('mousedown', function(e) {
    if (e.target.closest('button, input, .switch, .hvac-img, .dial-img, .gauge-controls, #status_monitor_container, #panzoom_controls')) { 
        return; 
    }

    const scaledW = dashboardContainer.offsetWidth * globalZoom;
    const scaledH = dashboardContainer.offsetHeight * globalZoom;
    
    if (globalZoom === 1.0 && scaledW <= window.innerWidth && scaledH <= window.innerHeight) {
        return;
    }

    isPanning = true;
    startPanX = e.clientX - panOffsetX;
    startPanY = e.clientY - panOffsetY;
    
    document.body.classList.add('is-panning');
    dashboardContainer.style.transition = 'none'; 
});

document.addEventListener('mousemove', function(e) {
    if (!isPanning) return;
    panOffsetX = e.clientX - startPanX;
    panOffsetY = e.clientY - startPanY;
    applyPanZoom(); 
});

document.addEventListener('mouseup', stopPanning);
document.addEventListener('mouseleave', stopPanning);

function stopPanning() {
    if (isPanning) {
        isPanning = false;
        document.body.classList.remove('is-panning');
        dashboardContainer.style.transition = 'transform 0.2s ease-out'; 
    }
}