self.onmessage = function(e) {
    const { tipo, datos } = e.data;

    if (tipo === 'nivel4') {
        procesarNivel4(datos);
    }
    if (tipo === 'nivel5') {
        procesarNivel5(datos);
    }
};

function procesarNivel4(datos) {
        let totalTemp = 0;
        let totalHum = 0;
        let maxTemp = -Infinity;
        let minTemp = Infinity;
        let maxHum = -Infinity;
        let minHum = Infinity;
        
        const totalRegistros = datos.length;
        const tamanoBloque = 1000;
        let indice = 0;
        let ultimoProgresoReportado = -1;

        function procesarBloque() {
            const limite = Math.min(indice + tamanoBloque, totalRegistros);

            for (; indice < limite; indice++) {
                const registro = datos[indice];
                totalTemp += registro.temperatura;
                totalHum += registro.humedad;

                if (registro.temperatura > maxTemp) maxTemp = registro.temperatura;
                if (registro.temperatura < minTemp) minTemp = registro.temperatura;
                if (registro.humedad > maxHum) maxHum = registro.humedad;
                if (registro.humedad < minHum) minHum = registro.humedad;
            }

            const progreso = Math.round((indice / totalRegistros) * 100);
            if (progreso !== ultimoProgresoReportado) {
                ultimoProgresoReportado = progreso;
                self.postMessage({ tipo: 'progresoNivel4', progreso: progreso });
            }

            if (indice < totalRegistros) {
                setTimeout(procesarBloque, 0);
                return;
            }

            self.postMessage({
                tipo: 'resultadoNivel4',
                stats: {
                    promedioTemperatura: totalTemp / totalRegistros,
                    promedioHumedad: totalHum / totalRegistros,
                    maximaTemperatura: maxTemp,
                    minimaTemperatura: minTemp,
                    maximaHumedad: maxHum,
                    minimaHumedad: minHum
                }
            });
        }

        self.postMessage({ tipo: 'progresoNivel4', progreso: 0 });
        procesarBloque();
}

function procesarNivel5(datos) {
    const validos = [];
    let totalTemp = 0;
    
    const totalRegistros = datos.length;
    const tamanoBloque = 5000;
    let indice = 0;
    let ultimoProgresoReportado = -1;

    function procesarBloque() {
        const limite = Math.min(indice + tamanoBloque, totalRegistros);

        for (; indice < limite; indice++) {
            const registro = datos[indice];

            if (registro.temperatura >= 0 && registro.humedad >= 0 && registro.presion >= 0) {
                validos.push(registro);
                totalTemp += registro.temperatura;
            }

        }

        const progreso = Math.round((indice / totalRegistros) * 100);
        if (progreso !== ultimoProgresoReportado) {
            ultimoProgresoReportado = progreso;
            self.postMessage({ tipo: 'progresoNivel5', progreso: progreso });
        }

        if (indice < totalRegistros) {
            setTimeout(procesarBloque, 0);
            return;
        }

        const cantidadValidos = validos.length;
        const cantidadInvalidos = totalRegistros - cantidadValidos;
        const promedioGeneral = cantidadValidos > 0 ? totalTemp / cantidadValidos : 0;

        const tempOrdenada = [...validos].sort((a, b) => b.temperatura - a.temperatura);
        const top10Temp = tempOrdenada.slice(0, 10);

        const presOrdenada = [...validos].sort((a, b) => b.presion - a.presion);
        const top10Pres = presOrdenada.slice(0, 10);
        
        self.postMessage({
            tipo: 'resultadoNivel5',
            stats: {
                cantidadValidos: cantidadValidos,
                cantidadInvalidos: cantidadInvalidos,
                promedioGeneral: promedioGeneral,
                top10Temperaturas: top10Temp,
                top10Presiones: top10Pres
            }
        });
    }

    self.postMessage({ tipo: 'progresoNivel5', progreso: 0 });
    procesarBloque();
    
};