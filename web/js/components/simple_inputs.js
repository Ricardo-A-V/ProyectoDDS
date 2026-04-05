// --- SIMPLE SWITCHES & TEXT ---
function toggleLight() {
    var state = document.getElementById('chk_light').checked ? 1 : 0;
    var lbl = document.getElementById('lbl_light');
    if(lbl) lbl.innerText = state ? "ON" : "OFF";
    if(typeof sendData === "function") sendData('light', 'toggle_button', state, '');
}

function sendTextMessage() {
    var txtInput = document.getElementById('txt_input');
    if(txtInput) {
        if(typeof sendData === "function") sendData('messages', 'display', 0, txtInput.value);
    }
}