// --- GLOBAL UI STATE ---
var isObserver = false;
var highlightTimeout = null;

function toggleRole() {
    isObserver = !isObserver;
    var btn = document.getElementById('btn_role');
    var container = document.getElementById('controls_container');

    if (isObserver) {
        btn.innerText = "👁️ Modo: Observador";
        btn.style.background = "#FF9800";
        container.classList.add('ui-locked');
    } else {
        btn.innerText = "✏️ Modo: Editor";
        btn.style.background = "#4CAF50";
        container.classList.remove('ui-locked');
    }
}

// --- OBSERVER HIGHLIGHT SYSTEM ---
function triggerHighlight(elementId) {
    if (!isObserver) return;

    var element = document.getElementById(elementId);
    if (!element) return;

    var highlight = document.getElementById('highlight_overlay');
    var rect = element.getBoundingClientRect();

    var centerX = rect.left + (rect.width / 2) + window.scrollX;
    var centerY = rect.top + (rect.height / 2) + window.scrollY;

    var diameter;
    if (element.classList.contains('visual-dial') || element.style.transform.includes('rotate')) {
        var scale = 1;
        var container = document.getElementById('controls_container');
        if (container) {
            scale = container.getBoundingClientRect().width / container.offsetWidth;
        }
        if (element.classList.contains('instrument-focused')) {
            scale = parseFloat(element.style.getPropertyValue('--focus-scale')) || 1.8;
        }
        diameter = Math.sqrt(Math.pow(element.offsetWidth, 2) + Math.pow(element.offsetHeight, 2)) * scale;
    } else {
        diameter = Math.sqrt(Math.pow(rect.width, 2) + Math.pow(rect.height, 2));
    }

    highlight.style.width = diameter + 'px';
    highlight.style.height = diameter + 'px';
    highlight.style.left = (centerX - (diameter / 2)) + 'px';
    highlight.style.top = (centerY - (diameter / 2)) + 'px';

    highlight.classList.add('highlight-active');

    if (highlightTimeout) clearTimeout(highlightTimeout);

    highlightTimeout = setTimeout(function() {
        highlight.classList.remove('highlight-active');
    }, 2000);
}

// --- HUD MONITOR MANAGEMENT ---
function toggleMonitor() {
    var content = document.getElementById('monitor_content');
    var btn = document.getElementById('btn_toggle_monitor');
    
    if (content.style.display === 'none' || content.style.display === '') {
        content.style.display = 'block';
        btn.innerText = '📊 Monitor de Estados ▼';
        btn.style.borderRadius = "5px 5px 0 0";
    } else {
        content.style.display = 'none';
        btn.innerText = '📊 Monitor de Estados ▲';
        btn.style.borderRadius = "5px";
    }
}

function updateDynamicMonitor(topic, friendlyName, textValue, cssClass) {
    var container = document.getElementById('monitor_content');
    if (!container) return;

    // Secciones principales y sub-paneles
    var sectionEntradaDisplay = document.getElementById('monitor_sub_entrada_display');
    var sectionEntradaButtons = document.getElementById('monitor_sub_entrada_buttons');
    var sectionEntradaClocks = document.getElementById('monitor_sub_entrada_clocks');
    var sectionSalidaDisplay = document.getElementById('monitor_sub_salida_display');
    var sectionSalidaButtons = document.getElementById('monitor_sub_salida_buttons');

    if (!sectionEntradaDisplay) {
        container.innerHTML = `
            <div class="monitor-section-title">Entrada - Display Panel</div>
            <div id="monitor_sub_entrada_display"></div>
            <div class="monitor-section-title" style="margin-top: 15px;">Entrada - Button Panel</div>
            <div id="monitor_sub_entrada_buttons"></div>
            <div class="monitor-section-title" style="margin-top: 15px;">Entrada - Clocks Panel</div>
            <div id="monitor_sub_entrada_clocks"></div>
            <div class="monitor-section-title" style="margin-top: 25px;">Salida - Display Panel</div>
            <div id="monitor_sub_salida_display"></div>
            <div class="monitor-section-title" style="margin-top: 15px;">Salida - Button Panel</div>
            <div id="monitor_sub_salida_buttons"></div>
        `;
        sectionEntradaDisplay = document.getElementById('monitor_sub_entrada_display');
        sectionEntradaButtons = document.getElementById('monitor_sub_entrada_buttons');
        sectionEntradaClocks = document.getElementById('monitor_sub_entrada_clocks');
        sectionSalidaDisplay = document.getElementById('monitor_sub_salida_display');
        sectionSalidaButtons = document.getElementById('monitor_sub_salida_buttons');
    }

    var rowId = 'monitor_row_' + topic;
    var row = document.getElementById(rowId);

    // Create the row dynamically if it doesn't exist
    if (!row) {
        row = document.createElement('div');
        row.className = 'monitor-row';
        row.id = rowId;
        // Forzamos el nombre a minúsculas
        var labelName = friendlyName.toLowerCase();
        row.innerHTML = '<span>' + labelName + ':</span> <span id="monitor_val_' + topic + '"></span>';
        
        // --- LÓGICA DE CATEGORIZACIÓN ---
        if (topic.startsWith('lt_')) {
            // Salidas de iluminación
            if (topic.includes('ind_hm_')) {
                sectionSalidaDisplay.appendChild(row);
            } else {
                sectionSalidaButtons.appendChild(row);
            }
        } else if (topic === 'disp_hm_msg') {
            // Salida de texto display
            sectionSalidaDisplay.appendChild(row);
        } else if (topic.startsWith('btn_hm_')) {
            // Entradas de botones display
            sectionEntradaDisplay.appendChild(row);
        } else if (topic.startsWith('gauge_')) {
            // Entradas de relojes
            sectionEntradaClocks.appendChild(row);
        } else {
            // Entradas de Button Panel (knob, sw, btn_sas, etc)
            sectionEntradaButtons.appendChild(row);
        }
    }
    
    var valSpan = document.getElementById('monitor_val_' + topic);
    if (valSpan) {
        valSpan.innerText = textValue;
        valSpan.className = cssClass;
    }
}

// --- FULLSCREEN FOCUS LOGIC (ZOOM) ---
function focusInstrument(element) {
    if (isObserver) return;
    if (element.classList.contains('instrument-focused')) return; 
    
    closeFocus();

    // --- NUEVO: CÁLCULO DE ESCALA DINÁMICA ---
    var windowW = window.innerWidth;
    var windowH = window.innerHeight;
    var padding = 40; // Margen de seguridad en píxeles para que no toque los bordes
    
    // Calculamos cuánto podemos multiplicar el elemento sin salirnos de la pantalla
    var scaleX = (windowW - padding) / element.offsetWidth;
    var scaleY = (windowH - padding) / element.offsetHeight;
    
    // Elegimos el valor más restrictivo para evitar desbordes
    var perfectScale = Math.min(scaleX, scaleY);
    
    // Limitamos el máximo a 1.8 para que los relojes pequeños no se vuelvan colosales
    if (perfectScale > 1.8) {
        perfectScale = 1.8;
    }
    
    // Inyectamos la escala matemáticamente calculada en el CSS del elemento
    element.style.setProperty('--focus-scale', perfectScale);
    // -----------------------------------------

    // 1. Create a "Ghost Clone" to maintain the CSS grid layout
    var clone = element.cloneNode(true);
    
    var originalInputs = element.querySelectorAll('input');
    var clonedInputs = clone.querySelectorAll('input');
    originalInputs.forEach((input, index) => {
        if (input.type === 'checkbox') clonedInputs[index].checked = input.checked;
        else clonedInputs[index].value = input.value;
    });

    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    clone.classList.add('ghost-clone'); 
    
    clone.style.pointerEvents = 'none'; 
    clone.style.opacity = '0.5'; 
    
    // Insertamos el clon en el grid para guardar el sitio
    element.parentNode.insertBefore(clone, element);

    // 2. EXTRAEMOS EL ORIGINAL AL BODY 
    // Esto rompe la "cárcel" del transform del panzoom y lo pone por encima de la capa negra
    document.body.appendChild(element);

    element.classList.add('instrument-focused');
    document.body.classList.add('focus-mode');

    // Dynamic close button injection
    var closeBtn = document.createElement('button');
    closeBtn.innerHTML = "✖";
    closeBtn.className = "btn-close-zoom";
    closeBtn.ondblclick = function(e) { e.stopPropagation(); };
    closeBtn.onclick = function(e) {
        e.stopPropagation(); 
        closeFocus(); 
    };
    element.appendChild(closeBtn);
}

function closeFocus() {
    var element = document.querySelector('.instrument-focused');
    if (!element) return; 
    
    element.classList.remove('instrument-focused');
    document.body.classList.remove('focus-mode');
    
    var closeBtn = element.querySelector('.btn-close-zoom');
    if (closeBtn) closeBtn.remove();
    
    var clone = document.querySelector('.ghost-clone');
    if (clone) {
        // 3. DEVOLVEMOS EL ORIGINAL A SU SITIO EN EL GRID
        clone.parentNode.insertBefore(element, clone);
        clone.remove();
    }
}

document.addEventListener('keydown', function(event) {
    if (event.key === "Escape") closeFocus();
});

// --- SAFE BOOT: DATA EXTRACTION & SYNC ---
async function bootSequence() {
    // Wait for ROS connection
    while (typeof ros === 'undefined' || !ros.isConnected) {
        await new Promise(r => setTimeout(r, 100));
    }

    // Wait a bit for ROS 2 subscriptions (via rosbridge) to settle
    await new Promise(r => setTimeout(r, 500));

    var components = document.querySelectorAll('.ros-component, .static-indicator');
    
    // 1. Register all components sequentially with a tiny delay to prevent flooding
    for (let i = 0; i < components.length; i++) {
        var comp = components[i];
        var topic = comp.getAttribute('data-topic');
        var type = comp.getAttribute('data-type');
        if (!topic || !type) continue;

        var intVal = 0;
        var textVal = '';

        if (comp.type === 'checkbox') {
            intVal = comp.checked ? 1 : 0;
        } else if (comp.type === 'range') {
            intVal = parseInt(comp.value) || 0;
        } else if (comp.hasAttribute('data-global-var')) {
            var varName = comp.getAttribute('data-global-var');
            intVal = window[varName] || 0; 
        } else if (comp.hasAttribute('data-fixed')) {
            intVal = parseInt(comp.getAttribute('data-fixed'));
        } else if (topic === 'disp_hm_msg') {
            // Capturamos el texto inicial (Helicóptero) para que aparezca en el monitor
            var displayElem = document.querySelector('.virtual-display-text');
            textVal = displayElem ? displayElem.innerHTML : 'Sistema Listo';
        }
        
        if (typeof sendData === "function") {
            sendData(topic, 'register_' + type, intVal, textVal);
            await new Promise(r => setTimeout(r, 20)); // 20ms stagger

            // Para los elementos que tienen luz de observador, registramos también su versión 'lt_'
            if ((topic.startsWith('btn_sas_') || topic.endsWith('_bite') || topic.startsWith('ind_hm_')) && topic !== 'btn_lcp_test') {
                sendData('lt_' + topic, 'register_observer_light', 0, '');
                await new Promise(r => setTimeout(r, 20)); // 20ms stagger
            }
        }
    }

    // 2. Finally, request sync from the server
    if (typeof sendData === "function") {
        console.log("Solicitando persistencia de estado...");
        sendData('sync', 'system_request', 0, '');
    }
}