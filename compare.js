// ===== СРАВНЕНИЕ ГОРОДОВ (С ПОДДЕРЖКОЙ РУССКОГО ЯЗЫКА) =====

let compareChart = null;

// Функция получения координат с поддержкой русского языка
async function getCityCoordinates(city) {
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
    
    // Если не нашли с русским, пробуем транслитерацию популярных городов
    const translitMap = {
        'москва': 'Moscow',
        'санкт-петербург': 'Saint Petersburg',
        'спб': 'Saint Petersburg',
        'новосибирск': 'Novosibirsk',
        'екатеринбург': 'Yekaterinburg',
        'казань': 'Kazan',
        'нижний новгород': 'Nizhny Novgorod',
        'челябинск': 'Chelyabinsk',
        'омск': 'Omsk',
        'самара': 'Samara',
        'ростов-на-дону': 'Rostov-on-Don',
        'уфа': 'Ufa',
        'красноярск': 'Krasnoyarsk',
        'пермь': 'Perm',
        'воронеж': 'Voronezh',
        'волгоград': 'Volgograd',
        'краснодар': 'Krasnodar',
        'сочи': 'Sochi',
        'владивосток': 'Vladivostok',
        'иркутск': 'Irkutsk',
        'тюмень': 'Tyumen',
        'ярославль': 'Yaroslavl',
        'тула': 'Tula',
        'липецк': 'Lipetsk',
        'киров': 'Kirov',
        'чебоксары': 'Cheboksary',
        'тверь': 'Tver',
        'астрахань': 'Astrakhan',
        'пенза': 'Penza',
        'рязань': 'Ryazan',
        'набережные челны': 'Naberezhnye Chelny',
        'липецк': 'Lipetsk',
        'киров': 'Kirov',
        'благовещенск': 'Blagoveshchensk'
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
    const icons = { 
        0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 
        45: '🌫️', 48: '🌫️', 51: '🌧️', 53: '🌧️', 
        55: '🌧️', 61: '🌧️', 63: '🌧️', 65: '🌧️',
        71: '❄️', 73: '❄️', 75: '❄️', 77: '❄️',
        80: '⛈️', 81: '⛈️', 82: '⛈️', 95: '⛈️', 96: '⛈️', 99: '⛈️'
    };
    return icons[code] || '🌡️';
}

// Описание погоды
function getWeatherDesc(code) {
    const desc = {
        0: 'Ясно', 1: 'Ясно', 2: 'Облачно', 3: 'Пасмурно',
        45: 'Туман', 48: 'Туман', 51: 'Морось', 61: 'Дождь',
        71: 'Снег', 80: 'Ливень', 95: 'Гроза'
    };
    return desc[code] || 'Облачно';
}

// Обновление графика сравнения
function updateCompareChart(city1, city2, temp1, temp2) {
    const ctx = document.getElementById('compareChart');
    if (!ctx) return;
    if (compareChart) compareChart.destroy();
    
    compareChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: [city1, city2],
            datasets: [{
                label: 'Температура (°C)',
                data: [temp1, temp2],
                backgroundColor: ['#8b5cf6', '#ec4899'],
                borderRadius: 10,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { labels: { color: 'white', font: { size: 12 } } },
                tooltip: { backgroundColor: '#1a1a2e', titleColor: 'white', bodyColor: '#ccc' }
            },
            scales: {
                y: { 
                    grid: { color: 'rgba(255,255,255,0.1)' }, 
                    ticks: { color: 'white' },
                    title: { display: true, text: 'Температура (°C)', color: 'white' }
                },
                x: { 
                    ticks: { color: 'white', font: { weight: 'bold', size: 14 } }
                }
            }
        }
    });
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
        element.innerHTML = '<div class="error-small">❌ Ошибка подключения</div>';
        return null;
    }
}

// Обновление всего сравнения
async function updateCompare() {
    const city1 = document.getElementById('city1Input').value.trim();
    const city2 = document.getElementById('city2Input').value.trim();
    
    if (!city1 || !city2) {
        if (!city1) document.getElementById('city1Result').innerHTML = '<div class="error-small">❌ Введите город 1</div>';
        if (!city2) document.getElementById('city2Result').innerHTML = '<div class="error-small">❌ Введите город 2</div>';
        return;
    }
    
    // Показываем оба результата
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

// Автоматическая загрузка при вводе с задержкой
let searchTimeout;
function onInputChange() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        updateCompare();
    }, 500);
}

// Обработчики событий
document.getElementById('searchCity1Btn').onclick = updateCompare;
document.getElementById('searchCity2Btn').onclick = updateCompare;

document.getElementById('city1Input').addEventListener('input', onInputChange);
document.getElementById('city2Input').addEventListener('input', onInputChange);

// Кнопка обмена городами
document.getElementById('swapBtn').onclick = () => {
    const city1 = document.getElementById('city1Input').value;
    const city2 = document.getElementById('city2Input').value;
    document.getElementById('city1Input').value = city2;
    document.getElementById('city2Input').value = city1;
    updateCompare();
};

// При загрузке страницы показываем сравнение
updateCompare();