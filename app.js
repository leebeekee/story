/* ========================================
   📚 이야기 나라 - JavaScript
   페이지 전환, 차트, 퀴즈 챗봇
   ======================================== */

// ===== 페이지 전환 =====
function showPage(pageName) {
    // 모든 페이지 숨기기
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

    // 선택한 페이지 보이기
    const page = document.getElementById('page-' + pageName);
    if (page) {
        page.classList.add('active');
        page.style.animation = 'none';
        page.offsetHeight; // reflow
        page.style.animation = '';
    }

    // 네비 활성화
    const navMap = { home: 'nav-home', rabbit: 'nav-rabbit', heungbu: 'nav-heungbu', quiz: 'nav-quiz' };
    const navLink = document.getElementById(navMap[pageName]);
    if (navLink) navLink.classList.add('active');

    // 스크롤 위로
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // 차트 그리기 (해당 페이지일 때)
    if (pageName === 'rabbit') {
        setTimeout(() => {
            drawRaceChart();
            drawSpeedChart();
            drawTraitChart();
            triggerScrollAnimations();
        }, 300);
    }
    if (pageName === 'heungbu') {
        setTimeout(() => {
            drawWealthChart();
            drawKindnessChart();
            drawGourdChart();
            triggerScrollAnimations();
        }, 300);
    }
    if (pageName === 'quiz') {
        if (!quizStarted) startQuiz();
    }
}

// ===== 스크롤 등장 애니메이션 =====
function triggerScrollAnimations() {
    const elements = document.querySelectorAll('.story-chapter, .graph-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('visible'), i * 100);
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(el => {
        el.classList.remove('visible');
        observer.observe(el);
    });

    // 즉시 보이는 것들도 처리
    setTimeout(() => {
        elements.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                el.classList.add('visible');
            }
        });
    }, 100);
}

// ===== 히어로 파티클 =====
function createParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    const emojis = ['⭐', '✨', '🌟', '💫', '🦋', '🌸', '🍀', '📖', '🎈'];
    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.className = 'hero-particle';
        particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        particle.style.cssText = `
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            font-size: ${16 + Math.random() * 24}px;
            animation-delay: ${Math.random() * 6}s;
            animation-duration: ${4 + Math.random() * 4}s;
        `;
        container.appendChild(particle);
    }
}

// ============================================
//  차트 그리기 유틸리티 (Canvas 2D)
// ============================================

const COLORS = {
    pink: '#FFB5C2',
    blue: '#B5D8FF',
    green: '#6BCB77',
    purple: '#A66CFF',
    orange: '#FF9A56',
    yellow: '#FFD93D',
    red: '#FF6B6B',
    teal: '#4ECDC4',
    mint: '#B5FFE8'
};

// 라운드 사각형
function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

// ===== 토끼와 거북이 - 달리기 위치 그래프 =====
function drawRaceChart() {
    const canvas = document.getElementById('raceChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // 배경
    ctx.fillStyle = '#FEFCFA';
    ctx.fillRect(0, 0, W, H);

    const padL = 60, padR = 30, padT = 30, padB = 50;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;

    // 격자
    ctx.strokeStyle = '#f0e8e0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padT + (chartH / 5) * i;
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    }

    // 축 레이블
    ctx.fillStyle = '#9B8B7E';
    ctx.font = '12px "Noto Sans KR"';
    ctx.textAlign = 'center';
    const timeLabels = ['시작', '장면1', '장면2', '장면3', '결승'];
    timeLabels.forEach((label, i) => {
        const x = padL + (chartW / (timeLabels.length - 1)) * i;
        ctx.fillText(label, x, H - 10);
    });

    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const y = padT + (chartH / 5) * (5 - i);
        ctx.fillText((i * 20) + '%', padL - 8, y + 4);
    }

    // 토끼 데이터 (위치 %)
    const rabbitData = [0, 60, 80, 80, 85];
    // 거북이 데이터
    const turtleData = [0, 15, 40, 70, 100];

    function drawLine(data, color, emoji) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        data.forEach((val, i) => {
            const x = padL + (chartW / (data.length - 1)) * i;
            const y = padT + chartH - (val / 100) * chartH;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // 점 & 이모지
        data.forEach((val, i) => {
            const x = padL + (chartW / (data.length - 1)) * i;
            const y = padT + chartH - (val / 100) * chartH;
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
            if (i === data.length - 1) {
                ctx.font = '20px serif';
                ctx.fillText(emoji, x + 10, y + 6);
            }
        });
    }

    drawLine(rabbitData, COLORS.orange, '🐇');
    drawLine(turtleData, COLORS.green, '🐢');

    // 범례
    ctx.font = 'bold 13px "Jua"';
    ctx.fillStyle = COLORS.orange;
    ctx.textAlign = 'left';
    ctx.fillText('🐇 토끼', padL + 10, padT + 18);
    ctx.fillStyle = COLORS.green;
    ctx.fillText('🐢 거북이', padL + 90, padT + 18);
}

// ===== 토끼와 거북이 - 속도 비교 =====
function drawSpeedChart() {
    const canvas = document.getElementById('speedChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FEFCFA';
    ctx.fillRect(0, 0, W, H);

    const padL = 50, padR = 20, padT = 20, padB = 50;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;

    const labels = ['장면1', '장면2', '장면3', '장면4'];
    const rabbitSpeed = [90, 70, 0, 95];
    const turtleSpeed = [20, 25, 30, 30];
    const barW = chartW / labels.length;
    const barUnit = barW / 3.5;

    labels.forEach((label, i) => {
        const groupX = padL + barW * i + barW / 2;

        // 토끼 바
        const rH = (rabbitSpeed[i] / 100) * chartH;
        const rX = groupX - barUnit - 2;
        const rY = padT + chartH - rH;
        const grad1 = ctx.createLinearGradient(rX, rY, rX, rY + rH);
        grad1.addColorStop(0, COLORS.orange);
        grad1.addColorStop(1, '#FFD8B5');
        ctx.fillStyle = grad1;
        roundRect(ctx, rX, rY, barUnit, rH, 6);
        ctx.fill();

        // 거북이 바
        const tH = (turtleSpeed[i] / 100) * chartH;
        const tX = groupX + 2;
        const tY = padT + chartH - tH;
        const grad2 = ctx.createLinearGradient(tX, tY, tX, tY + tH);
        grad2.addColorStop(0, COLORS.green);
        grad2.addColorStop(1, '#B5FFD8');
        ctx.fillStyle = grad2;
        roundRect(ctx, tX, tY, barUnit, tH, 6);
        ctx.fill();

        // 라벨
        ctx.fillStyle = '#9B8B7E';
        ctx.font = '12px "Noto Sans KR"';
        ctx.textAlign = 'center';
        ctx.fillText(label, groupX, H - 12);

        // 값 표시
        ctx.font = 'bold 11px "Jua"';
        ctx.fillStyle = COLORS.orange;
        ctx.fillText(rabbitSpeed[i], rX + barUnit / 2, rY - 6);
        ctx.fillStyle = COLORS.green;
        ctx.fillText(turtleSpeed[i], tX + barUnit / 2, tY - 6);
    });

    // 범례
    ctx.font = 'bold 12px "Jua"';
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.orange;
    roundRect(ctx, padL, 4, 12, 12, 3);
    ctx.fill();
    ctx.fillText('토끼', padL + 16, 14);
    ctx.fillStyle = COLORS.green;
    roundRect(ctx, padL + 60, 4, 12, 12, 3);
    ctx.fill();
    ctx.fillText('거북이', padL + 76, 14);
}

// ===== 토끼와 거북이 - 성격 분석 (레이더) =====
function drawTraitChart() {
    const canvas = document.getElementById('traitChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FEFCFA';
    ctx.fillRect(0, 0, W, H);

    const cx = W / 2, cy = H / 2 + 10;
    const R = Math.min(W, H) / 2 - 40;
    const traits = ['빠르기', '끈기', '겸손함', '노력', '자신감'];
    const rabbitVals = [95, 20, 10, 15, 95];
    const turtleVals = [20, 95, 90, 95, 50];
    const n = traits.length;

    function getPoint(i, val) {
        const angle = (Math.PI * 2 / n) * i - Math.PI / 2;
        const r = (val / 100) * R;
        return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
    }

    // 격자
    for (let ring = 1; ring <= 5; ring++) {
        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
            const p = getPoint(i % n, ring * 20);
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = '#e8e0d8';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    // 축 선
    for (let i = 0; i < n; i++) {
        const p = getPoint(i, 100);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = '#e8e0d8';
        ctx.stroke();
    }

    // 데이터 영역
    function drawArea(vals, color, alpha) {
        ctx.beginPath();
        vals.forEach((v, i) => {
            const p = getPoint(i, v);
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fillStyle = color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();

        vals.forEach((v, i) => {
            const p = getPoint(i, v);
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        });
    }

    drawArea(rabbitVals, 'rgb(255, 154, 86)', 0.2);
    drawArea(turtleVals, 'rgb(107, 203, 119)', 0.2);

    // 라벨
    ctx.font = 'bold 13px "Jua"';
    ctx.fillStyle = '#4A3728';
    ctx.textAlign = 'center';
    traits.forEach((t, i) => {
        const p = getPoint(i, 120);
        ctx.fillText(t, p.x, p.y + 4);
    });

    // 범례
    ctx.font = 'bold 12px "Jua"';
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.orange;
    ctx.fillText('🐇 토끼', 10, 18);
    ctx.fillStyle = COLORS.green;
    ctx.fillText('🐢 거북이', 90, 18);
}

// ===== 흥부와 놀부 - 재산 변화 =====
function drawWealthChart() {
    const canvas = document.getElementById('wealthChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FEFCFA';
    ctx.fillRect(0, 0, W, H);

    const padL = 60, padR = 30, padT = 30, padB = 50;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;

    // 격자
    ctx.strokeStyle = '#f0e8e0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
        const y = padT + (chartH / 5) * i;
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    }

    const labels = ['처음', '제비사건', '박 수확', '결말'];
    const heungbuData = [5, 5, 95, 80];
    const nolbuData = [90, 85, 85, 15];

    ctx.fillStyle = '#9B8B7E';
    ctx.font = '12px "Noto Sans KR"';
    ctx.textAlign = 'center';
    labels.forEach((label, i) => {
        const x = padL + (chartW / (labels.length - 1)) * i;
        ctx.fillText(label, x, H - 10);
    });

    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const y = padT + (chartH / 5) * (5 - i);
        ctx.fillText((i * 20) + '', padL - 8, y + 4);
    }

    function drawSmoothLine(data, color, emoji) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        // 곡선 영역 채우기
        ctx.beginPath();
        data.forEach((val, i) => {
            const x = padL + (chartW / (data.length - 1)) * i;
            const y = padT + chartH - (val / 100) * chartH;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        const lastX = padL + chartW;
        ctx.lineTo(lastX, padT + chartH);
        ctx.lineTo(padL, padT + chartH);
        ctx.closePath();
        ctx.fillStyle = color + '30';
        ctx.fill();

        // 라인
        ctx.beginPath();
        data.forEach((val, i) => {
            const x = padL + (chartW / (data.length - 1)) * i;
            const y = padT + chartH - (val / 100) * chartH;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = color;
        ctx.stroke();

        // 점
        data.forEach((val, i) => {
            const x = padL + (chartW / (data.length - 1)) * i;
            const y = padT + chartH - (val / 100) * chartH;
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fillStyle = 'white';
            ctx.fill();
            if (i === data.length - 1) {
                ctx.font = '18px serif';
                ctx.fillText(emoji, x + 10, y + 6);
            }
        });
    }

    drawSmoothLine(heungbuData, '#4ECDC4', '😊');
    drawSmoothLine(nolbuData, '#FF6B6B', '😡');

    ctx.font = 'bold 13px "Jua"';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4ECDC4';
    ctx.fillText('😊 흥부', padL + 10, padT + 18);
    ctx.fillStyle = '#FF6B6B';
    ctx.fillText('😡 놀부', padL + 90, padT + 18);
}

// ===== 흥부와 놀부 - 마음씨 비교 =====
function drawKindnessChart() {
    const canvas = document.getElementById('kindnessChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FEFCFA';
    ctx.fillRect(0, 0, W, H);

    const traits = ['친절함', '욕심', '나눔', '동물사랑', '가족사랑'];
    const heungbu = [95, 5, 90, 95, 90];
    const nolbu = [10, 95, 5, 10, 20];

    const padL = 80, padR = 20;
    const barH = 24;
    const gap = 42;
    const maxW = W - padL - padR - 40;

    traits.forEach((trait, i) => {
        const y = 30 + gap * i;

        // 라벨
        ctx.font = 'bold 13px "Jua"';
        ctx.fillStyle = '#4A3728';
        ctx.textAlign = 'right';
        ctx.fillText(trait, padL - 10, y + barH / 2 + 4);

        // 흥부 바
        const hW = (heungbu[i] / 100) * maxW;
        const grad1 = ctx.createLinearGradient(padL, y, padL + hW, y);
        grad1.addColorStop(0, '#4ECDC4');
        grad1.addColorStop(1, '#45B7D1');
        ctx.fillStyle = grad1;
        roundRect(ctx, padL, y, hW, barH / 2 - 1, 4);
        ctx.fill();

        // 놀부 바
        const nW = (nolbu[i] / 100) * maxW;
        const grad2 = ctx.createLinearGradient(padL, y + barH / 2 + 1, padL + nW, y + barH / 2 + 1);
        grad2.addColorStop(0, '#FF6B6B');
        grad2.addColorStop(1, '#FF9A56');
        ctx.fillStyle = grad2;
        roundRect(ctx, padL, y + barH / 2 + 1, nW, barH / 2 - 1, 4);
        ctx.fill();

        // 값 표시
        ctx.font = '10px "Jua"';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#4ECDC4';
        ctx.fillText(heungbu[i], padL + hW + 4, y + barH / 2 - 2);
        ctx.fillStyle = '#FF6B6B';
        ctx.fillText(nolbu[i], padL + nW + 4, y + barH + 2);
    });

    // 범례
    ctx.font = 'bold 12px "Jua"';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#4ECDC4';
    ctx.fillText('😊 흥부', W - 80, 18);
    ctx.fillStyle = '#FF6B6B';
    ctx.fillText('😡 놀부', W - 10, 18);
}

// ===== 흥부와 놀부 - 박 내용물 =====
function drawGourdChart() {
    const canvas = document.getElementById('gourdChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#FEFCFA';
    ctx.fillRect(0, 0, W, H);

    // 흥부 박 (파이 차트 - 왼쪽)
    const cx1 = W * 0.25, cy = H / 2 + 15, R = 70;
    const heungbuItems = [
        { label: '금은보화', val: 40, color: COLORS.yellow },
        { label: '비단', val: 25, color: COLORS.purple },
        { label: '집', val: 20, color: COLORS.blue },
        { label: '음식', val: 15, color: COLORS.green },
    ];

    ctx.font = 'bold 14px "Jua"';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4ECDC4';
    ctx.fillText('🎃 흥부의 박', cx1, 20);

    let startAngle = -Math.PI / 2;
    heungbuItems.forEach(item => {
        const sliceAngle = (item.val / 100) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx1, cy);
        ctx.arc(cx1, cy, R, startAngle, startAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 라벨
        const midAngle = startAngle + sliceAngle / 2;
        const lx = cx1 + (R * 0.65) * Math.cos(midAngle);
        const ly = cy + (R * 0.65) * Math.sin(midAngle);
        ctx.font = '11px "Jua"';
        ctx.fillStyle = '#4A3728';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, lx, ly + 4);

        startAngle += sliceAngle;
    });

    // 놀부 박 (파이 차트 - 오른쪽)
    const cx2 = W * 0.75;
    const nolbuItems = [
        { label: '도깨비', val: 50, color: COLORS.red },
        { label: '벌레', val: 20, color: '#8B7355' },
        { label: '오물', val: 20, color: '#B0A090' },
        { label: '뱀', val: 10, color: '#6B8E23' },
    ];

    ctx.font = 'bold 14px "Jua"';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FF6B6B';
    ctx.fillText('🎃 놀부의 박', cx2, 20);

    startAngle = -Math.PI / 2;
    nolbuItems.forEach(item => {
        const sliceAngle = (item.val / 100) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx2, cy);
        ctx.arc(cx2, cy, R, startAngle, startAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();

        const midAngle = startAngle + sliceAngle / 2;
        const lx = cx2 + (R * 0.65) * Math.cos(midAngle);
        const ly = cy + (R * 0.65) * Math.sin(midAngle);
        ctx.font = '11px "Jua"';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, lx, ly + 4);

        startAngle += sliceAngle;
    });
}

// ============================================
//  공통 챗봇 함수 및 퀴즈 데이터
// ============================================

let currentTopic = 'rabbit';
let currentQuestionIndex = 0;
let score = 0;
let correctCount = 0;
let wrongCount = 0;
let quizStarted = false;

function addMessage(text, type) {
    const messages = document.getElementById('chat-messages');
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble ' + type;
    bubble.innerHTML = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
}

const quizData = {
    rabbit: [
        { question: '토끼와 거북이 중에서 달리기 시합에서 이긴 동물은 누구일까요?', options: ['토끼', '거북이', '무승부', '다람쥐'], answer: 1, explanation: '맞아요! 거북이가 끝까지 포기하지 않고 달려서 이겼어요! 🐢🏆' },
        { question: '토끼가 시합 도중에 한 행동은 무엇일까요?', options: ['물 마시기', '낮잠 자기', '간식 먹기', '친구 만나기'], answer: 1, explanation: '맞아요! 토끼는 너무 자만해서 나무 아래에서 낮잠을 잤어요! 💤' },
        { question: '거북이가 이길 수 있었던 가장 큰 이유는 무엇일까요?', options: ['빠르게 달려서', '포기하지 않고 꾸준히 노력해서', '마법을 써서', '지름길로 가서'], answer: 1, explanation: '정답! 거북이는 느리지만 쉬지 않고 끝까지 달렸어요! 끈기가 중요해요! 💪' },
        { question: '이 이야기의 교훈으로 가장 알맞은 것은?', options: ['빠른 것이 최고다', '꾸준히 노력하면 이길 수 있다', '잠을 많이 자면 좋다', '시합은 하지 않는 게 좋다'], answer: 1, explanation: '맞아요! "느려도 꾸준히 하면 반드시 이긴다!" 이것이 이 이야기의 교훈이에요! ⭐' },
        { question: '토끼가 시합이 끝난 후 어떤 마음이 들었을까요?', options: ['기쁜 마음', '부끄럽고 반성하는 마음', '화가 나는 마음', '아무 느낌없음'], answer: 1, explanation: '맞아요! 토끼는 자만했던 자신을 반성하고 거북이를 인정했어요! 😊' }
    ],
    heungbu: [
        { question: '흥부와 놀부는 어떤 관계일까요?', options: ['친구', '형제 (놀부가 형)', '이웃', '선생님과 학생'], answer: 1, explanation: '맞아요! 놀부가 형이고 흥부가 동생이에요! 👫' },
        { question: '흥부가 도와준 동물은 무엇일까요?', options: ['강아지', '고양이', '제비', '토끼'], answer: 2, explanation: '맞아요! 흥부는 다리가 부러진 제비를 정성껏 치료해 주었어요! 🐦' },
        { question: '흥부의 박에서 나온 것은 무엇일까요?', options: ['도깨비', '금은보화', '벌레', '모래'], answer: 1, explanation: '정답! 흥부의 박에서는 금은보화, 비단, 집 등 좋은 것이 나왔어요! ✨💎' },
        { question: '놀부의 박에서 나온 것은 무엇일까요?', options: ['금은보화', '맛있는 음식', '도깨비', '장난감'], answer: 2, explanation: '맞아요! 놀부의 박에서는 무서운 도깨비들이 나와서 재산을 빼앗아갔어요! 👹' },
        { question: '놀부가 벌을 받은 이유는 무엇일까요?', options: ['욕심을 부려서', '잠을 많이 자서', '공부를 안 해서', '음식을 훔쳐서'], answer: 0, explanation: '맞아요! 놀부는 욕심을 부리고 일부러 제비 다리를 부러뜨려서 벌을 받았어요! 착한 마음이 중요해요! 💖' },
        { question: '이 이야기의 교훈으로 가장 알맞은 것은?', options: ['돈이 가장 중요하다', '착한 마음으로 남을 도우면 복이 온다', '제비를 키우면 부자가 된다', '형제끼리 싸우면 안 된다'], answer: 1, explanation: '맞아요! 착한 마음으로 남을 도우면 좋은 일이 생겨요! 반대로 욕심을 부리면 화를 당해요! 🌟' }
    ]
};

function resetQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    correctCount = 0;
    wrongCount = 0;
    quizStarted = false;
    updateScoreDisplay();
    document.getElementById('chat-messages').innerHTML = '';
    document.getElementById('chat-options').innerHTML = '';
    startQuiz();
}

function updateScoreDisplay() {
    document.getElementById('score-display').textContent = score;
    document.getElementById('correct-count').textContent = correctCount;
    document.getElementById('wrong-count').textContent = wrongCount;
}

function showOptions(options, correctIndex) {
    const container = document.getElementById('chat-options');
    container.innerHTML = '';
    options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = `${['①','②','③','④'][i]} ${opt}`;
        btn.onclick = () => handleAnswer(i, correctIndex);
        container.appendChild(btn);
    });
}

function handleAnswer(selected, correctIndex) {
    const questions = quizData[currentTopic];
    const q = questions[currentQuestionIndex];
    addMessage(`${['①','②','③','④'][selected]} ${q.options[selected]}`, 'user');
    document.getElementById('chat-options').innerHTML = '';
    setTimeout(() => {
        if (selected === q.answer) {
            correctCount++;
            score += 20;
            addMessage(`⭕ 정답이에요! 대단해요!<br><br>${q.explanation}`, 'correct');
        } else {
            wrongCount++;
            addMessage(`❌ 아쉬워요! 정답은 <strong>"${q.options[q.answer]}"</strong>이에요.<br><br>${q.explanation}`, 'wrong');
        }
        updateScoreDisplay();
        setTimeout(() => {
            currentQuestionIndex++;
            if (currentQuestionIndex < questions.length) {
                askQuestion();
            } else {
                endQuiz();
            }
        }, 1500);
    }, 600);
}

function askQuestion() {
    const questions = quizData[currentTopic];
    const q = questions[currentQuestionIndex];
    addMessage(`<strong>문제 ${currentQuestionIndex + 1}/${questions.length}</strong><br><br>${q.question}`, 'bot');
    setTimeout(() => {
        showOptions(q.options, q.answer);
    }, 500);
}

function startQuiz() {
    quizStarted = true;
    const topicName = currentTopic === 'rabbit' ? '🐢 토끼와 거북이' : '🐦 흥부와 놀부';
    addMessage(`안녕하세요! 저는 <strong>이야기 퀴즈 봇</strong>이에요! 🤖<br><br>지금부터 <strong>${topicName}</strong> 퀴즈를 시작할게요!<br>잘 읽었다면 분명 맞출 수 있을 거예요! 💪`, 'bot');
    setTimeout(() => {
        askQuestion();
    }, 1200);
}

function endQuiz() {
    const questions = quizData[currentTopic];
    const total = questions.length;
    let medal = '', comment = '';
    if (correctCount === total) {
        medal = '🥇'; comment = '와! 완벽해요! 이야기를 정말 잘 읽었네요!';
    } else if (correctCount >= total * 0.7) {
        medal = '🥈'; comment = '잘했어요! 조금만 더 노력하면 완벽해질 거예요!';
    } else if (correctCount >= total * 0.4) {
        medal = '🥉'; comment = '괜찮아요! 이야기를 한 번 더 읽어보면 어떨까요?';
    } else {
        medal = '📖'; comment = '이야기를 다시 천천히 읽어보고 다시 도전해 봐요!';
    }
    addMessage(
        `${medal} <strong>퀴즈 끝!</strong><br><br>` +
        `✅ 맞은 문제: <strong>${correctCount}개</strong><br>` +
        `❌ 틀린 문제: <strong>${wrongCount}개</strong><br>` +
        `🏆 점수: <strong>${score}점</strong><br><br>` +
        `${comment}<br><br>` +
        `다시 도전하려면 아래 버튼을 눌러주세요!`, 'bot'
    );
    setTimeout(() => {
        const container = document.getElementById('chat-options');
        container.innerHTML = '';
        const retryBtn = document.createElement('button');
        retryBtn.className = 'option-btn';
        retryBtn.textContent = '🔄 다시 도전하기!';
        retryBtn.onclick = resetQuiz;
        container.appendChild(retryBtn);

        const switchBtn = document.createElement('button');
        switchBtn.className = 'option-btn';
        const otherTopic = currentTopic === 'rabbit' ? 'heungbu' : 'rabbit';
        const otherName = otherTopic === 'rabbit' ? '🐢 토끼와 거북이' : '🐦 흥부와 놀부';
        switchBtn.textContent = `${otherName} 퀴즈 풀기`;
        switchBtn.onclick = () => selectTopic(otherTopic);
        container.appendChild(switchBtn);
    }, 500);
}

// ===== 모드 전환 =====
let currentMode = 'quiz'; // 'quiz' or 'ask'

function switchMode(mode) {
    currentMode = mode;

    // 탭 활성화
    document.getElementById('mode-quiz').classList.toggle('active', mode === 'quiz');
    document.getElementById('mode-ask').classList.toggle('active', mode === 'ask');

    // 퀴즈 모드 UI
    document.getElementById('chat-options').style.display = mode === 'quiz' ? 'flex' : 'none';
    document.getElementById('score-board').style.display = mode === 'quiz' ? 'block' : 'none';

    // 자유 질문 모드 UI
    document.getElementById('chat-text-input').style.display = mode === 'ask' ? 'flex' : 'none';
    document.getElementById('ask-tips').style.display = mode === 'ask' ? 'block' : 'none';

    // 채팅 초기화
    document.getElementById('chat-messages').innerHTML = '';
    document.getElementById('chat-options').innerHTML = '';

    if (mode === 'quiz') {
        quizStarted = false;
        currentQuestionIndex = 0;
        score = 0;
        correctCount = 0;
        wrongCount = 0;
        updateScoreDisplay();
        startQuiz();
    } else {
        startAskMode();
    }
}

function startAskMode() {
    const topicName = currentTopic === 'rabbit' ? '🐢 토끼와 거북이' : '🐦 흥부와 놀부';
    addMessage(
        `안녕하세요! 저는 <strong>이야기 도우미 봇</strong>이에요! 🤖<br><br>` +
        `지금 선택된 이야기: <strong>${topicName}</strong><br><br>` +
        `이야기에 대해 궁금한 것을 자유롭게 물어보세요!<br>` +
        `예를 들어:<br>` +
        `• "주인공은 누구야?"<br>` +
        `• "교훈이 뭐야?"<br>` +
        `• "결말이 어떻게 돼?"<br><br>` +
        `왼쪽의 <strong>질문 예시</strong>를 클릭해도 돼요! 💡`, 'bot'
    );
    setTimeout(() => {
        document.getElementById('user-question').focus();
    }, 500);
}

function fillQuestion(text) {
    const input = document.getElementById('user-question');
    input.value = text;
    input.focus();
    // 자동으로 보내기
    sendFreeQuestion();
}

// ===== 자유 질문 지식 데이터베이스 =====
const storyKnowledge = {
    rabbit: {
        info: {
            title: '토끼와 거북이',
            origin: '이솝우화',
            characters: '토끼와 거북이'
        },
        qa: [
            {
                keywords: ['주인공', '등장인물', '누가 나와', '캐릭터', '누구'],
                answer: '이 이야기의 주인공은 <strong>토끼</strong>와 <strong>거북이</strong>예요! 🐇🐢<br><br>토끼는 빠르지만 자만하는 성격이고, 거북이는 느리지만 끈기 있고 꾸준한 성격이에요.'
            },
            {
                keywords: ['교훈', '배울 점', '가르침', '뜻', '의미', '메시지', '알려주는'],
                answer: '이 이야기의 교훈은 <strong>"꾸준히 노력하면 결국 이길 수 있다"</strong>예요! ⭐<br><br>아무리 재능이 있어도 자만하고 노력하지 않으면 안 돼요. 반대로 느리더라도 포기하지 않고 끝까지 노력하면 성공할 수 있답니다! 💪'
            },
            {
                keywords: ['결말', '끝', '마지막', '어떻게 돼', '결과', '누가 이겨', '이긴', '승리'],
                answer: '<strong>거북이가 이겼어요!</strong> 🏆<br><br>토끼는 한참 앞서가다가 자만해서 낮잠을 잤어요. 그 사이 거북이가 쉬지 않고 걸어서 먼저 결승점에 도착했답니다!<br><br>토끼는 뒤늦게 깨어났지만 이미 늦었어요. 자신의 잘못을 반성했답니다.'
            },
            {
                keywords: ['토끼', '토끼는', '토끼가', '토끼의'],
                answer: '<strong>토끼</strong>는 숲에서 가장 빠른 동물이에요! 🐇<br><br>• 성격: 빠르지만 <strong>자만</strong>하고 <strong>게으른</strong> 면이 있어요<br>• 시합 중에 앞서가다가 <strong>낮잠</strong>을 잤어요 💤<br>• 결국 거북이에게 지고 나서 <strong>반성</strong>했어요<br><br>토끼의 실수: 자신의 능력만 믿고 노력하지 않은 것이에요!'
            },
            {
                keywords: ['거북이', '거북이는', '거북이가', '거북이의', '왜 이겼'],
                answer: '<strong>거북이</strong>는 느리지만 끈기 있는 동물이에요! 🐢<br><br>• 성격: <strong>꾸준하고</strong> <strong>포기하지 않는</strong> 성격이에요<br>• 시합에서 먼저 달리기를 제안했어요<br>• 힘들어도 <strong>쉬지 않고</strong> 한 걸음 한 걸음 걸어갔어요<br>• 결국 <strong>결승점에 먼저 도착</strong>해서 이겼어요! 🏆<br><br>거북이가 이긴 비결: 끈기와 꾸준한 노력이에요!'
            },
            {
                keywords: ['시합', '달리기', '경주', '시작'],
                answer: '거북이가 토끼에게 <strong>달리기 시합</strong>을 제안했어요! 🏃<br><br>토끼는 "느림보 거북이가?" 하고 웃으면서 시합을 받아들였어요. 숲 속 동물들이 모두 모여서 시합을 지켜봤답니다!<br><br>"하나, 둘, 셋, 출발!" 하고 시합이 시작되었어요!'
            },
            {
                keywords: ['낮잠', '잠', '쉬', '자다', '왜 졌'],
                answer: '토끼는 한참 앞서가다가 나무 아래서 <strong>낮잠을 잤어요!</strong> 💤<br><br>거북이가 너무 멀리 뒤에 있어서 "이렇게 느린데 조금 쉬어도 되겠지~" 하고 방심했어요.<br><br>그게 바로 토끼가 <strong>진 이유</strong>예요! 자만해서 노력을 멈추면 안 된다는 것을 알려줘요.'
            },
            {
                keywords: ['어디', '나라', '이솝', '언제', '누가 쓴', '유래', '원래'],
                answer: '이 이야기는 <strong>이솝우화</strong>예요! 📚<br><br>아주 오래전 그리스의 <strong>이솝</strong>이라는 사람이 만든 이야기예요. 동물들을 통해 사람들에게 교훈을 전하는 이야기 모음이랍니다.<br><br>전 세계적으로 아주 유명한 이야기예요! 🌍'
            },
            {
                keywords: ['느낌', '감상', '생각', '느끼'],
                answer: '이 이야기를 읽으면 여러 가지를 느낄 수 있어요! 💭<br><br>• 거북이처럼 <strong>포기하지 않는 마음</strong>이 중요하다는 것<br>• <strong>자만하면 안 된다</strong>는 것<br>• <strong>끈기</strong>가 재능보다 중요할 수 있다는 것<br><br>여러분도 공부나 운동을 할 때 거북이처럼 꾸준히 해 보세요! 🌟'
            }
        ]
    },
    heungbu: {
        info: {
            title: '흥부와 놀부',
            origin: '한국 전래동화',
            characters: '흥부, 놀부, 제비'
        },
        qa: [
            {
                keywords: ['주인공', '등장인물', '누가 나와', '캐릭터', '누구'],
                answer: '이 이야기의 주인공은 <strong>흥부</strong>와 <strong>놀부</strong> 형제예요! 👫<br><br>• <strong>흥부</strong> (동생): 착하고 마음씨가 고운 사람이에요 😊<br>• <strong>놀부</strong> (형): 욕심이 많고 마음씨가 나쁜 사람이에요 😡<br>• <strong>제비</strong>: 흥부에게 도움을 받고 은혜를 갚은 새예요 🐦'
            },
            {
                keywords: ['교훈', '배울 점', '가르침', '뜻', '의미', '메시지', '알려주는'],
                answer: '이 이야기의 교훈은 <strong>"착한 마음으로 남을 도우면 복이 온다"</strong>예요! 🌟<br><br>• 흥부처럼 <strong>착하게 행동</strong>하면 좋은 일이 생겨요<br>• 놀부처럼 <strong>욕심을 부리면</strong> 화를 당해요<br>• <strong>나눔</strong>과 <strong>배려</strong>가 중요하다는 것을 알려줘요! 💖'
            },
            {
                keywords: ['결말', '끝', '마지막', '어떻게 돼', '결과'],
                answer: '결말은 이렇게 돼요! 📖<br><br>• <strong>흥부</strong>: 박에서 금은보화가 나와서 <strong>부자</strong>가 되었어요! ✨<br>• <strong>놀부</strong>: 박에서 도깨비가 나와서 <strong>재산을 잃었어요</strong> 😱<br><br>결국 놀부는 흥부에게 용서를 빌었고, 착한 흥부는 형을 따뜻하게 맞아주었어요. 형제는 화해하고 사이좋게 살았답니다! 🤝'
            },
            {
                keywords: ['흥부', '흥부는', '흥부가', '흥부의', '착한'],
                answer: '<strong>흥부</strong>는 착하고 마음씨가 고운 사람이에요! 😊<br><br>• <strong>성격</strong>: 착하고, 부지런하고, 다른 사람을 도와주는 것을 좋아해요<br>• 아버지의 재산을 형 놀부에게 다 빼앗겨서 <strong>가난하게</strong> 살았어요<br>• 다친 <strong>제비</strong>의 다리를 정성껏 치료해 줬어요 🐦<br>• 제비가 가져다 준 <strong>박씨</strong>로 부자가 되었어요! 💰'
            },
            {
                keywords: ['놀부', '놀부는', '놀부가', '놀부의', '벌', '왜 벌', '형'],
                answer: '<strong>놀부</strong>는 욕심이 많은 형이에요! 😡<br><br>• <strong>성격</strong>: 욕심이 많고, 인색하고, 마음씨가 나빠요<br>• 아버지 재산을 <strong>혼자 다 차지</strong>했어요<br>• 동생 흥부가 도움을 청하자 <strong>밥주걱으로 때렸어요</strong><br>• 흥부가 부자가 되자, 멀쩡한 제비 다리를 <strong>일부러 부러뜨렸어요</strong><br>• 결국 박에서 <strong>도깨비</strong>가 나와 재산을 빼앗겼어요! 👹<br><br>놀부가 벌을 받은 이유: <strong>욕심</strong>을 부리고 <strong>나쁜 마음</strong>으로 행동했기 때문이에요.'
            },
            {
                keywords: ['제비', '새', '동물', '다리'],
                answer: '이야기에서 <strong>제비</strong>는 중요한 역할을 해요! 🐦<br><br>• 흥부네 처마 밑에 <strong>둥지</strong>를 틀었어요<br>• 아기 제비가 둥지에서 떨어져 <strong>다리가 부러졌어요</strong><br>• 흥부가 정성껏 <strong>다리를 치료</strong>해 줬어요<br>• 가을에 남쪽으로 갔다가, 이듬해 봄에 <strong>박씨를 물고</strong> 돌아왔어요! 🌱<br><br>제비는 흥부의 은혜에 <strong>보답</strong>한 거예요!'
            },
            {
                keywords: ['박', '박씨', '보물', '금은보화', '도깨비'],
                answer: '박은 이 이야기에서 가장 중요한 물건이에요! 🎃<br><br>🟢 <strong>흥부의 박</strong>에서 나온 것:<br>• ✨ 금은보화<br>• 💎 비단<br>• 🏠 집을 지어주는 목수들<br><br>🔴 <strong>놀부의 박</strong>에서 나온 것:<br>• 👹 무서운 도깨비들<br>• 재산을 빼앗아가는 것들<br><br>착한 마음으로 받은 박씨는 <strong>복</strong>을 가져다주고, 나쁜 마음으로 받은 박씨는 <strong>벌</strong>을 가져다줬어요!'
            },
            {
                keywords: ['형제', '사이', '관계', '가족'],
                answer: '흥부와 놀부는 <strong>형제</strong>예요! 👫<br><br>• <strong>놀부</strong>가 형 (맏이)<br>• <strong>흥부</strong>가 동생<br><br>처음에는 놀부가 재산을 독차지하고 흥부를 괴롭혔지만, 이야기 마지막에 놀부가 잘못을 깨닫고 <strong>형제가 화해</strong>했어요. 흥부는 넓은 마음으로 형을 용서했답니다! 🤝💖'
            },
            {
                keywords: ['나라', '한국', '전래', '언제', '유래', '원래'],
                answer: '이 이야기는 <strong>한국 전래동화</strong>예요! 🇰🇷<br><br>아주 오래전부터 우리나라에서 전해져 내려온 이야기예요. 판소리 "흥부가"로도 유명하답니다! 🎵<br><br>착한 사람은 복을 받고, 나쁜 사람은 벌을 받는다는 교훈을 담고 있어요.'
            },
            {
                keywords: ['느낌', '감상', '생각', '느끼'],
                answer: '이 이야기를 읽으면 여러 가지를 느낄 수 있어요! 💭<br><br>• <strong>착한 행동</strong>은 반드시 좋은 결과를 가져온다는 것<br>• <strong>욕심</strong>을 부리면 안 된다는 것<br>• 어려운 사람을 <strong>도와주는 것</strong>이 중요하다는 것<br>• <strong>가족</strong>과 사이좋게 지내야 한다는 것<br><br>여러분도 흥부처럼 다른 사람에게 친절하게 대해 보세요! 🌟'
            }
        ]
    }
};

// 기본 응답 (매칭 안 될 때)
const defaultResponses = [
    '음... 그 질문은 좀 어렵네요! 😅 다른 질문을 해볼까요?<br><br>예를 들어 "주인공은 누구야?", "교훈이 뭐야?", "결말이 어떻게 돼?" 같은 질문을 해보세요!',
    '좋은 질문이에요! 하지만 제가 아는 범위 밖이에요 😊<br><br>이야기의 <strong>등장인물</strong>, <strong>교훈</strong>, <strong>줄거리</strong>에 대해 물어보시면 잘 대답해 드릴 수 있어요!',
    '흠, 그건 잘 모르겠어요 🤔<br><br>왼쪽에 있는 <strong>질문 예시</strong>를 클릭해 보시면 제가 잘 대답할 수 있는 질문들이 있어요!'
];

function findAnswer(question) {
    const q = question.toLowerCase().trim();
    const knowledge = storyKnowledge[currentTopic];

    if (!knowledge) return null;

    // 인사 처리
    if (q.match(/(안녕|하이|헬로|반가|ㅎㅇ)/)) {
        const topicName = currentTopic === 'rabbit' ? '토끼와 거북이' : '흥부와 놀부';
        return `안녕하세요! 반가워요! 😄<br><br>저는 <strong>${topicName}</strong> 이야기에 대해 잘 알고 있어요!<br>궁금한 것을 물어보세요! 💬`;
    }

    // 감사 처리
    if (q.match(/(고마|감사|땡큐|ㄱㅅ|thank)/)) {
        return '천만에요! 😊 더 궁금한 것이 있으면 언제든 물어보세요! 💖';
    }

    // 키워드 매칭
    let bestMatch = null;
    let bestScore = 0;

    for (const qa of knowledge.qa) {
        let matchScore = 0;
        for (const keyword of qa.keywords) {
            if (q.includes(keyword)) {
                matchScore += keyword.length; // 긴 키워드일수록 더 정확한 매칭
            }
        }
        if (matchScore > bestScore) {
            bestScore = matchScore;
            bestMatch = qa;
        }
    }

    if (bestMatch && bestScore > 0) {
        return bestMatch.answer;
    }

    return null;
}

function sendFreeQuestion() {
    const input = document.getElementById('user-question');
    const question = input.value.trim();

    if (!question) return;

    // 사용자 메시지 표시
    addMessage(question, 'user');
    input.value = '';

    // 타이핑 인디케이터 표시
    const messages = document.getElementById('chat-messages');
    const typing = document.createElement('div');
    typing.className = 'typing-indicator';
    typing.id = 'typing-indicator';
    typing.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
    messages.appendChild(typing);
    messages.scrollTop = messages.scrollHeight;

    // 잠시 후 답변 (타이핑 효과)
    setTimeout(() => {
        // 타이핑 인디케이터 제거
        const typingEl = document.getElementById('typing-indicator');
        if (typingEl) typingEl.remove();

        // 답변 찾기
        const answer = findAnswer(question);

        if (answer) {
            addMessage(answer, 'bot');
        } else {
            const randomDefault = defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
            addMessage(randomDefault, 'bot');
        }

        // 입력에 포커스
        input.focus();
    }, 800 + Math.random() * 600);
}

// ===== selectTopic 수정 (모드 유지) =====
function selectTopic(topic) {
    currentTopic = topic;
    document.querySelectorAll('.topic-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('topic-' + topic).classList.add('active');

    if (currentMode === 'quiz') {
        resetQuiz();
    } else {
        document.getElementById('chat-messages').innerHTML = '';
        startAskMode();
    }
}

// ===== 초기화 =====
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    showPage('home');
});
