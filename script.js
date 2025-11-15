/**
 * 處理漢堡菜單的顯示/隱藏
 */
function toggleSubMenu(btn) {
    const submenu = btn.nextElementSibling;
    if (submenu) {
        submenu.style.display = submenu.style.display === 'flex' ? 'none' : 'flex';
    }
}

/**
 * 處理個人經驗區塊的子內容切換
 */
function displayExperience(contentId, clickedButton) {
    const wrapper = document.querySelector('.experience-content-wrapper');
    const allContents = wrapper.querySelectorAll('.sub-experience-content');
    
    // 隱藏所有子內容
    allContents.forEach(content => {
        content.style.display = 'none';
        content.classList.remove('active-sub-content');
    });

    // 顯示目標內容
    const targetContent = document.getElementById(contentId);
    if (targetContent) {
        targetContent.style.display = 'block'; 
        targetContent.classList.add('active-sub-content');
        
        // **切換內容時，重新初始化內容內的輪播圖**
        targetContent.querySelectorAll('.experience-card').forEach(card => {
            resetCarousel(card.getAttribute('data-card-id'));
        });
    }
    
    // 隱藏菜單
    const submenu = clickedButton.closest('.submenu');
    if (submenu) {
        submenu.style.display = 'none';
    }
}

/**
 * 重設輪播圖狀態，只顯示第一張圖片
 */
function resetCarousel(cardId) {
    const card = document.querySelector(`[data-card-id="${cardId}"]`);
    if (!card) return;

    const slides = card.querySelectorAll('.carousel-item');
    if (slides.length > 0) {
        slides.forEach(slide => slide.classList.remove('active-slide'));
        slides[0].classList.add('active-slide');
        card.currentSlideIndex = 0; // 初始化索引
    }
}

/**
 * 處理輪播圖的左右切換
 */
function changeSlide(event, cardId, n) {
    event.preventDefault(); // 防止點擊箭頭觸發卡片連結
    event.stopPropagation(); // 阻止事件冒泡到卡片連結

    const card = document.querySelector(`[data-card-id="${cardId}"]`);
    if (!card) return;

    const slides = card.querySelectorAll('.carousel-item');
    if (slides.length <= 1) return; // 只有一張圖時不執行

    let index = card.currentSlideIndex || 0;
    
    // 移除當前圖片的 active 類
    slides[index].classList.remove('active-slide');
    
    // 計算新的索引
    index = (index + n + slides.length) % slides.length;
    
    // 顯示新的圖片
    slides[index].classList.add('active-slide');
    card.currentSlideIndex = index; // 更新索引
}

// ===================================
// 專業技能動態圓環功能 (滾動觸發)
// ===================================

const skillSection = document.getElementById('skills-section');
const skillRings = document.querySelectorAll('.skill-chart-ring');
let animationTriggered = false; // 標記是否已經觸發過動畫

/**
 * 執行圓環進度動畫
 */
function animateSingleSkillRing(ring) {
    if (ring.hasAnimated) return; 
    
    const percentage = parseInt(ring.getAttribute('data-percentage'));
    const degree = (percentage / 100) * 360;
    const percentageSpan = ring.querySelector('.skill-percentage');
    
    // 1. 設定圓環的 conic-gradient 樣式 (CSS transition 會處理動畫)
    requestAnimationFrame(() => {
        ring.style.background = `conic-gradient(
            #70655c 0deg, 
            #70655c ${degree}deg, 
            #E7E7E2 ${degree}deg
        )`;
    });
    
    // 2. 執行百分比數字跳動動畫 
    let currentPercentage = 0;
    const duration = 1500; 
    const startTime = performance.now();
    
    function updatePercentage(currentTime) {
        const elapsedTime = currentTime - startTime;
        const progress = Math.min(elapsedTime / duration, 1);
        
        currentPercentage = Math.round(progress * percentage);
        percentageSpan.textContent = `${currentPercentage}%`;
        
        if (progress < 1) {
            requestAnimationFrame(updatePercentage);
        } else {
            ring.hasAnimated = true; 
        }
    }
    
    requestAnimationFrame(updatePercentage);
}

/**
 * 檢查技能區塊是否進入視窗，並觸發所有技能圓環動畫
 */
function checkSkillSectionVisibility() {
    if (!skillSection || animationTriggered) {
        return;
    }
    
    // 檢查區塊是否進入視窗 75% 的位置
    const rect = skillSection.getBoundingClientRect();
    const isVisible = (
        rect.top <= (window.innerHeight || document.documentElement.clientHeight) * 0.75 && 
        rect.bottom >= 0
    );

    if (isVisible) {
        skillRings.forEach(ring => animateSingleSkillRing(ring));
        animationTriggered = true; 
        window.removeEventListener('scroll', checkSkillSectionVisibility);
    }
}

// 監聽滾動事件
window.addEventListener('scroll', checkSkillSectionVisibility);


// ===================================
// 頁面載入初始化
// ===================================

document.addEventListener("DOMContentLoaded", function() {
    // 1. 初始化所有輪播圖
    document.querySelectorAll('.experience-card').forEach(card => {
        resetCarousel(card.getAttribute('data-card-id'));
    });
    
    // 2. 預設顯示第一個經驗子菜單 (社團經歷)
    const initialExpButton = document.querySelector('.submenu button:first-child');
    if (initialExpButton) {
        const contentIdMatch = initialExpButton.getAttribute('onclick').match(/'([^']+)'/);
        if (contentIdMatch && contentIdMatch[1]) {
            // 延遲執行確保 DOM 準備好
            setTimeout(() => {
                displayExperience(contentIdMatch[1], initialExpButton);
            }, 0);
        }
    }
    
    // 3. 檢查專業技能區塊是否一開始就在視窗內
    window.addEventListener('load', checkSkillSectionVisibility);
});