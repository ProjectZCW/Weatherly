// ===== ЕДИНАЯ СИСТЕМА ТЕМ =====
(function() {
    function setTheme(isDark) {
        const body = document.body;
        const themeIcon = document.getElementById('themeToggle')?.querySelector('.theme-icon');
        const darkBg = document.getElementById('dynamicBg');
        const container = document.querySelector('.container');
        const starsField = document.querySelector('.stars-field');
        const moon = document.querySelector('.moon');
        const weatherEffects = document.getElementById('weatherEffects');
        const fireflies = document.getElementById('fireflies');
        
        // Убираем старые классы
        body.classList.remove('dark', 'light');
        
        if (isDark) {
            body.classList.add('dark');
            if (themeIcon) themeIcon.textContent = '🌙';
            if (darkBg) darkBg.style.background = 'radial-gradient(ellipse at 50% 50%, #1a1a3e 0%, #0a0a1a 100%)';
            if (container) {
                container.style.background = 'rgba(10, 10, 26, 0.85)';
                container.style.border = '1px solid rgba(255,255,255,0.1)';
            }
            if (starsField) starsField.style.opacity = '1';
            if (moon) moon.style.opacity = '1';
            if (weatherEffects) weatherEffects.style.opacity = '1';
            if (fireflies) fireflies.style.opacity = '1';
        } else {
            body.classList.add('light');
            if (themeIcon) themeIcon.textContent = '☀️';
            if (darkBg) darkBg.style.background = 'radial-gradient(ellipse at 50% 50%, #e0d4ff 0%, #f0e6ff 100%)';
            if (container) {
                container.style.background = 'rgba(255, 255, 255, 0.95)';
                container.style.border = '1px solid rgba(0, 0, 0, 0.1)';
            }
            if (starsField) starsField.style.opacity = '0.3';
            if (moon) moon.style.opacity = '0.5';
            if (weatherEffects) weatherEffects.style.opacity = '0.5';
            if (fireflies) fireflies.style.opacity = '0.5';
        }
        
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        console.log('Тема установлена:', isDark ? 'тёмная' : 'светлая');
        
        // Обновляем графики
        if (window.tempChart) {
            const textColor = isDark ? 'white' : '#1a1a2e';
            try {
                window.tempChart.options.plugins.legend.labels.color = textColor;
                window.tempChart.options.scales.y.ticks.color = textColor;
                window.tempChart.options.scales.x.ticks.color = textColor;
                window.tempChart.update();
            } catch(e) {}
        }
        if (window.forecastChart) {
            const textColor = isDark ? 'white' : '#1a1a2e';
            try {
                window.forecastChart.options.plugins.legend.labels.color = textColor;
                window.forecastChart.options.scales.y.ticks.color = textColor;
                window.forecastChart.options.scales.x.ticks.color = textColor;
                window.forecastChart.update();
            } catch(e) {}
        }
        if (window.compareChart) {
            const textColor = isDark ? 'white' : '#1a1a2e';
            try {
                window.compareChart.options.plugins.legend.labels.color = textColor;
                window.compareChart.options.scales.y.ticks.color = textColor;
                window.compareChart.options.scales.x.ticks.color = textColor;
                window.compareChart.update();
            } catch(e) {}
        }
    }
    
    // Загружаем сохранённую тему
    const saved = localStorage.getItem('theme');
    console.log('Загружена тема из localStorage:', saved);
    if (saved === 'light') {
        setTheme(false);
    } else {
        setTheme(true);
    }
    
    // Обработчик кнопки
    document.addEventListener('DOMContentLoaded', function() {
        const btn = document.getElementById('themeToggle');
        console.log('Кнопка темы найдена:', !!btn);
        if (btn) {
            // Удаляем старые обработчики и вешаем новый
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            
            newBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const isDark = !document.body.classList.contains('dark');
                console.log('Клик по кнопке, новая тема:', isDark ? 'тёмная' : 'светлая');
                setTheme(isDark);
            });
        } else {
            console.log('Кнопка themeToggle не найдена на этой странице');
        }
    });
})();