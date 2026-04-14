// ===== СРАВНЕНИЕ ГОРОДОВ (ПОЛНАЯ ВЕРСИЯ) =====

let compareChart = null;

// Получение координат с поддержкой русского языка
async function getCityCoordinates(city) {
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
    
    const translitMap = {
        'москва': 'Moscow', 'санкт-петербург': 'Saint Petersburg', 'спб': 'Saint Petersburg',
        'новосибирск': 'Novosibirsk', 'екатеринбург': 'Yekaterinburg', 'казань': 'Kazan',
        'сочи': 'Sochi', 'владивосток': 'Vladivostok'
    };
    
    const lowerCity = city.toLowerCase();
    if (translitMap[lowerCity]) {
        const latinUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(translitMap[lowerCity])}&count=1&format=json`;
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

// Получение данных о погоде
async function getWeatherData(city) {
    const coords = await getCityCoordinates(city);
    if (!coords) return null;
    
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&timezone=auto`;
    const weatherResp = await fetch(weatherUrl);
    const weatherData = await weatherResp.json();
    
    return {
        name: coords.name,
        temp: Math.round(weatherData.current_weather.temperature),
        wind: weatherData.current_weather.windspeed,
        code: weatherData.current_weather.weathercode
    };
}

// Иконка погоды
function getWeatherIcon(code) {
    const icons = { 0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 61: '🌧️', 71: '❄️', 80: '⛈️', 95: '⛈️' };
    return icons[code] || '🌡️';
}

// Описание погоды
function getWeatherDesc(code) {
    const desc = { 0: 'Ясно', 1: 'Ясно', 2: 'Облачно', 3: 'Пасмурно', 45: 'Туман', 61: 'Дождь', 71: 'Снег', 80: 'Ливень', 95: 'Гроза' };
    return desc[code] || 'Облачно';
}

function updateCompareChart(city1, city2, temp1, temp2) {
    const ctx = document.getElementById('compareChart');
    if (!ctx) return;
    if (compareChart) compareChart.destroy();
    
    const isDark = document.body.classList.contains('dark');
    const textColor = isDark ? '#ffffff' : '#1a1a2e';
    const gridColor = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)';
    
    compareChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: [city1, city2],
            datasets: [{
                label: '🌡️ Температура (°C)',
                data: [temp1, temp2],
                backgroundColor: ['#ff6b6b', '#8b5cf6'],
                borderRadius: 12,
                borderWidth: 0,
                barPercentage: 0.6,
                categoryPercentage: 0.8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { 
                    labels: { 
                        color: textColor,
                        font: { size: 13, weight: 'bold' }
                    },
                    position: 'top'
                },
                tooltip: {
                    backgroundColor: isDark ? 'rgba(0,0,0,0.85)' : 'rgba(255,255,255,0.95)',
                    titleColor: isDark ? '#ffffff' : '#1a1a2e',
                    bodyColor: isDark ? '#cccccc' : '#555555',
                    borderColor: '#8b5cf6',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            return `Температура: ${context.raw}°C`;
                        }
                    }
                }
            },
            scales: {
                y: { 
                    grid: { color: gridColor, lineWidth: 1 }, 
                    ticks: { 
                        color: textColor,
                        font: { size: 12, weight: 'bold' },
                        stepSize: 5,
                        callback: function(value) {
                            return value + '°C';
                        }
                    },
                    title: { 
                        display: true, 
                        text: 'Температура (°C)', 
                        color: textColor,
                        font: { size: 12, weight: 'bold' }
                    }
                },
                x: { 
                    grid: { display: false }, 
                    ticks: { 
                        color: textColor,
                        font: { size: 13, weight: 'bold' }
                    }
                }
            }
        }
    });
    
    window.compareChart = compareChart;
}

// Загрузка данных для одного города
async function loadCity(city, elementId) {
    const element = document.getElementById(elementId);
    if (!city.trim()) {
        element.innerHTML = '<div class="error-small">❌ Введите город</div>';
        return null;
    }
    
    element.innerHTML = '<div class="loading-small"><div class="spinner" style="width:30px;height:30px;"></div><div>Поиск города...</div></div>';
    
    try {
        const data = await getWeatherData(city);
        if (!data) {
            element.innerHTML = `<div class="error-small">❌ Город "${city}" не найден<br><br>💡 Примеры: Москва, Лондон, Париж</div>`;
            return null;
        }
        
        element.innerHTML = `
            <div class="compare-city-name">${data.name}</div>
            <div class="compare-temp">${data.temp}°C</div>
            <div class="compare-desc">
                <span style="font-size: 1.8rem;">${getWeatherIcon(data.code)}</span>
                <span>${getWeatherDesc(data.code)}</span>
            </div>
            <div class="compare-wind">💨 Ветер: ${data.wind} км/ч</div>
        `;
        return data;
        
    } catch (error) {
        console.error(error);
        element.innerHTML = '<div class="error-small">❌ Ошибка подключения</div>';
        return null;
    }
}

// Обновление сравнения
async function updateCompare() {
    const city1 = document.getElementById('city1Input').value.trim();
    const city2 = document.getElementById('city2Input').value.trim();
    
    if (!city1 || !city2) {
        if (!city1) document.getElementById('city1Result').innerHTML = '<div class="error-small">❌ Введите город 1</div>';
        if (!city2) document.getElementById('city2Result').innerHTML = '<div class="error-small">❌ Введите город 2</div>';
        return;
    }
    
    const [data1, data2] = await Promise.all([
        loadCity(city1, 'city1Result'),
        loadCity(city2, 'city2Result')
    ]);
    
    if (data1 && data2) {
        document.getElementById('compareChartContainer').style.display = 'block';
        updateCompareChart(data1.name, data2.name, data1.temp, data2.temp);
    } else {
        document.getElementById('compareChartContainer').style.display = 'none';
    }
}

// Автоматический поиск при вводе
let searchTimeout;
function onInputChange() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        updateCompare();
    }, 500);
}

// Обработчики
document.getElementById('searchCity1Btn').onclick = updateCompare;
document.getElementById('searchCity2Btn').onclick = updateCompare;
document.getElementById('city1Input').addEventListener('input', onInputChange);
document.getElementById('city2Input').addEventListener('input', onInputChange);

document.getElementById('swapBtn').onclick = () => {
    const city1 = document.getElementById('city1Input').value;
    const city2 = document.getElementById('city2Input').value;
    document.getElementById('city1Input').value = city2;
    document.getElementById('city2Input').value = city1;
    updateCompare();
};

updateCompare();