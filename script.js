// ==========================================
// CONFIGURACIÓN ADAFRUIT IO
// ==========================================
const AIO_USERNAME = "luiscarber";
const PREFIJO = "aio_";
const SECRETO = "WhsE03yIy3RleQg5q35EmHWfmUdz";
const AIO_KEY = PREFIJO + SECRETO;
const FEED_TEMP = AIO_USERNAME + "/feeds/temperatura";
const FEED_HUM = AIO_USERNAME + "/feeds/humedad";
const FEED_LUM = AIO_USERNAME + "/feeds/luminosidad";

let chartTemp, chartHum, chartLum, client;

// ==========================================
// RELOJ EN TIEMPO REAL
// ==========================================
function actualizarReloj() {
    const ahora = new Date();
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    const segundos = String(ahora.getSeconds()).padStart(2, '0');
    
    document.getElementById('reloj').textContent = `${horas}:${minutos}:${segundos}`;
    
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const fechaFormateada = ahora.toLocaleDateString('es-PE', opciones);
    document.getElementById('fecha').textContent = fechaFormateada.charAt(0).toUpperCase() + fechaFormateada.slice(1);
}

setInterval(actualizarReloj, 1000);
actualizarReloj();

// ==========================================
// CONFIGURACIÓN DE GRÁFICAS
// ==========================================
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.color = '#0096ff';

const chartConfig = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            padding: 12,
            titleFont: { size: 13, weight: '600' },
            bodyFont: { size: 12 },
            borderColor: 'rgba(0, 255, 255, 0.8)',
            borderWidth: 2,
            titleColor: '#00ffff',
            bodyColor: '#0096ff'
        }
    },
    scales: {
        y: {
            grid: { color: 'rgba(0, 150, 255, 0.2)' },
            ticks: { 
                font: { weight: '500' },
                color: '#0096ff'
            }
        },
        x: {
            grid: { display: false },
            ticks: { 
                font: { weight: '500' },
                color: '#0096ff'
            }
        }
    }
};

// ==========================================
// GRÁFICA DE TEMPERATURA
// ==========================================
const ctxTemp = document.getElementById('tempChart').getContext('2d');
chartTemp = new Chart(ctxTemp, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Temperatura (°C)',
            data: [],
            borderColor: '#00ffff',
            backgroundColor: 'rgba(0, 255, 255, 0.2)',
            borderWidth: 3,
            tension: 0.4,
            fill: true,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: '#00ffff',
            pointHoverBorderColor: '#000',
            pointHoverBorderWidth: 2
        }]
    },
    options: chartConfig
});

// ==========================================
// GRÁFICA DE HUMEDAD
// ==========================================
const ctxHum = document.getElementById('humChart').getContext('2d');
chartHum = new Chart(ctxHum, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Humedad (%)',
            data: [],
            borderColor: '#0096ff',
            backgroundColor: 'rgba(0, 150, 255, 0.2)',
            borderWidth: 3,
            tension: 0.4,
            fill: true,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: '#0096ff',
            pointHoverBorderColor: '#000',
            pointHoverBorderWidth: 2
        }]
    },
    options: chartConfig
});

// ==========================================
// GRÁFICA DE LUMINOSIDAD
// ==========================================
const ctxLum = document.getElementById('lumChart').getContext('2d');
chartLum = new Chart(ctxLum, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{
            label: 'Luminosidad',
            data: [],
            borderColor: '#00ffff',
            backgroundColor: 'rgba(0, 255, 255, 0.2)',
            borderWidth: 3,
            tension: 0.4,
            fill: true,
            pointRadius: 0,
            pointHoverRadius: 6,
            pointHoverBackgroundColor: '#00ffff',
            pointHoverBorderColor: '#000',
            pointHoverBorderWidth: 2
        }]
    },
    options: chartConfig
});

// ==========================================
// CONFIGURACIÓN PARA MEDIDORES TIPO GAUGE (SEMICÍRCULOS)
// ==========================================
const gaugeConfig = {
    responsive: true,
    maintainAspectRatio: false,
    circumference: 180,
    rotation: -90,
    cutout: '75%',
    plugins: {
        legend: { display: false },
        tooltip: { enabled: false },
        datalabels: {
            display: false
        }
    }
};

// Plugin personalizado para mostrar el valor en el centro
const centerTextPlugin = {
    id: 'centerText',
    afterDatasetsDraw(chart) {
        // Solo aplicar si el chart tiene la opción centerText configurada
        if (!chart.config.options.plugins.centerText) {
            return;
        }
        
        const { ctx, chartArea: { width, height } } = chart;
        ctx.save();
        
        const rawValue = chart.config.data.datasets[0].data[0];
        const unit = chart.config.options.plugins.centerText?.unit || '';
        
        // Convertir a número y verificar validez
        const value = Number(rawValue);
        if (value === undefined || value === null || isNaN(value)) {
            ctx.restore();
            return;
        }
        
        ctx.font = 'bold 2.5em Inter, sans-serif';
        ctx.fillStyle = '#00ffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        const text = value.toFixed(1) + unit;
        ctx.fillText(text, width / 2, height / 2 + 30);
        
        ctx.restore();
    }
};

Chart.register(centerTextPlugin);

// Medidor de Temperatura (0-100°C)
const tempPieChart = new Chart(document.getElementById('tempPieChart'), {
    type: 'doughnut',
    data: {
        labels: ['Valor', 'Restante'],
        datasets: [{
            data: [0, 100],
            backgroundColor: ['#00ffff', 'rgba(0, 150, 255, 0.1)'],
            borderWidth: 0,
            borderRadius: 10
        }]
    },
    options: {
        ...gaugeConfig,
        plugins: {
            ...gaugeConfig.plugins,
            centerText: {
                unit: '°C'
            }
        }
    }
});

// Medidor de Humedad (0-100%)
const humPieChart = new Chart(document.getElementById('humPieChart'), {
    type: 'doughnut',
    data: {
        labels: ['Valor', 'Restante'],
        datasets: [{
            data: [0, 100],
            backgroundColor: ['#0096ff', 'rgba(0, 150, 255, 0.1)'],
            borderWidth: 0,
            borderRadius: 10
        }]
    },
    options: {
        ...gaugeConfig,
        plugins: {
            ...gaugeConfig.plugins,
            centerText: {
                unit: '%'
            }
        }
    }
});

// Medidor de Luminosidad (0-1)
const lumPieChart = new Chart(document.getElementById('lumPieChart'), {
    type: 'doughnut',
    data: {
        labels: ['Valor', 'Restante'],
        datasets: [{
            data: [0, 1],
            backgroundColor: ['#00ffff', 'rgba(0, 150, 255, 0.1)'],
            borderWidth: 0,
            borderRadius: 10
        }]
    },
    options: {
        ...gaugeConfig,
        plugins: {
            ...gaugeConfig.plugins,
            centerText: {
                unit: ''
            }
        }
    }
});

// ==========================================
// CONEXIÓN MQTT
// ==========================================
function connectMQTT() {
    console.log("Conectando a Adafruit IO...");
    console.log("Usuario:", AIO_USERNAME);
    let clientID = "clientID-" + parseInt(Math.random() * 100000);
    client = new Paho.MQTT.Client("io.adafruit.com", 443, clientID);

    client.onConnectionLost = onConnectionLost;
    client.onMessageArrived = onMessageArrived;

    let options = {
        useSSL: true,
        userName: AIO_USERNAME,
        password: AIO_KEY,
        onSuccess: onConnect,
        onFailure: doFail
    };
    
    client.connect(options);
}

function onConnect() {
    console.log("¡Conectado a Adafruit IO!");
    document.getElementById('status-badge').innerHTML = '<span class="status-dot"></span>CONECTADO';
    document.getElementById('status-badge').style.background = 'rgba(0, 255, 255, 0.15)';
    document.getElementById('status-badge').style.borderColor = '#00ffff';
    document.getElementById('status-badge').style.color = '#00ffff';
    
    client.subscribe(FEED_TEMP);
    client.subscribe(FEED_HUM);
    client.subscribe(FEED_LUM);
    console.log("Suscrito a todos los feeds");
}

function doFail(e) { 
    console.log("Error de conexión:", e);
    console.log("Código de error:", e.errorCode);
    console.log("Mensaje de error:", e.errorMessage);
    
    document.getElementById('status-badge').innerHTML = '<span class="status-dot" style="background:#ff0000;box-shadow:0 0 15px #ff0000"></span>DESCONECTADO';
    document.getElementById('status-badge').style.background = 'rgba(255, 0, 0, 0.15)';
    document.getElementById('status-badge').style.borderColor = '#ff0000';
    document.getElementById('status-badge').style.color = '#ff0000';
}

function onConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log("Conexión perdida:", responseObject.errorMessage);
        document.getElementById('status-badge').innerHTML = '<span class="status-dot" style="background:#ff6600;box-shadow:0 0 15px #ff6600"></span>RECONECTANDO...';
        document.getElementById('status-badge').style.background = 'rgba(255, 102, 0, 0.15)';
        document.getElementById('status-badge').style.borderColor = '#ff6600';
        document.getElementById('status-badge').style.color = '#ff6600';
        
        // Intentar reconectar después de 3 segundos
        setTimeout(connectMQTT, 3000);
    }
}

function onMessageArrived(message) {
    let topic = message.destinationName;
    let payload = message.payloadString;
    
    console.log("Mensaje recibido:", topic, "=", payload);
    
    let now = new Date();
    let timeLabel = now.getHours() + ":" + now.getMinutes().toString().padStart(2, '0') + ":" + now.getSeconds().toString().padStart(2, '0');

    if (topic === FEED_TEMP) {
        let valor = parseFloat(payload);
        document.getElementById("temp-value").innerText = valor.toFixed(1);
        document.getElementById("temp-mini").innerText = valor.toFixed(1);
        updateSpecificChart(chartTemp, timeLabel, payload);
        
        // Actualizar medidor de temperatura (0-100°C)
        updateGauge(tempPieChart, valor, 100);
    }
    else if (topic === FEED_HUM) {
        let valor = parseFloat(payload);
        document.getElementById("hum-value").innerText = valor.toFixed(1);
        document.getElementById("hum-mini").innerText = valor.toFixed(1);
        updateSpecificChart(chartHum, timeLabel, payload);
        
        // Actualizar medidor de humedad (0-100%)
        updateGauge(humPieChart, valor, 100);
    }
    else if (topic === FEED_LUM) {
        let valor = parseFloat(payload);
        document.getElementById("lum-value").innerText = valor.toFixed(0);
        document.getElementById("lum-mini").innerText = valor.toFixed(0);
        updateSpecificChart(chartLum, timeLabel, payload);
        
        // Actualizar medidor de luminosidad (0-1)
        updateGauge(lumPieChart, valor, 1);
    }
}

// Función para actualizar los medidores tipo gauge
function updateGauge(chart, value, max) {
    const clampedValue = Math.max(0, Math.min(value, max));
    const remaining = max - clampedValue;
    chart.data.datasets[0].data = [clampedValue, remaining];
    chart.update('none');
}

function updateSpecificChart(chartInstance, label, dataPoint) {
    chartInstance.data.labels.push(label);
    chartInstance.data.datasets[0].data.push(parseFloat(dataPoint));

    if (chartInstance.data.labels.length > 20) {
        chartInstance.data.labels.shift();
        chartInstance.data.datasets[0].data.shift();
    }

    chartInstance.update('none');
}

// ==========================================
// INICIAR CONEXIÓN AL CARGAR
// ==========================================
connectMQTT();
