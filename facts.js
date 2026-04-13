// ===== ИНТЕРЕСНЫЕ ФАКТЫ О ПОГОДЕ (ПОЛНАЯ ВЕРСИЯ) =====

const weatherFacts = [
    { icon: '🌪️', text: 'Самая высокая температура на Земле была зафиксирована в Долине Смерти, США — +56.7°C' },
    { icon: '❄️', text: 'Самая низкая температура на Земле была зафиксирована в Антарктиде — -89.2°C' },
    { icon: '💨', text: 'Самый сильный ветер был зафиксирован на горе Вашингтон — 372 км/ч' },
    { icon: '🌧️', text: 'Самое большое количество осадков выпало на острове Реюньон — 1825 мм за 24 часа' },
    { icon: '⚡', text: 'Одна молния может нагреть воздух до 30 000°C — в 5 раз горячее поверхности Солнца' },
    { icon: '🌈', text: 'Радуга — это оптический иллюзия, которую нельзя коснуться или достичь' },
    { icon: '🌊', text: 'Самый сильный ураган в истории — тайфун Тайпей в 1979 году, скорость ветра до 305 км/ч' },
    { icon: '☁️', text: 'Перистые облака состоят из ледяных кристаллов и находятся на высоте 5-10 км' },
    { icon: '🌡️', text: 'Температура в центре урагана (глаз бури) может быть на 10-15°C теплее, чем в его стенах' },
    { icon: '🎨', text: 'У снега есть запах! Он вызывается бактериями и частицами почвы' },
    { icon: '🔊', text: 'Гром — это звуковая волна от расширения воздуха, нагретого молнией' },
    { icon: '🏜️', text: 'В пустыне Сахара иногда идёт снег — последний раз это было в 2018 году' },
    { icon: '🌋', text: 'Извержения вулканов могут влиять на погоду на всей планете годами' },
    { icon: '🦋', text: 'Эффект бабочки — маленькое изменение погоды может вызвать ураган на другом конце Земли' }
];

let currentFactIndex = 0;

// Факт дня (сохраняется в localStorage)
function getDailyFact() {
    const today = new Date().toDateString();
    const savedDay = localStorage.getItem('factDay');
    let factIndex;
    
    if (savedDay === today) {
        factIndex = parseInt(localStorage.getItem('factIndex')) || 0;
    } else {
        factIndex = Math.floor(Math.random() * weatherFacts.length);
        localStorage.setItem('factDay', today);
        localStorage.setItem('factIndex', factIndex);
    }
    
    return weatherFacts[factIndex];
}

// Отображение факта с анимацией
function displayFact(index) {
    const fact = weatherFacts[index];
    document.getElementById('factIcon').textContent = fact.icon;
    document.getElementById('factText').textContent = fact.text;
    document.getElementById('factNumber').textContent = `#${index + 1} из ${weatherFacts.length}`;
    
    // Анимация
    const card = document.getElementById('factCard');
    card.style.animation = 'none';
    setTimeout(() => card.style.animation = 'fadeInScale 0.5s ease', 10);
}

// Случайный факт
function getRandomFact() {
    let newIndex;
    do {
        newIndex = Math.floor(Math.random() * weatherFacts.length);
    } while (newIndex === currentFactIndex && weatherFacts.length > 1);
    currentFactIndex = newIndex;
    displayFact(currentFactIndex);
}

// Инициализация
const dailyFact = getDailyFact();
document.getElementById('dailyFact').innerHTML = `<span style="font-size:2rem; margin-right:10px;">${dailyFact.icon}</span> ${dailyFact.text}`;

currentFactIndex = Math.floor(Math.random() * weatherFacts.length);
displayFact(currentFactIndex);

document.getElementById('nextFactBtn').onclick = getRandomFact;