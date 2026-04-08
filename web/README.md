# Guía de Inicio - Panel de Control ROS 2

Sigue estos pasos para iniciar la cabina virtual.

## Cómo abrir la aplicación

1. **Inicia Docker:** Asegúrate de tener **Docker Desktop** abierto y ejecutándose en segundo plano en tu ordenador.
2. **Ejecuta el Launcher:** Haz doble clic en el archivo `Launcher` (el script `.bat` o `.sh` incluido en esta carpeta). Esto levantará el servidor interno y abrirá la interfaz web automáticamente.

---

## ⚠️ Avisos Importantes

- **Descarga inicial:** Si es la primera vez que ejecutas este programa, la terminal tardará varios minutos en arrancar. Esto es completamente normal, ya que tu ordenador necesita descargar la imagen de Docker con todo el sistema ROS 2 desde la nube. Las siguientes veces arrancará en segundos.
- **Estado "Desconectado":** Si al abrirse la interfaz web en tu navegador ves que el indicador marca "Desconectado...", no te preocupes. El servidor de comunicaciones a veces tarda un par de segundos extra en estabilizarse. Simplemente espera unos 5 segundos y refresca la página (F5) para que se sincronice correctamente.
