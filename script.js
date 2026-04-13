// ===== ИСПРАВЛЕННАЯ ВЕРСИЯ: PDF, ГЕОЛОКАЦИЯ, ГОЛОС =====

let currentMap = null;
let tempChart = null;
let jsPDFLib = null;

// ========== PDF ЧЕРЕЗ PRINT (РАБОТАЕТ С РУССКИМ) ==========
async function exportToPDF(cityData) {
    showToast('📄 Подготовка PDF...', 'info');
    
    // Создаём временный HTML для печати
    const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <title>Weatherly - Отчет о погоде</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
                font-family: 'Segoe UI', 'Arial', sans-serif;
                padding: 40px;
                background: #1a1a2e;
                min-height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
            }
            .report {
                max-width: 550px;
                width: 100%;
                background: linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.2));
                backdrop-filter: blur(10px);
                border-radius: 30px;
                padding: 35px;
                border: 1px solid rgba(255,255,255,0.1);
                color: white;
            }
            h1 { 
                text-align: center; 
                font-size: 28px; 
                background: linear-gradient(135deg, #8b5cf6, #ec4899);
                -webkit-background-clip: text;
                background-clip: text;
                color: transparent;
                margin-bottom: 20px;
            }
            .city { 
                font-size: 32px; 
                font-weight: bold; 
                text-align: center;
                margin: 20px 0 10px;
            }
            .temp { 
                font-size: 64px; 
                font-weight: bold; 
                text-align: center;
                margin: 20px 0;
            }
            .desc { 
                font-size: 20px; 
                text-align: center;
                margin: 15px 0;
                background: rgba(255,255,255,0.1);
                padding: 10px;
                border-radius: 30px;
            }
            .details { 
                margin-top: 30px;
                background: rgba(255,255,255,0.05);
                padding: 20px;
                border-radius: 20px;
            }
            .detail { 
                margin: 12px 0; 
                font-size: 14px;
                display: flex;
                justify-content: space-between;
                border-bottom: 1px solid rgba(255,255,255,0.1);
                padding-bottom: 8px;
            }
            .detail-label { opacity: 0.7; }
            .detail-value { font-weight: bold; color: #8b5cf6; }
            .footer { 
                margin-top: 40px; 
                font-size: 10px; 
                color: #888; 
                text-align: center;
                border-top: 1px solid rgba(255,255,255,0.1);
                padding-top: 20px;
            }
            @media print {
                body { background: white; padding: 0; }
                .report { background: white; color: black; border: 1px solid #ddd; }
                h1 { background: linear-gradient(135deg, #8b5cf6, #ec4899); -webkit-background-clip: text; background-clip: text; color: transparent; }
                .detail-value { color: #8b5cf6; }
            }
        </style>
    </head>
    <body>
        <div class="report">
            <h1>🌤️ Weatherly</h1>
            <div class="city">${cityData.name}</div>
            <div class="temp">${cityData.temp}°C</div>
            <div class="desc">${cityData.description}</div>
            <div class="details">
                <div class="detail">
                    <span class="detail-label">💧 Влажность</span>
                    <span class="detail-value">${cityData.humidity}</span>
                </div>
                <div class="detail">
                    <span class="detail-label">💨 Ветер</span>
                    <span class="detail-value">${cityData.wind} км/ч</span>
                </div>
                <div class="detail">
                    <span class="detail-label">🌡️ Давление</span>
                    <span class="detail-value">${cityData.pressure} мм рт. ст.</span>
                </div>
                <div class="detail">
                    <span class="detail-label">🌫️ Качество воздуха</span>
                    <span class="detail-value">${cityData.airQuality}</span>
                </div>
                <div class="detail">
                    <span class="detail-label">🌅 Восход</span>
                    <span class="detail-value">${cityData.sunrise}</span>
                </div>
                <div class="detail">
                    <span class="detail-label">🌇 Закат</span>
                    <span class="detail-value">${cityData.sunset}</span>
                </div>
            </div>
            <div class="footer">
                Отчет сгенерирован Weatherly<br>
                Колледжный проект 2026<br>
                ${new Date().toLocaleString('ru-RU')}
            </div>
        </div>
    </body>
    </html>
    `;
    
    // Открываем окно печати
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    
    setTimeout(() => {
        printWindow.print();
        showToast('✅ PDF отправлен на печать!', 'success');
    }, 500);
}

// Заглушка для loadJSPDF (чтобы не было ошибок)
function loadJSPDF() {
    return Promise.resolve();
}

// ========== ТОСТ-УВЕДОМЛЕНИЯ ==========
function showToast(message, type = 'info') {
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.style.cssText = 'position:fixed; bottom:20px; right:20px; z-index:9999; display:flex; flex-direction:column; gap:10px;';
        document.body.appendChild(toastContainer);
    }
    
    const toast = document.createElement('div');
    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
    toast.innerHTML = `${icon} ${message}`;
    toast.style.cssText = `
        background: rgba(0,0,0,0.85); backdrop-filter: blur(10px);
        color: white; padding: 12px 20px; border-radius: 30px;
        font-size: 0.9rem; animation: slideInRight 0.3s ease;
        border-left: 4px solid ${type === 'success' ? '#50c878' : type === 'error' ? '#ff6b6b' : '#8b5cf6'};
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        font-family: 'Inter', sans-serif;
        z-index: 10000;
    `;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ========== ГЕОЛОКАЦИЯ ==========
function getLocationWeather() {
    if (!navigator.geolocation) {
        showToast('Геолокация не поддерживается браузером', 'error');
        return;
    }
    
    showToast('Определение местоположения...', 'info');
    document.getElementById('weatherResult').innerHTML = '<div class="loading"><div class="spinner"></div><div class="pulse-text">Определение местоположения...</div></div>';
    
    navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        try {
            // Обратный геокодинг через OpenMeteo
            const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`);
            await response.json();
            
            // Получаем название города через Nominatim (без OSM упоминания)
            const geoResponse = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=ru`);
            const geoData = await geoResponse.json();
            const cityName = geoData.address?.city || geoData.address?.town || geoData.address?.village || 'Ваш город';
            
            document.getElementById('cityInput').value = cityName;
            await getWeather(cityName);
            showToast(`Город определен: ${cityName}`, 'success');
        } catch (error) {
            console.error(error);
            document.getElementById('weatherResult').innerHTML = '<div class="error">❌ Не удалось определить город</div>';
            showToast('Не удалось определить город', 'error');
        }
    }, (error) => {
        console.error(error);
        let errorMsg = 'Ошибка геолокации';
        if (error.code === 1) errorMsg = 'Доступ к геолокации запрещен. Разрешите доступ в настройках браузера.';
        if (error.code === 2) errorMsg = 'Не удалось определить местоположение';
        document.getElementById('weatherResult').innerHTML = `<div class="error">❌ ${errorMsg}</div>`;
        showToast(errorMsg, 'error');
    });
}

// ========== ГОЛОСОВОЙ ПОИСК ==========
function startVoiceSearch() {
    // Проверяем поддержку Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
        showToast('Голосовой поиск не поддерживается в вашем браузере', 'error');
        alert('Голосовой поиск работает только в Chrome, Edge или Safari на iOS');
        return;
    }
    
    const recognition = new SpeechRecognition();
    recognition.lang = 'ru-RU';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    
    showToast('Скажите название города...', 'info');
    document.getElementById('weatherResult').innerHTML = '<div class="loading"><div class="spinner"></div><div class="pulse-text">🎤 Слушаю... скажите город</div></div>';
    
    recognition.start();
    
    recognition.onresult = (event) => {
        const city = event.results[0][0].transcript;
        document.getElementById('cityInput').value = city;
        showToast(`Распознано: ${city}`, 'success');
        getWeather(city);
    };
    
    recognition.onerror = (event) => {
        console.error('Speech error:', event.error);
        let errorMsg = 'Не удалось распознать голос';
        if (event.error === 'not-allowed') errorMsg = 'Разрешите доступ к микрофону';
        if (event.error === 'no-speech') errorMsg = 'Речь не обнаружена, попробуйте еще раз';
        document.getElementById('weatherResult').innerHTML = `<div class="error">❌ ${errorMsg}</div>`;
        showToast(errorMsg, 'error');
    };
    
    recognition.onend = () => {
        console.log('Голосовой ввод завершен');
    };
}

// ========== ОСТАЛЬНЫЕ ФУНКЦИИ ==========
function updateClock() {
    const now = new Date();
    document.getElementById('clockTime').textContent = now.toLocaleTimeString('ru-RU', { hour12: false });
    if (document.getElementById('clockDate')) {
        document.getElementById('clockDate').textContent = now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
    }
}
setInterval(updateClock, 1000);
updateClock();

function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = '';
    if (hour < 6) greeting = 'Доброй ночи 🌙';
    else if (hour < 12) greeting = 'Доброе утро ☀️';
    else if (hour < 18) greeting = 'Добрый день 🌤️';
    else greeting = 'Добрый вечер 🌙';
    document.getElementById('greeting').textContent = greeting;
}
updateGreeting();

function generateWeatherDescription(city, temp, description, humidity, wind, pressure, airQuality) {
    let feeling = '';
    if (temp < -10) feeling = 'очень холодно, одевайтесь теплее!';
    else if (temp < 0) feeling = 'холодно, лучше надеть куртку.';
    else if (temp < 10) feeling = 'прохладно, возьмите кофту.';
    else if (temp < 20) feeling = 'приятная прохлада, отлично для прогулки.';
    else if (temp < 30) feeling = 'тепло, можно гулять в легкой одежде.';
    else feeling = 'очень жарко, пейте больше воды!';
    
    let airText = '';
    if (airQuality === 'Хорошее') airText = 'воздух чистый, дышится легко.';
    else if (airQuality === 'Среднее') airText = 'воздух нормальный.';
    else airText = 'качество воздуха низкое, лучше оставаться дома.';
    
    return `В городе ${city} сейчас ${temp}°C, ${description}. На улице ${feeling} Влажность ${humidity}, ветер ${wind} км/ч. Давление ${pressure} мм рт. ст. ${airText} Хорошего дня!`;
}

async function getAirQuality(lat, lon) {
    try {
        const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi&timezone=auto`;
        const response = await fetch(url);
        const data = await response.json();
        const aqi = data.current?.us_aqi;
        if (aqi <= 50) return { text: 'Хорошее', emoji: '🟢' };
        if (aqi <= 100) return { text: 'Среднее', emoji: '🟡' };
        return { text: 'Плохое', emoji: '🔴' };
    } catch {
        return { text: 'Нет данных', emoji: '⚪' };
    }
}

async function getPressure(lat, lon) {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=pressure_msl&timezone=auto`;
        const response = await fetch(url);
        const data = await response.json();
        const pressureHpa = data.current?.pressure_msl;
        if (pressureHpa) return Math.round(pressureHpa * 0.750064);
        return null;
    } catch {
        return null;
    }
}

async function getCoordinates(city) {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ru&format=json`;
    const response = await fetch(geoUrl);
    const data = await response.json();
    if (data.results?.length) {
        return { lat: data.results[0].latitude, lon: data.results[0].longitude, name: data.results[0].name, country: data.results[0].country };
    }
    return null;
}

async function getWeatherByCoords(lat, lon) {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,windspeed_10m&daily=sunrise,sunset&timezone=auto`);
    return await response.json();
}

function getWeatherDescription(weatherCode) {
    const codes = { 0: 'Ясно ☀️', 1: 'Ясно 🌤️', 2: 'Облачно ⛅', 3: 'Пасмурно ☁️', 45: 'Туман 🌫️', 61: 'Дождь 🌧️', 71: 'Снег ❄️', 80: 'Ливень ⛈️', 95: 'Гроза ⛈️' };
    return codes[weatherCode] || 'Облачно 🌡️';
}

function initMap(lat, lon, cityName) {
    const mapContainer = document.getElementById('map');
    if (!mapContainer) return;
    if (currentMap) currentMap.remove();
    currentMap = L.map('map').setView([lat, lon], 10);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { attribution: '' }).addTo(currentMap);
    L.marker([lat, lon]).addTo(currentMap).bindPopup(`<b>${cityName}</b>`).openPopup();
    setTimeout(() => document.querySelectorAll('.leaflet-control-attribution').forEach(c => c.style.display = 'none'), 100);
}

function createChart(temps) {
    const ctx = document.getElementById('tempChart');
    if (!ctx) return;
    if (tempChart) tempChart.destroy();
    tempChart = new Chart(ctx, {
        type: 'line',
        data: { labels: ['День 1', 'День 2', 'День 3', 'День 4', 'День 5', 'День 6', 'День 7'],
                datasets: [{ label: 'Температура (°C)', data: temps, borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.1)', fill: true, tension: 0.4 }] },
        options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { labels: { color: 'white' } } },
                   scales: { y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: 'white' } },
                            x: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: 'white' } } } }
    });
}

function updateThermometer(feelsLike) {
    const container = document.getElementById('thermometerContainer');
    const fill = document.getElementById('thermometerFill');
    const value = document.getElementById('thermometerValue');
    if (!container || !fill || !value) return;
    container.style.display = 'block';
    value.textContent = `${feelsLike}°C`;
    let percentage = ((feelsLike + 30) / 70) * 100;
    percentage = Math.min(100, Math.max(0, percentage));
    fill.style.height = `${percentage}%`;
}

function checkOrientation() {
    if (window.innerHeight > window.innerWidth) {
        document.body.classList.remove('landscape');
        document.body.classList.add('portrait');
    } else {
        document.body.classList.remove('portrait');
        document.body.classList.add('landscape');
    }
}
checkOrientation();
window.addEventListener('resize', checkOrientation);
window.addEventListener('orientationchange', checkOrientation);

function saveToHistory(city) {
    let history = JSON.parse(localStorage.getItem('weatherHistory') || '[]');
    history = history.filter(c => c.toLowerCase() !== city.toLowerCase());
    history.unshift(city);
    if (history.length > 5) history.pop();
    localStorage.setItem('weatherHistory', JSON.stringify(history));
    updateHistoryUI();
}

function updateHistoryUI() {
    const history = JSON.parse(localStorage.getItem('weatherHistory') || '[]');
    const container = document.getElementById('historyButtons');
    if (container) {
        container.innerHTML = history.map(city => `<button class="history-btn" onclick="searchHistoryCity('${city}')">${city}</button>`).join('');
    }
}

window.searchHistoryCity = function(city) {
    document.getElementById('cityInput').value = city;
    getWeather(city);
};

async function getWeather(city) {
    if (!city.trim()) return;
    
    document.getElementById('weatherResult').innerHTML = '<div class="loading"><div class="spinner"></div><div class="pulse-text">Поиск города...</div></div>';
    document.getElementById('extraInfo').style.display = 'none';
    document.getElementById('chartContainer').style.display = 'none';
    document.getElementById('mapContainer').style.display = 'none';
    document.getElementById('thermometerContainer').style.display = 'none';
    
    const oldExportBtn = document.getElementById('exportBtn');
    if (oldExportBtn) oldExportBtn.remove();
    const oldTextBlock = document.getElementById('weatherTextBlock');
    if (oldTextBlock) oldTextBlock.remove();

    try {
        const coords = await getCoordinates(city);
        if (!coords) { 
            document.getElementById('weatherResult').innerHTML = `<div class="error">Город "${city}" не найден</div>`; 
            return; 
        }

        const weather = await getWeatherByCoords(coords.lat, coords.lon);
        const now = new Date();
        const temp = Math.round(weather.current_weather.temperature);
        const windSpeed = weather.current_weather.windspeed;
        const weatherInfo = getWeatherDescription(weather.current_weather.weathercode);
        
        let humidity = '—';
        if (weather.hourly?.relative_humidity_2m) {
            humidity = weather.hourly.relative_humidity_2m[new Date().getHours()] + '%';
        }
        
        const pressure = await getPressure(coords.lat, coords.lon);
        const airQuality = await getAirQuality(coords.lat, coords.lon);
        
        let sunrise = '--:--', sunset = '--:--';
        if (weather.daily?.sunrise) {
            sunrise = new Date(weather.daily.sunrise[0]).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
            sunset = new Date(weather.daily.sunset[0]).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        }
        
        const weatherText = generateWeatherDescription(coords.name, temp, weatherInfo.split(' ')[0], humidity, windSpeed, pressure || 760, airQuality.text);
        
        document.getElementById('weatherResult').innerHTML = `
            <div class="city-name">${coords.name}, ${coords.country}</div>
            <div class="date">${now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })} | ${now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</div>
            <div class="temp">${temp}°<span>C</span></div>
            <div class="weather-desc"><span style="font-size:2rem;">${weatherInfo.split(' ')[1] || '🌡️'}</span> ${weatherInfo}</div>
            <div class="details">
                <div class="detail"><div class="detail-label">ВЛАЖНОСТЬ</div><div class="detail-value">${humidity}</div></div>
                <div class="detail"><div class="detail-label">ВЕТЕР</div><div class="detail-value">${windSpeed} км/ч</div></div>
                <div class="detail"><div class="detail-label">ДАВЛЕНИЕ</div><div class="detail-value">${pressure || '—'} мм</div></div>
                <div class="detail"><div class="detail-label">ВОЗДУХ</div><div class="detail-value">${airQuality.emoji} ${airQuality.text}</div></div>
            </div>
        `;
        
        const weatherTextBlock = document.createElement('div');
        weatherTextBlock.id = 'weatherTextBlock';
        weatherTextBlock.className = 'weather-text-card';
        weatherTextBlock.innerHTML = `<div class="weather-text-icon">📝</div><div class="weather-text-content">${weatherText}</div>`;
        document.getElementById('weatherResult').after(weatherTextBlock);
        
        const exportBtn = document.createElement('button');
        exportBtn.id = 'exportBtn';
        exportBtn.className = 'export-pdf-btn neon-btn';
        exportBtn.innerHTML = '📄 Экспорт в PDF';
        exportBtn.onclick = () => exportToPDF({
            name: coords.name,
            temp: temp,
            description: weatherInfo,
            humidity: humidity,
            wind: windSpeed,
            pressure: pressure || 760,
            airQuality: airQuality.text,
            sunrise: sunrise,
            sunset: sunset
        });
        document.getElementById('weatherResult').after(exportBtn);
        
        updateThermometer(temp);
        
        if (weather.daily?.sunrise) {
            document.getElementById('extraInfo').style.display = 'block';
            document.getElementById('sunrise').textContent = sunrise;
            document.getElementById('sunset').textContent = sunset;
            const diffMs = new Date(weather.daily.sunset[0]) - new Date(weather.daily.sunrise[0]);
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
            document.getElementById('dayLength').textContent = `${diffHours}ч ${diffMins}м`;
        }

        let weeklyTemps = [];
        if (weather.hourly?.temperature_2m) {
            for (let i = 0; i < 7; i++) {
                const dayTemps = weather.hourly.temperature_2m.slice(i * 24, (i + 1) * 24);
                weeklyTemps.push(Math.round(dayTemps.reduce((a, b) => a + b, 0) / 24));
            }
            document.getElementById('chartContainer').style.display = 'block';
            createChart(weeklyTemps);
        }

        document.getElementById('mapContainer').style.display = 'block';
        initMap(coords.lat, coords.lon, coords.name);
        
        const tip = getWeatherTip(weather.current_weather.weathercode, temp);
        document.getElementById('weatherTip').innerHTML = `<span class="tip-icon">💡</span><span class="tip-text">${tip}</span>`;
        
        saveToHistory(coords.name);

    } catch (error) {
        console.error(error);
        document.getElementById('weatherResult').innerHTML = '<div class="error">Ошибка подключения</div>';
        showToast('Ошибка подключения к серверу', 'error');
    }
}

function getWeatherTip(weatherCode, temp) {
    if (temp > 25) return 'Жарко! Пей больше воды!';
    if (temp < 0) return 'Холодно! Одевайся теплее!';
    if (weatherCode >= 51 && weatherCode <= 65) return 'Не забудь зонт! Идет дождь.';
    if (weatherCode >= 71) return 'Отличная погода для снежков!';
    return 'Отличная погода для прогулки!';
}

// ========== ОБРАБОТЧИКИ ==========
document.getElementById('searchBtn').onclick = () => getWeather(document.getElementById('cityInput').value.trim());
document.getElementById('cityInput').onkeypress = (e) => { if (e.key === 'Enter') getWeather(document.getElementById('cityInput').value.trim()); };
document.getElementById('clearHistory')?.addEventListener('click', () => { localStorage.removeItem('weatherHistory'); updateHistoryUI(); });

// Кнопки геолокации и голоса
const locationBtn = document.getElementById('locationBtn');
const micBtn = document.getElementById('micBtn');
if (locationBtn) locationBtn.addEventListener('click', getLocationWeather);
if (micBtn) micBtn.addEventListener('click', startVoiceSearch);

// Загружаем PDF библиотеку
loadJSPDF().then(() => {
    console.log('jsPDF загружен');
}).catch(err => console.error('Ошибка загрузки jsPDF:', err));

updateHistoryUI();
getWeather("Москва");

// ===== ПРОВЕРКА ПОДДЕРЖКИ НА ТЕЛЕФОНЕ =====
function checkMobileFeatures() {
    // Проверка геолокации
    if (!navigator.geolocation) {
        console.log('Геолокация не поддерживается');
        const locBtn = document.getElementById('locationBtn');
        if (locBtn) locBtn.style.opacity = '0.5';
    }
    
    // Проверка голоса
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        console.log('Голосовой ввод не поддерживается');
        const micBtn = document.getElementById('micBtn');
        if (micBtn) micBtn.style.opacity = '0.5';
    }
}

// Вызови при загрузке
checkMobileFeatures();