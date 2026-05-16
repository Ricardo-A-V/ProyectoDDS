function handleCrossMouseDown(event, containerId, isH) {
    var container = document.getElementById(containerId);
    var stick = container.querySelector('.cross-stick, .crossh-stick');
    var topic = container.getAttribute('data-topic');
    
    if (!container || !stick) return;

    var rect = container.getBoundingClientRect();
    
    // Si el zoom está activado o la escala de la pantalla no es 1, 
    // clientX/clientY podrían no mapear 1:1, pero como es relativo al contenedor
    //getBoundingClientRect() nos da el tamaño real renderizado.
    var centerX = rect.width / 2;
    var centerY = rect.height / 2;
    
    var clickX = event.clientX - rect.left;
    var clickY = event.clientY - rect.top;
    
    var dx = clickX - centerX;
    var dy = clickY - centerY;
    
    var distance = Math.sqrt(dx*dx + dy*dy);
    var centerThreshold = rect.width * 0.25; // 25% del ancho se considera el centro
    
    var moveX = 0;
    var moveY = 0;
    var scale = 1;
    var direction = "center";
    var intValue = 0; // 0: center, 1: left, 2: right, 3: up, 4: down
    
    var shiftAmount = 15; // Píxeles a mover el stick
    
    if (distance < centerThreshold) {
        // Pulsación en el centro
        scale = 0.85;
        direction = "center";
        intValue = 0;
    } else {
        if (isH) {
            // Solo Izquierda/Derecha para CROSSH
            if (dx < 0) {
                moveX = -shiftAmount;
                direction = "left";
                intValue = 1;
            } else {
                moveX = shiftAmount;
                direction = "right";
                intValue = 2;
            }
        } else {
            // Arriba/Abajo/Izquierda/Derecha para CROSS
            if (Math.abs(dx) > Math.abs(dy)) {
                // Eje Horizontal dominante
                if (dx < 0) {
                    moveX = -shiftAmount;
                    direction = "left";
                    intValue = 1;
                } else {
                    moveX = shiftAmount;
                    direction = "right";
                    intValue = 2;
                }
            } else {
                // Eje Vertical dominante
                if (dy < 0) {
                    moveY = -shiftAmount;
                    direction = "up";
                    intValue = 3;
                } else {
                    moveY = shiftAmount;
                    direction = "down";
                    intValue = 4;
                }
            }
        }
    }
    
    // Aplicamos el movimiento visual
    stick.style.transform = `translate(${moveX}px, ${moveY}px) scale(${scale})`;
    
    // Enviamos el dato a ROS
    if (typeof sendData === "function") {
        sendData(topic, 'joystick', intValue, direction);
    }
}

function handleCrossMouseUp(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;
    
    var stick = container.querySelector('.cross-stick, .crossh-stick');
    var topic = container.getAttribute('data-topic');
    
    // Si el stick ya está en su posición original, ignoramos el evento (evita spam al hacer hover)
    if (stick && stick.style.transform === 'translate(0px, 0px) scale(1)') return;

    if (stick) {
        // Devolvemos el stick al centro y tamaño original
        stick.style.transform = `translate(0px, 0px) scale(1)`;
    }
    
    // Informamos a ROS que se ha soltado el control
    if (typeof sendData === "function") {
        sendData(topic, 'joystick', -1, 'released');
    }
}