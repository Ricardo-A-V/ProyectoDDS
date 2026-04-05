// --- GLOBAL PAN & ZOOM LOGIC ---
let globalZoom = 1;
let panOffsetX = 0;
let panOffsetY = 0;
let isPanning = false;
let startPanX = 0;
let startPanY = 0;

const dashboardContainer = document.getElementById('controls_container');
const btnZoomOut = document.getElementById('btn_zoom_out');

function applyPanZoom() {
    const windowW = window.innerWidth;
    const windowH = window.innerHeight;
    
    const scaledW = dashboardContainer.offsetWidth * globalZoom;
    const scaledH = dashboardContainer.offsetHeight * globalZoom;

    // Margen de holgura para que los bordes no sean un muro seco
    // Si estamos a tamaño normal (1.0), quitamos el margen para que se sienta estático.
    const margin = globalZoom > 1.0 ? 80 : 0; 

    // LÍMITES HORIZONTALES
    if (scaledW <= windowW) {
        // Centrar automáticamente si cabe en la pantalla
        panOffsetX = (windowW - scaledW) / 2;
    } else {
        const minX = windowW - scaledW - margin;
        const maxX = margin;
        if (panOffsetX < minX) panOffsetX = minX;
        if (panOffsetX > maxX) panOffsetX = maxX;
    }

    // LÍMITES VERTICALES
    if (scaledH <= windowH) {
        // Pegar arriba si cabe en la pantalla
        panOffsetY = 0;
    } else {
        const minY = windowH - scaledH - margin;
        const maxY = margin;
        if (panOffsetY < minY) panOffsetY = minY;
        if (panOffsetY > maxY) panOffsetY = maxY;
    }

    dashboardContainer.style.transform = `translate(${panOffsetX}px, ${panOffsetY}px) scale(${globalZoom})`;
}

// Lógica unificada para el Zoom centrada en pantalla
function changeZoom(delta) {
    const oldZoom = globalZoom;
    globalZoom += delta;
    
    // Bloqueo estricto del zoom mínimo al tamaño real (1.0)
    if (globalZoom <= 1.0) globalZoom = 1.0;
    if (globalZoom > 3.0) globalZoom = 3.0; // Límite máximo de zoom

    // Gestión visual del botón de "Alejar"
    if (btnZoomOut) {
        if (globalZoom <= 1.0) {
            btnZoomOut.style.opacity = "0.3";
            btnZoomOut.style.cursor = "not-allowed";
        } else {
            btnZoomOut.style.opacity = "1";
            btnZoomOut.style.cursor = "pointer";
        }
    }

    // Magia matemática: Hace que el zoom vaya hacia el CENTRO de tu pantalla actual,
    // en lugar de enviarte hacia la esquina superior izquierda.
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    panOffsetX = centerX - (centerX - panOffsetX) * (globalZoom / oldZoom);
    panOffsetY = centerY - (centerY - panOffsetY) * (globalZoom / oldZoom);

    applyPanZoom();
}

function zoomInUI() { changeZoom(0.2); }
function zoomOutUI() { if (globalZoom > 1.0) changeZoom(-0.2); }

function resetViewUI() {
    globalZoom = 1;
    changeZoom(0); // Forzamos un refresco con valor delta 0
}

// Inicializar la vista y botones al cargar
window.addEventListener('DOMContentLoaded', resetViewUI);

// --- LÓGICA DE ARRASTRE ---
document.addEventListener('mousedown', function(e) {
    if (e.target.tagName === 'BUTTON' || 
        e.target.tagName === 'INPUT' || 
        e.target.tagName === 'IMG' || 
        e.target.closest('#status_monitor_container') || 
        e.target.closest('#panzoom_controls')) { 
        return; 
    }

    // Si estamos en tamaño normal y el contenido cabe en pantalla, bloqueamos el arrastre visual para mayor firmeza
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