document.querySelectorAll('.about-card').forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    setTimeout(() => {
        card.style.transition = 'all 0.5s ease';
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
    }, i * 100);
});

// Тёмная тема
const themeToggle = document.getElementById('themeToggle');
let isDark = true;
themeToggle?.addEventListener('click', () => {
    isDark = !isDark;
    document.body.style.background = isDark ? '#0a0a1a' : '#f0f0f0';
    document.querySelector('.container').style.background = isDark ? 'rgba(10,10,26,0.85)' : 'rgba(255,255,255,0.95)';
    themeToggle.querySelector('.theme-icon').textContent = isDark ? '🌙' : '☀️';
});