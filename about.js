// ===== СТРАНИЦА "О ПРОЕКТЕ" =====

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

// Счётчик просмотров
let views = localStorage.getItem('aboutPageViews') || 0;
views++;
localStorage.setItem('aboutPageViews', views);