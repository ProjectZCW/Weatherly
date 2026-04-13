// ===== СТРАНИЦА "О ПРОЕКТЕ" (ПОЛНАЯ ВЕРСИЯ) =====

// Анимация появления карточек
document.querySelectorAll('.about-card').forEach((card, index) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    setTimeout(() => {
        card.style.transition = 'all 0.5s ease';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
    }, index * 100);
});

// Тёмная тема с сохранением
const themeToggle = document.getElementById('themeToggle');
let isDark = localStorage.getItem('theme') !== 'light';

function applyTheme() {
    if (isDark) {
        document.body.style.background = '#0a0a1a';
        document.querySelector('.container').style.background = 'rgba(10,10,26,0.85)';
        if (themeToggle) themeToggle.querySelector('.theme-icon').textContent = '🌙';
    } else {
        document.body.style.background = '#f0f0f0';
        document.querySelector('.container').style.background = 'rgba(255,255,255,0.95)';
        if (themeToggle) themeToggle.querySelector('.theme-icon').textContent = '☀️';
    }
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        isDark = !isDark;
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        applyTheme();
    });
}

applyTheme();

// Счётчик просмотров страницы
let views = localStorage.getItem('aboutPageViews') || 0;
views++;
localStorage.setItem('aboutPageViews', views);
console.log(`📊 Страницу "О проекте" посмотрели ${views} раз(а)`);