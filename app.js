/*
LÓGICA DE PROGRAMACIÓN:
1. Escucho el menú desplegable.
2. Extraigo los 3 datos: latitud, longitud y el nombre de la ciudad.
3. Muestro el nombre de la ciudad y la fecha de hoy.
4. Hago la llamada a la API pidiendo datos "current" (actuales) como viento y humedad, además de los "daily" (diarios).
5. Uso una maquinita traductora (función) que toma el número de clima que me da la API (ej: 0 es despejado, 61 es lluvia) y me devuelve el ícono correcto de Bootstrap y el texto en español.
6. Imprimo todo en pantalla.
*/

$(document).ready(function() {
    
    // Escucho cuando cambio de ciudad en el selector
    $('#citySelect').on('change', function() {
        
        const datosSeleccion = $(this).val();
        
        if (!datosSeleccion) {
            $('#weatherResult').addClass('d-none');
            return;
        }
        
        // Muestro la tarjeta y pongo textos de carga
        $('#weatherResult').removeClass('d-none');
        $('#weatherDesc').text('Buscando...');
        
        // Ahora divido los datos en 3 partes, ya que agregamos el nombre al HTML
        const [latitud, longitud, nombreCiudad] = datosSeleccion.split(',');
        
        // Escribo el nombre del lugar en pantalla
        $('#cityName').text(nombreCiudad);
        
        // Saco la fecha actual del computador y la formateo bonito
        const opcionesFecha = { weekday: 'long', month: 'long', day: 'numeric' };
        $('#currentDate').text(new Date().toLocaleDateString('es-CL', opcionesFecha));
        
        // Armo la nueva URL pidiendo datos actuales (viento, humedad, clima actual) y diarios
        const urlApi = `https://api.open-meteo.com/v1/forecast?latitude=${latitud}&longitude=${longitud}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
        
        fetch(urlApi)
            .then(respuesta => respuesta.json())
            .then(datos => {
                
                // --- DATOS DE HOY ---
                const tempActual = Math.round(datos.current.temperature_2m);
                const viento = datos.current.wind_speed_10m;
                const humedad = datos.current.relative_humidity_2m;
                const codigoClimaHoy = datos.current.weather_code;
                
                // Uso mi maquinita traductora para saber qué ícono y texto poner
                const climaHoy = traducirClima(codigoClimaHoy);
                
                // Pinto los datos de hoy en el HTML
                $('#todayTemp').text(tempActual);
                $('#weatherDesc').text(climaHoy.texto);
                $('#windSpeed').text(`${viento} km/h`);
                $('#humidity').text(`${humedad}%`);
                
                // Cambio las clases del ícono para que muestre el dibujo correcto
                $('#weatherIcon').attr('class', `bi ${climaHoy.icono} weather__icon-main display-1`);
                
                // --- DATOS DE MAÑANA ---
                const tempMaxManana = Math.round(datos.daily.temperature_2m_max[1]);
                const tempMinManana = Math.round(datos.daily.temperature_2m_min[1]);
                const codigoClimaManana = datos.daily.weather_code[1];
                
                const climaManana = traducirClima(codigoClimaManana);
                
                // Pinto los datos de mañana
                $('#tomorrowTemp').text(`${tempMaxManana}° / ${tempMinManana}°`);
                $('#tomorrowIcon').attr('class', `bi ${climaManana.icono} fs-2`);
            })
            .catch(error => {
                $('#weatherDesc').text('Error de conexión');
            });
    });

    // Esta es mi maquinita traductora. Recibe un número y devuelve un texto y un ícono.
    function traducirClima(codigo) {
        if (codigo === 0) return { texto: 'Despejado', icono: 'bi-sun-fill text-warning' };
        if (codigo >= 1 && codigo <= 3) return { texto: 'Nublado', icono: 'bi-cloud-sun-fill text-light' };
        if (codigo === 45 || codigo === 48) return { texto: 'Niebla', icono: 'bi-cloud-haze-fill text-secondary' };
        if (codigo >= 51 && codigo <= 67) return { texto: 'Lluvia', icono: 'bi-cloud-rain-fill text-info' };
        if (codigo >= 71 && codigo <= 77) return { texto: 'Nieve', icono: 'bi-snow text-light' };
        if (codigo >= 95) return { texto: 'Tormenta', icono: 'bi-cloud-lightning-rain-fill text-warning' };
        
        // Por si llega un código que no conozco
        return { texto: 'Desconocido', icono: 'bi-cloud-fill text-secondary' };
    }
});