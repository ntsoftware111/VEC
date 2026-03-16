// script.js - PHIÊN BẢN CHỐNG LOAD 2 LẦN TRIỆT ĐỂ

(function() {
    'use strict';
    
    console.log('========== SCRIPT LOAD ==========', new Date().getTime());
    
    // PHÒNG THỦ CẤP 1: Kiểm tra global flag
    if (window.__MAP_INTRO_LOADED__) {
        console.log('❌ Script đã load rồi, dừng lại');
        return;
    }
    window.__MAP_INTRO_LOADED__ = true;
    
    // PHÒNG THỦ CẤP 2: Kiểm tra container
    const container = document.querySelector('.container-map');
    if (!container) {
        console.error('❌ Không tìm thấy container-map');
        return;
    }
    
    if (container.dataset.scriptLoaded === 'true') {
        console.log('❌ Container đã được khởi tạo, dừng lại');
        return;
    }
    container.dataset.scriptLoaded = 'true';
    
    console.log('✅ Bắt đầu khởi tạo...');
    
    // PHÒNG THỦ CẤP 3: Xóa animation cũ nếu có
    container.style.animation = 'none';
    
    // Force reflow để reset animation
    void container.offsetWidth;
    
    // Thêm animation mới
    setTimeout(function() {
        container.style.animation = 'slideInFromLeft 1s ease-out forwards';
    }, 10);

    // Animation đếm số
    function animateCounter(element, start, end, duration, hasPlus = false) {
        const spanElement = element.querySelector('span:not(.plus)');
        const targetElement = spanElement || element;
        let startTime = null;
        
        const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(easeOut * (end - start) + start);
            const formattedNumber = current.toLocaleString('vi-VN');
            
            if (hasPlus) {
                element.innerHTML = formattedNumber + '<span class="plus">+</span>';
            } else {
                targetElement.textContent = formattedNumber;
            }
            
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                const finalNumber = end.toLocaleString('vi-VN');
                if (hasPlus) {
                    element.innerHTML = finalNumber + '<span class="plus">+</span>';
                } else {
                    targetElement.textContent = finalNumber;
                }
            }
        };
        
        requestAnimationFrame(step);
    }

    function startCounters() {
        if (container.dataset.counted === 'true') {
            console.log('❌ Đã đếm rồi, bỏ qua');
            return;
        }
        container.dataset.counted = 'true';
        
        const nums = document.querySelectorAll('.stat-number-2');
        
        if (nums.length >= 3) {
            console.log('✅ Bắt đầu đếm số');
            animateCounter(nums[0], 0, 450, 2000, false);
            animateCounter(nums[1], 0, 30, 1800, true);
            animateCounter(nums[2], 0, 550, 2000, true);
        }
    }

    function closeContainer() {
        if (container.dataset.closing === 'true') {
            console.log('❌ Đang đóng rồi, bỏ qua');
            return;
        }
        container.dataset.closing = 'true';
        
        console.log('✅ Đóng container');
        container.style.animation = 'slideOutToLeft 1s ease-in forwards';
        
        setTimeout(() => {
            container.style.display = 'none';
        }, 1000);
    }

    // Đợi animation xong rồi đếm số
    setTimeout(startCounters, 1100);

    // Xử lý nút đóng
    const closeBtn = document.querySelector('.close-btn');
    if (closeBtn) {
        // Xóa tất cả event listener cũ
        const newCloseBtn = closeBtn.cloneNode(true);
        closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);
        
        newCloseBtn.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation();
            closeContainer();
        };
    }

    // Phím ESC
    if (!window.__ESC_ADDED__) {
        window.__ESC_ADDED__ = true;
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') closeContainer();
        });
    }
    

// TỰ ĐỘNG ĐÓNG INTRO SAU 5 GIÂY
const timerBar = container.querySelector('.intro-timer-bar');

if (timerBar) {
    // Reset animation nếu có
    timerBar.style.transition = 'none';
    timerBar.style.transform = 'scaleX(1)';
    void timerBar.offsetWidth;

    // Bắt đầu đếm ngược
    timerBar.style.transition = 'transform 8s linear';
    timerBar.style.transform = 'scaleX(0)';
}

	
// ===== CLICK RA NGOÀI CONTAINER → ĐÓNG INTRO =====
if (!window.__CLICK_OUTSIDE_ADDED__) {
    window.__CLICK_OUTSIDE_ADDED__ = true;

    document.addEventListener('click', function (e) {
        if (
            container &&
            container.style.display !== 'none' &&
            container.dataset.closing !== 'true' &&
            !container.contains(e.target)
        ) {
            console.log('🖱️ Click ngoài container → đóng intro');
            closeContainer();
        }
    });
}
	
setTimeout(function () {
    if (
        container.style.display !== 'none' &&
        container.dataset.closing !== 'true'
    ) {
        console.log('⏱️ Auto close intro sau 5 giây');
        closeContainer();
    }
}, 8000);	
	
    console.log('✅ Khởi tạo hoàn tất');
})();