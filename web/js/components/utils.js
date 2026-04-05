// --- THROTTLING SYSTEM ---
function throttle(func, limit) {
    var inThrottle;
    return function() {
        var args = arguments;
        var context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(function() {
                inThrottle = false;
            }, limit);
        }
    }
}

var sendRealtimeData = throttle(function(name, type, intValue, textValue) {
    if(typeof sendData === "function") sendData(name, type, intValue, textValue);
}, 100);