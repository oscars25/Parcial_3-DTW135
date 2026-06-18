let latitudGuardada = 0;
let longitudGuardada = 0;
let streamCamara = null;
const miWorker = new Worker('js/worker.js');

function desbloquearNivel(idSeccion) {
    document.getElementById(idSeccion).classList.remove('nivel-bloqueado');
}

function actualizarBarra(barra, porcentaje) {
    const valor = Math.max(0, Math.min(100, Math.round(porcentaje)));
    barra.style.width = valor + '%';
    barra.textContent = valor + '%';
    barra.setAttribute('aria-valuenow', valor);
}

function detenerCamaraActual() {
    if (streamCamara) {
        streamCamara.getTracks().forEach(track => track.stop());
        streamCamara = null;
    }
}

function obtenerMensajeErrorCamara(error) {
    if (!error || !error.name) {
        return "Error: no se pudo acceder a la cámara.";
    }

    switch (error.name) {
        case 'NotAllowedError':
        case 'PermissionDeniedError':
        case 'SecurityError':
            return "Error: permiso de cámara denegado. Debes permitir el acceso a la cámara para continuar.";

        case 'NotFoundError':
        case 'DevicesNotFoundError':
            return "Error: cámara no encontrada. El dispositivo no tiene cámara disponible o no fue detectada.";

        case 'NotReadableError':
        case 'TrackStartError':
            return "Error: la cámara está ocupada o no se puede leer. Cierra otras aplicaciones que estén usando la cámara.";

        case 'OverconstrainedError':
        case 'ConstraintNotSatisfiedError':
            return "Error: la cámara no cumple con la configuración solicitada.";

        case 'TypeError':
            return "Error: solicitud de cámara inválida. Recuerda ejecutar el proyecto en HTTPS o localhost.";

        default:
            return "Error: no se pudo acceder a la cámara. Detalle técnico: " + error.name;
    }
}

document.getElementById('btn-n1-ubicar').addEventListener('click', function() {
    const txtError = document.getElementById('alert-n1-error');
    const contenedorDatos = document.getElementById('wrapper-n1-datos');
    
    txtError.classList.add('d-none');
    contenedorDatos.classList.add('d-none');

    if (!navigator.geolocation) {
        txtError.textContent = "Ubicación no disponible en este dispositivo.";
        txtError.classList.remove('d-none');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function(posicion) {
            latitudGuardada = posicion.coords.latitude;
            longitudGuardada = posicion.coords.longitude;
            document.getElementById('n1-latitud').textContent = latitudGuardada;
            document.getElementById('n1-longitud').textContent = longitudGuardada;
            contenedorDatos.classList.remove('d-none');
        },
        function(error) {
            let mensaje = "";
            if (error.code === error.PERMISSION_DENIED) {
                mensaje = "Error: Permiso denegado por el usuario.";
            } else {
                mensaje = "Error: Ubicación no disponible.";
            }
            txtError.textContent = mensaje;
            txtError.classList.remove('d-none');
        }
    );
});

document.getElementById('btn-n1-avanzar').addEventListener('click', function() {
    desbloquearNivel('seccion-nivel2');
    this.classList.add('disabled');
});

document.getElementById('btn-n2-dibujar').addEventListener('click', function() {
    const canvas = document.getElementById('canvas-n2-mapa');
    canvas.classList.remove('d-none');
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(10, 10, 480, 280);

    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    for (let i = 30; i < canvas.width; i += 30) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let j = 30; j < canvas.height; j += 30) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
    }

    ctx.fillStyle = "rgba(16, 185, 129, 0.2)";
    ctx.fillRect(50, 50, 140, 90);
    ctx.fillStyle = "rgba(59, 130, 246, 0.2)";
    ctx.fillRect(300, 150, 120, 90);

    ctx.beginPath();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.moveTo(40, 240);
    ctx.lineTo(250, 240);
    ctx.lineTo(250, 110);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(250, 150, 35, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(6, 182, 212, 0.4)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(250, 150, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#ef4444";
    ctx.fill();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px monospace";
    ctx.fillText("SECTOR DE CONTROL ALFA", 60, 75);
    ctx.fillText(`NODO: [${latitudGuardada.toFixed(4)}, ${longitudGuardada.toFixed(4)}]`, 160, 210);

    document.getElementById('btn-n2-avanzar').classList.remove('d-none');
});

document.getElementById('btn-n2-avanzar').addEventListener('click', function() {
    desbloquearNivel('seccion-nivel3');
    this.classList.add('disabled');
});

document.getElementById('btn-n3-camara').addEventListener('click', function() {
    const video = document.getElementById('video-n3');
    const btnCapturar = document.getElementById('btn-n3-capturar');
    const txtError = document.getElementById('alert-n3-error');

    txtError.classList.add('d-none');
    txtError.textContent = "";

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        txtError.textContent = "Cámara no soportada en este entorno web.";
        txtError.classList.remove('d-none');
        return;
    }

    detenerCamaraActual();

    navigator.mediaDevices.getUserMedia({ video: true })
        .then(function(stream) {
            streamCamara = stream;
            video.srcObject = stream;
            video.setAttribute('playsinline', 'true');
            video.classList.remove('d-none');
            btnCapturar.classList.remove('d-none');
            video.play().catch(function() {});
        })
        .catch(function(error) {
            txtError.textContent = obtenerMensajeErrorCamara(error);
            txtError.classList.remove('d-none');
            video.classList.add('d-none');
            btnCapturar.classList.add('d-none');
        });
});

document.getElementById('btn-n3-capturar').addEventListener('click', function() {
    const btnCapturar = this;
    const video = document.getElementById('video-n3');
    const canvas = document.getElementById('canvas-n3-foto');
    const imgPreview = document.getElementById('img-n3-guardada');
    const lblTitulo = document.getElementById('titulo-n3-preview');
    const btnAvanzar = document.getElementById('btn-n3-avanzar');

    if (!video.srcObject) {
        alert("Primero debes inicializar la cámara.");
        return;
    }

    if (video.videoWidth === 0 || video.videoHeight === 0) {
        alert("La cámara aún se está cargando. Espera un momento e intenta capturar de nuevo.");
        return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataURL = canvas.toDataURL('image/png');

    try {
        localStorage.setItem('evidencia_explorador', dataURL);
    } catch(e) {
        console.warn("No se pudo guardar la imagen en localStorage:", e);
    }

    imgPreview.src = dataURL;
    imgPreview.classList.remove('d-none');
    lblTitulo.classList.remove('d-none');
    btnAvanzar.classList.remove('d-none');

    if (streamCamara) {
        streamCamara.getTracks().forEach(track => track.stop());
        streamCamara = null;
    }

    video.classList.add('d-none');

    btnCapturar.classList.add('d-none');
});

document.getElementById('btn-n3-avanzar').addEventListener('click', function() {
    desbloquearNivel('seccion-nivel4');
    this.classList.add('disabled');
});

document.getElementById('btn-n4-procesar').addEventListener('click', function() {
    const boton = this;
    const wrapperProgreso = document.getElementById('wrapper-n4-progreso');
    const barra = document.getElementById('barra-n4');
    
    boton.disabled = true;
    wrapperProgreso.classList.remove('d-none');
    document.getElementById('card-n4-resultados').classList.add('d-none');
    document.getElementById('btn-n4-avanzar').classList.add('d-none');
    actualizarBarra(barra, 0);

    const datosSimulados = [];
    
    for (let i = 0; i < 20000; i++) {
        datosSimulados.push({
            temperatura: Math.random() * (40 - 15) + 15,
            humedad: Math.random() * (90 - 30) + 30
        });
    }

    miWorker.postMessage({ tipo: 'nivel4', datos: datosSimulados });
});

document.getElementById('btn-n4-avanzar').addEventListener('click', function() {
    desbloquearNivel('seccion-nivel5');
    this.classList.add('disabled');
});

let datosGlobalesNivel5 = null;
let estadisticasGlobalesNivel5 = null;

document.getElementById('btn-5-simular').addEventListener('click', function() {
    const boton = this;
    const wrapperProgreso = document.getElementById('wrapper-n5-progreso');
    const barra = document.getElementById('barra-n5');
    
    boton.disabled = true;
    wrapperProgreso.classList.remove('d-none');
    document.getElementById('card-n5-resultados').classList.add('d-none');
    document.getElementById('btn-n5-exportar').classList.add('d-none');
    document.getElementById('alert-n5-exito').classList.add('d-none');
    actualizarBarra(barra, 0);

    const datosSimulados = [];
    
    for (let i = 0; i < 25000; i++) {
        datosSimulados.push({
            temperatura: Math.random() * (45 - (-15)) + (-15),
            humedad: Math.random() * (100 - (-10)) + (-10),
            presion: Math.random() * (1040 - (-50)) + (-50)
        });
    }
    
    for (let i = 0; i < 225000; i++) {
        datosSimulados.push({
            temperatura: Math.random() * (40 - 12) + 12,
            humedad: Math.random() * (90 - 35) + 35,
            presion: Math.random() * (1025 - 975) + 975
        });
    }

    datosGlobalesNivel5 = datosSimulados;
    miWorker.postMessage({ tipo: 'nivel5', datos: datosSimulados });
});

miWorker.onmessage = function(e) {
    const { tipo, stats, progreso } = e.data;

    if (tipo === 'progresoNivel4') {
        actualizarBarra(document.getElementById('barra-n4'), progreso);
        return;
    }

    if (tipo === 'progresoNivel5') {
        actualizarBarra(document.getElementById('barra-n5'), progreso);
        return;
    }

    if (tipo === 'resultadoNivel4') {
        actualizarBarra(document.getElementById('barra-n4'), 100);

        document.getElementById('n4-p-temp').textContent = stats.promedioTemperatura.toFixed(2);
        document.getElementById('n4-max-temp').textContent = stats.maximaTemperatura.toFixed(2);
        document.getElementById('n4-min-temp').textContent = stats.minimaTemperatura.toFixed(2);
        document.getElementById('n4-p-hum').textContent = stats.promedioHumedad.toFixed(2);
        document.getElementById('n4-max-hum').textContent = stats.maximaHumedad.toFixed(2);
        document.getElementById('n4-min-hum').textContent = stats.minimaHumedad.toFixed(2);

        document.getElementById('card-n4-resultados').classList.remove('d-none');
        document.getElementById('btn-n4-avanzar').classList.remove('d-none');
        return;
    }

    if (tipo === 'resultadoNivel5') {
        actualizarBarra(document.getElementById('barra-n5'), 100);
        estadisticasGlobalesNivel5 = stats;

        document.getElementById('n5-validos').textContent = stats.cantidadValidos.toLocaleString();
        document.getElementById('n5-promedio').textContent = stats.promedioGeneral.toFixed(2);

        const listaTemp = document.getElementById('lista-n5-temp');
        listaTemp.innerHTML = "";
        stats.top10Temperaturas.forEach(r => {
            const li = document.createElement('li');
            li.textContent = `${r.temperatura.toFixed(2)}°C (Hum: ${r.humedad.toFixed(0)}%, Pres: ${r.presion.toFixed(0)} hPa)`;
            listaTemp.appendChild(li);
        });

        const listaPres = document.getElementById('lista-n5-pres');
        listaPres.innerHTML = "";
        stats.top10Presiones.forEach(r => {
            const li = document.createElement('li');
            li.textContent = `${r.presion.toFixed(1)} hPa (Temp: ${r.temperatura.toFixed(1)}°C)`;
            listaPres.appendChild(li);
        });

        document.getElementById('card-n5-resultados').classList.remove('d-none');
        document.getElementById('btn-n5-exportar').classList.remove('d-none');
        document.getElementById('alert-n5-exito').classList.remove('d-none');
    }
};

miWorker.onerror = function(error) {
    console.error('Error en el Web Worker:', error.message);
};

document.getElementById('btn-n5-exportar').addEventListener('click', function() {
    const reporte = {
        timestamp: new Date().toISOString(),
        metadatos: {
            total_analizados: datosGlobalesNivel5.length,
            total_validos: estadisticasGlobalesNivel5.cantidadValidos,
            temperatura_media: estadisticasGlobalesNivel5.promedioGeneral
        },
        valores_criticos: {
            maximas_temperaturas: estadisticasGlobalesNivel5.top10Temperaturas,
            maximas_presiones: estadisticasGlobalesNivel5.top10Presiones
        }
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reporte, null, 4));
    const descargarNodo = document.createElement('a');
    descargarNodo.setAttribute("href", dataStr);
    descargarNodo.setAttribute("download", "reporte_cuantico_final.json");
    document.body.appendChild(descargarNodo);
    descargarNodo.click();
    descargarNodo.remove();
});