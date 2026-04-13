let forecastChart = null;

function updateClock() {
    document.getElementById('clockTime').textContent = new Date().toLocaleTimeString('ru-RU', { hour12: false });
}
setInterval(updateClock, 1000);
updateClock();

function saveToHistory(city) {
    let history = JSON.parse(localStorage.getItem('forecastHistory') || '[]');
    history = history.filter(c => c.toLowerCase() !== city.toLowerCase());
    history.unshift(city);
    if (history.length > 5) history.pop();
    localStorage.setItem('forecastHistory', JSON.stringify(history));
    updateHistoryUI();
}

function updateHistoryUI() {
    const history = JSON.parse(localStorage.getItem('forecastHistory') || '[]');
    const container = document.getElementById('historyButtons');
    if (container) {
        container.innerHTML = history.map(city => 
            `<button class="history-btn" onclick="searchHistoryCity('${city}')">${city}</button>`
        ).join('');
    }
}

window.searchHistoryCity = function(city) {
    document.getElementById('cityInput').value = city;
    getForecast(city);
};

// Функция получения координат с поддержкой русского языка
async function getCoordinates(city) {
    // Пробуем найти город с русским названием
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ru&format=json`;
    const response = await fetch(geoUrl);
    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
        return {
            lat: data.results[0].latitude,
            lon: data.results[0].longitude,
            name: data.results[0].name
        };
    }
    
    // Если не нашли с русским, пробуем транслитерацию (латиницу)
    const latinMap = {
        'москва': 'Moscow', 'санкт-петербург': 'Saint Petersburg', 'новосибирск': 'Novosibirsk',
        'екатеринбург': 'Yekaterinburg', 'казань': 'Kazan', 'нижний новгород': 'Nizhny Novgorod',
        'челябинск': 'Chelyabinsk', 'омск': 'Omsk', 'самара': 'Samara', 'ростов-на-дону': 'Rostov-on-Don',
        'уфа': 'Ufa', 'красноярск': 'Krasnoyarsk', 'пермь': 'Perm', 'воронеж': 'Voronezh',
        'волгоград': 'Volgograd', 'краснодар': 'Krasnodar', 'сочи': 'Sochi'
    };
    
    const lowerCity = city.toLowerCase();
    if (latinMap[lowerCity]) {
        const latinUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${latinMap[lowerCity]}&count=1&format=json`;
        const latinResponse = await fetch(latinUrl);
        const latinData = await latinResponse.json();
        if (latinData.results && latinData.results.length > 0) {
            return {
                lat: latinData.results[0].latitude,
                lon: latinData.results[0].longitude,
                name: city
            };
        }
    }
    
    return null;
}

async function getForecastData(lat, lon) {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto&forecast_days=5`);
    const data = await response.json();
    return data;
}

function getWeatherIcon(code) {
    const icons = { 0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 61: '🌧️', 71: '❄️', 80: '⛈️', 95: '⛈️' };
    return icons[code] || '🌡️';
}

function getWeatherDesc(code) {
    const desc = { 0: 'Ясно', 1: 'Ясно', 2: 'Облачно', 3: 'Пасмурно', 45: 'Туман', 61: 'Дождь', 71: 'Снег', 80: 'Ливень', 95: 'Гроза' };
    return desc[code] || 'Облачно';
}

function createChart(dates, maxTemps, minTemps) {
    const ctx = document.getElementById('tempChart');
    if (!ctx) return;
    if (forecastChart) forecastChart.destroy();
    forecastChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [
                { label: 'Макс. температура', data: maxTemps, borderColor: '#ff6b6b', backgroundColor: 'rgba(255,107,107,0.1)', fill: true, tension: 0.3, pointBackgroundColor: '#ff6b6b' },
                { label: 'Мин. температура', data: minTemps, borderColor: '#8b5cf6', backgroundColor: 'rgba(139,92,246,0.1)', fill: true, tension: 0.3, pointBackgroundColor: '#8b5cf6' }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: true,
            plugins: { legend: { labels: { color: 'white' } } },
            scales: { y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: 'white' } }, x: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: 'white' } } }
        }
    });
}

async function getForecast(city) {
    if (!city.trim()) return;
    const resultDiv = document.getElementById('forecastResult');
    resultDiv.innerHTML = '<div class="loading"><div class="spinner"></div><div class="pulse-text">Загрузка прогноза...</div></div>';
    document.getElementById('chartContainer').style.display = 'none';
    
    try {
        const coords = await getCoordinates(city);
        if (!coords) { 
            resultDiv.innerHTML = `<div class="error">❌ Город "${city}" не найден<br><br>💡 Попробуйте: Москва, Санкт-Петербург, London, Paris</div>`; 
            return; 
        }
        
        const forecast = await getForecastData(coords.lat, coords.lon);
        const dates = forecast.daily.time.map(d => new Date(d).toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric' }));
        const maxTemps = forecast.daily.temperature_2m_max.map(t => Math.round(t));
        const minTemps = forecast.daily.temperature_2m_min.map(t => Math.round(t));
        
        let html = `<h3 style="text-align:center; margin-bottom:20px; color:#8b5cf6;">📅 ${coords.name} — прогноз на 5 дней</h3>`;
        for (let i = 0; i < dates.length; i++) {
            html += `<div class="forecast-day">
                <div class="forecast-date">📅 ${dates[i]}</div>
                <div class="forecast-icon">${getWeatherIcon(forecast.daily.weathercode[i])}</div>
                <div class="forecast-temp">${maxTemps[i]}° / ${minTemps[i]}°</div>
                <div class="forecast-desc">${getWeatherDesc(forecast.daily.weathercode[i])}</div>
            </div>`;
        }
        resultDiv.innerHTML = html;
        document.getElementById('chartContainer').style.display = 'block';
        createChart(dates, maxTemps, minTemps);
        saveToHistory(coords.name);
    } catch (error) { 
        resultDiv.innerHTML = '<div class="error">❌ Ошибка подключения</div>'; 
    }
}

document.getElementById('searchBtn').onclick = () => getForecast(document.getElementById('cityInput').value.trim());
document.getElementById('cityInput').onkeypress = (e) => { if (e.key === 'Enter') getForecast(document.getElementById('cityInput').value.trim()); };
updateHistoryUI();
getForecast("Москва");