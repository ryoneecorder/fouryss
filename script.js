/**
 * Kwon Yi-do General's Hangul Writing Game
 * Vanilla JS logic for Stage navigation, drawing canvas, synthesizer, TTS, and cannon battle.
 */

// Global image fallback handler for direct GitHub Pages deployment robustness
window.addEventListener('error', function(event) {
  if (event.target && event.target.tagName === 'IMG') {
    const img = event.target;
    const src = img.src || '';
    
    let emoji = '⚓';
    let label = '조선 수군';
    let gradientStart = '#60a5fa'; // blue-400
    let gradientEnd = '#2563eb';   // blue-600
    
    if (src.includes('cute_turtle_ship')) {
      emoji = '🐢';
      label = '거북선';
      gradientStart = '#34d399'; // emerald-400
      gradientEnd = '#0d9488';   // teal-600
    } else if (src.includes('panokseon')) {
      emoji = '⛵';
      label = '판옥선';
      gradientStart = '#38bdf8'; // sky-400
      gradientEnd = '#0284c7';   // sky-600
    } else if (src.includes('sekibune')) {
      emoji = '🛶';
      label = '왜군 세키부네';
      gradientStart = '#fb7185'; // rose-400
      gradientEnd = '#e11d48';   // rose-600
    } else if (src.includes('yi_sun_sin')) {
      emoji = '🛡️';
      label = '이순신 장군님';
      gradientStart = '#f59e0b'; // amber-500
      gradientEnd = '#b45309';   // amber-700
    } else if (src.includes('kwon_yido')) {
      emoji = '👦';
      label = '권이도 대장군님';
      gradientStart = '#fbbf24'; // amber-400
      gradientEnd = '#d97706';   // amber-600
    } else if (src.includes('comical_samurai') || src.includes('japanese_invader') || src.includes('waegun_villain')) {
      emoji = '😜';
      label = '개구쟁이 왜군';
      gradientStart = '#fca5a5'; // red-300
      gradientEnd = '#dc2626';   // red-600
    } else if (src.includes('tongyeong_sea')) {
      emoji = '🌊';
      label = '통영 푸른 바다';
      gradientStart = '#22d3ee'; // cyan-400
      gradientEnd = '#0369a1';   // sky-700
    } else if (src.includes('joseon_hwapo')) {
      emoji = '💥';
      label = '별빛 화포';
      gradientStart = '#fb923c'; // orange-400
      gradientEnd = '#c2410c';   // orange-700
    } else if (src.includes('victory') || src.includes('yisunsin_yido_victory')) {
      emoji = '🏆';
      label = '평화로운 바다 수비 완료!';
      gradientStart = '#facc15'; // yellow-400
      gradientEnd = '#b45309';   // amber-700
    }
    
    // Create a beautifully designed vector card
    const uniqueId = 'fallback-' + Math.random().toString(36).substr(2, 9);
    const svgString = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
        <defs>
          <linearGradient id="${uniqueId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${gradientStart}" />
            <stop offset="100%" stop-color="${gradientEnd}" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" rx="24" fill="url(#${uniqueId})" />
        <circle cx="100" cy="90" r="50" fill="#ffffff" fill-opacity="0.15" />
        <text x="100" y="90" font-size="65" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
        <rect x="20" y="135" width="160" height="34" rx="10" fill="#000000" fill-opacity="0.3" />
        <text x="100" y="152" font-size="12" font-family="system-ui, -apple-system, sans-serif" font-weight="900" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${label}</text>
      </svg>
    `;
    
    // Safe base64 encoding that supports unicode
    try {
      const base64 = btoa(unescape(encodeURIComponent(svgString)));
      img.src = 'data:image/svg+xml;base64,' + base64;
    } catch (e) {
      // Very basic fallback if encoding fails
      img.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="gray"/></svg>';
    }
    
    img.style.objectFit = 'contain';
  }
}, true);

// Global Game State
const gameState = {
  currentStage: 'start', // 'start', 'encyclopedia', 'writing', 'battle', 'victory'
  encyclopediaIndex: 0,
  writingIndex: 0,
  canvasInkCount: 0,
  isDrawing: false,
  soundEnabled: true,
  purifiedCount: 0,
  totalEnemies: 10,
  ourShipsAmmo: [2, 2, 2, 2, 2],
  writingList: [
    { word: '거북선', description: '거북선은 등껍질이 단단하고 불을 뿜는 멋진 배예요!', hint: 'ㄱ ㅓ ㅂ ㅜ ㄱ ㅅ ㅓ ㄴ' },
    { word: '판옥선', description: '판옥선은 크고 아주 튼튼한 우리 조선 수군의 대표 배예요!', hint: 'ㅍ ㅏ ㄴ ㅇ ㅗ ㄱ ㅅ ㅓ ㄴ' },
    { word: '왜군', description: '조선시대 우리나라를 괴롭혔던 나쁜 일본 군인 악당들이에요!', hint: 'ㅇ ㅙ ㄱ ㅜ ㄴ' },
    { word: '화포', description: '펑! 하고 아름다운 별빛 폭죽을 발사하는 신기한 대포예요!', hint: 'ㅎ ㅘ ㅍ ㅗ' },
    { word: '이도', description: '세상에서 가장 용감하고 멋진 5살 꼬마 대장군, 권이도!', hint: 'ㅇ ㅣ ㄷ ㅗ' }
  ],
  encyclopediaList: [
    {
      id: 'geobukseon',
      title: '거북선 (Turtle Ship)',
      tagline: '용의 머리에서 멋진 불빛을 뿜는 천하제일의 거북이 배!',
      desc: '거북선은 튼튼한 거북이 모양 등껍질과 크고 용감한 용 머리를 가진 아주 특별한 배예요! 등껍질에는 철갑과 날카로운 가시가 달려 있어, 나쁜 적들이 절대로 기어오르거나 공격할 수 없었답니다. 용의 머리에서는 눈부신 연기와 강력한 화포가 발사되어 나라를 안전하게 지켰어요. 권이도 장군님의 최고의 대장선이에요!',
      image: 'src/assets/images/cute_turtle_ship_1782397504724.jpg',
      icon: 'shield-alert'
    },
    {
      id: 'yisunsin',
      title: '이순신 장군 (General Yi Sun-sin)',
      tagline: '나라를 구한 가장 용감하고 인자한 조선의 대장군!',
      desc: '이순신 장군님은 옛날 우리 바다를 공격하던 왜군들을 거북선과 판옥선으로 멋지게 물리치신 위대한 장군님이세요! 항상 백성들을 무척 사랑하고 부하들과 다정하게 힘을 합쳤던 따뜻하고 어진 영웅이시랍니다. 우리 귀여운 꼬마 대장 권이도 장군님이 가장 닮고 싶어하는 최고의 롤모델이에요!',
      image: 'src/assets/images/yi_sun_sin_1782398459295.jpg',
      icon: 'shield'
    },
    {
      id: 'panokseon',
      title: '판옥선 (Panokseon)',
      tagline: '조선 수군의 튼튼하고 안전한 대표 군함 배!',
      desc: '판옥선은 조선시대 삼촌 군인들이 탑승했던 아주 크고 단단한 우리나라의 정통 군함이에요! 2층 건물처럼 아주 높게 설계되어서, 1층에 탄 용감한 사공 삼촌들은 안전하게 노를 젓고, 2층의 수군 삼촌들은 높은 시야에서 적들을 시원하게 물리쳤답니다. 튼튼한 국산 소나무로 만들어 부딪치면 다 부서지는 최고급 배예요!',
      image: 'src/assets/images/joseon_panokseon_classic_1782399694051.jpg',
      icon: 'ship'
    },
    {
      id: 'sekibune',
      title: '세키부네 (Sekibune)',
      tagline: '임진왜란 때 왜군들이 주로 탄 뾰족하고 가벼운 배!',
      desc: '세키부네는 조선시대 임진왜란 당시 왜군들이 주로 타고 다녔던 나무 배예요. 배 앞부분이 뾰족하고 아주 얇아서 파도를 헤치고 빠르게 도망치거나 달리는 데 적합했답니다. 하지만 판자가 무척 얇고 가벼워서, 우리의 단단하고 거대한 판옥선이나 거북선과 부딪치면 힘없이 깨져버리는 연약하고 부실한 배였어요.',
      image: 'src/assets/images/sekibune_ship_1782398419541.jpg',
      icon: 'zap'
    },
    {
      id: 'waegun',
      title: '왜군 (Invaders)',
      tagline: '조선시대 우리나라를 침략해 온 나쁜 일본 군인 악당 무리!',
      desc: '왜군은 옛날 조선시대에 배를 타고 바다를 건너와 우리나라 조선 사람들을 심술궂게 괴롭히고 위협했던 나쁜 일본 군인 악당들이에요. 하지만 걱정 말아요! 우리에겐 무척 용감하고 늠름하신 이순신 장군님과 멋쟁이 권이도 대장군님이 계셨으니까요! 장군님의 우렁찬 목소리와 강력한 별빛 화포 공격을 받고는 벌벌 떨며 모두 꼼짝없이 물리침을 당했답니다.',
      image: 'src/assets/images/comical_samurai_villain_1782400398300.jpg',
      icon: 'skull'
    },
    {
      id: 'tongyeong',
      title: '통영 (Tongyeong)',
      tagline: '장군님들이 지켜낸 거북선이 둥실 떠 있는 평화롭고 푸른 바다 도시!',
      desc: '통영은 남쪽에 위치한 파랗고 맑은 아름다운 항구 도시예요! 수많은 귀여운 섬들이 보석처럼 박혀 있는 평화로운 곳이랍니다. 옛날 이순신 장군님과 수군 삼촌들이 바로 이곳 바다에서 멋지게 훈련하고 거북선을 띄워 우리나라를 안전하게 지켜내었어요. 오늘날에도 거북선 모형과 아름다운 바다를 볼 수 있는 역사적인 장소랍니다!',
      image: 'src/assets/images/tongyeong_sea_1782398433117.jpg',
      icon: 'map-pin'
    },
    {
      id: 'hwapo',
      title: '화포 (Cannon)',
      tagline: '쾅! 쾅! 신비로운 불꽃과 소리로 적을 놀라게 하는 최첨단 대포!',
      desc: '화포는 단단한 쇠로 만든 조선 수군의 대단한 과학 무기 대포예요! 아주 먼 거리까지 동글동글한 대포알이나 거대한 나무 화살을 화약 힘으로 밀어 보냈어요. 소리가 온 바다를 흔들 만큼 우렁차서 적들은 벌벌 떨며 물러갔답니다. 오늘 이도 장군님의 화포는 나쁜 왜군 악당을 시원하게 물리치는 아름다운 별빛 폭죽을 쏘아 보낼 거예요!',
      image: 'src/assets/images/joseon_hwapo_cannon_1782399116338.jpg',
      icon: 'flame'
    }
  ]
};

// Web Audio API Synthesizer (No external file needed)
let audioCtx = null;
function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playSound(type) {
  if (!gameState.soundEnabled) return;
  initAudio();
  if (!audioCtx) return;

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === 'click') {
    // Light bubbly pop
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
    gainNode.gain.setValueAtTime(0.15, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'correct') {
    // Sweet chime (C-major triad upward)
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      const singleOsc = audioCtx.createOscillator();
      const singleGain = audioCtx.createGain();
      singleOsc.connect(singleGain);
      singleGain.connect(audioCtx.destination);

      const noteTime = now + (idx * 0.08);
      singleOsc.type = 'triangle';
      singleOsc.frequency.setValueAtTime(freq, noteTime);
      singleGain.gain.setValueAtTime(0, now);
      singleGain.gain.linearRampToValueAtTime(0.12, noteTime);
      singleGain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.4);

      singleOsc.start(noteTime);
      singleOsc.stop(noteTime + 0.5);
    });
  } else if (type === 'fire') {
    // Cute slide up
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.25);
    gainNode.gain.setValueAtTime(0.15, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === 'purify') {
    // Magical twinkling sound
    const nowTime = now;
    const freqs = [880, 1100, 1320, 1760];
    freqs.forEach((f, i) => {
      const pOsc = audioCtx.createOscillator();
      const pGain = audioCtx.createGain();
      pOsc.connect(pGain);
      pGain.connect(audioCtx.destination);

      pOsc.type = 'sine';
      pOsc.frequency.setValueAtTime(f, nowTime + i * 0.05);
      pGain.gain.setValueAtTime(0.1, nowTime + i * 0.05);
      pGain.gain.exponentialRampToValueAtTime(0.001, nowTime + i * 0.05 + 0.3);
      pOsc.start(nowTime + i * 0.05);
      pOsc.stop(nowTime + i * 0.05 + 0.35);
    });
  } else if (type === 'victory') {
    // Glorious warm fanfare
    const melody = [523.25, 523.25, 523.25, 659.25, 783.99, 659.25, 783.99, 1046.50]; // C C C E G E G C
    const durations = [0.15, 0.15, 0.15, 0.3, 0.15, 0.15, 0.15, 0.6];
    let accumTime = now;
    melody.forEach((freq, idx) => {
      const mOsc = audioCtx.createOscillator();
      const mGain = audioCtx.createGain();
      mOsc.connect(mGain);
      mGain.connect(audioCtx.destination);

      mOsc.type = 'sine';
      mOsc.frequency.setValueAtTime(freq, accumTime);
      mGain.gain.setValueAtTime(0.12, accumTime);
      mGain.gain.exponentialRampToValueAtTime(0.001, accumTime + durations[idx] - 0.02);

      mOsc.start(accumTime);
      mOsc.stop(accumTime + durations[idx]);
      accumTime += durations[idx] + 0.02;
    });
  }
}

// Korean Speech Synthesis (TTS)
function speakText(text) {
  if ('speechSynthesis' in window) {
    // Cancel any ongoing speaking
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    
    // We adjust pitch and rate so it sounds like a warm, gentle older elementary school brother (초등학교 형아 목소리)
    // Pitch slightly lower (0.91) sounds calmer, younger-male/older-brother like, while rate (0.87) is slow, clear, and extremely friendly.
    utterance.rate = 0.87; 
    utterance.pitch = 0.91; 

    // Try to find a male/neutral Korean voice for a brotherly tone if available, otherwise fallback to the default Korean voice
    const voices = window.speechSynthesis.getVoices();
    const koVoices = voices.filter(voice => voice.lang === 'ko-KR' || voice.lang.startsWith('ko'));
    if (koVoices.length > 0) {
      const brotherVoice = koVoices.find(v => 
        v.name.toLowerCase().includes('male') || 
        v.name.includes('남성') || 
        v.name.includes('대현') || 
        v.name.includes('민우') || 
        v.name.includes('신지') || 
        v.name.includes('heami')
      );
      utterance.voice = brotherVoice || koVoices[0];
    }
    
    // Interactive general mouth-wobble effect when speaking!
    const avatarImg = document.querySelector('.yido-avatar-img');
    const speechBubble = document.getElementById('yido-bubble-text');

    utterance.onstart = () => {
      if (avatarImg) {
        avatarImg.classList.add('animate-bounce');
        avatarImg.style.animationDuration = '0.5s';
      }
    };

    utterance.onend = () => {
      if (avatarImg) {
        avatarImg.classList.remove('animate-bounce');
        avatarImg.style.animationDuration = '4s'; // back to floating
      }
    };

    utterance.onerror = () => {
      if (avatarImg) {
        avatarImg.classList.remove('animate-bounce');
      }
    };

    window.speechSynthesis.speak(utterance);
  }
}

// Stage Navigation
function showScreen(screenId) {
  playSound('click');
  
  // Hide all screens
  const screens = ['start-screen', 'encyclopedia-screen', 'writing-screen', 'battle-screen', 'victory-screen'];
  screens.forEach(s => {
    const el = document.getElementById(s);
    if (el) el.classList.add('hidden');
  });

  // Show active screen
  const activeEl = document.getElementById(screenId);
  if (activeEl) {
    activeEl.classList.remove('hidden');
    activeEl.classList.add('animate-pop-in');
  }

  // Hook-specific initialization when entering screens
  if (screenId === 'encyclopedia-screen') {
    renderEncyclopediaCard();
  } else if (screenId === 'writing-screen') {
    gameState.writingIndex = 0;
    initWritingPractice();
  } else if (screenId === 'battle-screen') {
    initBattleGame();
  } else if (screenId === 'victory-screen') {
    playSound('victory');
    // Drop confetti!
    launchConfetti();
  }
}

// STAGE 1: Encyclopedia Implementation
function renderEncyclopediaCard() {
  const data = gameState.encyclopediaList[gameState.encyclopediaIndex];
  
  // Update texts
  document.getElementById('ency-card-title').textContent = data.title;
  document.getElementById('ency-card-tagline').textContent = data.tagline;
  document.getElementById('ency-card-desc').textContent = data.desc;
  
  // Image handling
  const imgEl = document.getElementById('ency-card-img');
  imgEl.src = data.image;
  imgEl.alt = data.title;
  
  // Progress indicators
  const dotsContainer = document.getElementById('ency-progress-dots');
  dotsContainer.innerHTML = '';
  gameState.encyclopediaList.forEach((item, idx) => {
    const dot = document.createElement('div');
    dot.className = `w-4 h-4 rounded-full transition-all duration-300 ${idx === gameState.encyclopediaIndex ? 'bg-emerald-500 scale-125 shadow-md' : 'bg-gray-300'}`;
    dotsContainer.appendChild(dot);
  });

  // Speak automatically to make it accessible for 5-year-olds!
  setTimeout(() => {
    speakText(`${data.title}. ${data.tagline} ${data.desc}`);
  }, 400);
}

function nextEncyclopedia() {
  if (gameState.encyclopediaIndex < gameState.encyclopediaList.length - 1) {
    gameState.encyclopediaIndex++;
    renderEncyclopediaCard();
  } else {
    // Completed Encyclopedia -> Move to Writing Stage
    showScreen('writing-screen');
  }
}

function prevEncyclopedia() {
  if (gameState.encyclopediaIndex > 0) {
    gameState.encyclopediaIndex--;
    renderEncyclopediaCard();
  }
}

function readAloudCurrentCard() {
  const data = gameState.encyclopediaList[gameState.encyclopediaIndex];
  speakText(`${data.title}. ${data.tagline} ${data.desc}`);
}


// STAGE 2: Hangul Writing Canvas Implementation
let canvas, ctx;
function initWritingPractice() {
  const currentWordData = gameState.writingList[gameState.writingIndex];
  
  // Update HTML text
  document.getElementById('writing-word-display').textContent = currentWordData.word;
  document.getElementById('writing-word-desc').textContent = currentWordData.description;
  document.getElementById('writing-word-hint').textContent = currentWordData.hint;
  
  // Update canvas background tracing letters
  const bgSpan = document.querySelector('#canvas-letters-background span');
  if (bgSpan) {
    bgSpan.textContent = currentWordData.word;
  }
  
  // Update Word Progress Icons (Stars)
  const starsContainer = document.getElementById('writing-word-progress');
  starsContainer.innerHTML = '';
  gameState.writingList.forEach((word, idx) => {
    const star = document.createElement('i');
    star.setAttribute('data-lucide', 'star');
    if (idx < gameState.writingIndex) {
      star.className = 'w-6 h-6 fill-amber-400 text-amber-500 animate-pulse';
    } else if (idx === gameState.writingIndex) {
      star.className = 'w-6 h-6 text-amber-400 border-2 border-dashed border-amber-300 rounded-full p-0.5 animate-bounce';
    } else {
      star.className = 'w-6 h-6 text-gray-300';
    }
    starsContainer.appendChild(star);
  });
  if (window.lucide) window.lucide.createIcons();

  // Canvas Setup
  canvas = document.getElementById('drawing-canvas');
  ctx = canvas.getContext('2d');
  
  // Match Canvas display size
  const parent = canvas.parentElement;
  canvas.width = parent.clientWidth || 600;
  canvas.height = 300;
  
  // Canvas drawing styles
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 14; // Nice thick crayon brush for kids
  
  gameState.canvasInkCount = 0;
  clearCanvas();

  // Highlight word speech
  speakText(`따라 쓰기 연습! 따라 해 봐요, ${currentWordData.word}. ${currentWordData.description}`);
  
  // Setup mouse and touch event listeners for Drawing
  setupCanvasEvents();
}

function setupCanvasEvents() {
  // Prevent default scroll behaviors inside canvas for mobile
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); startDrawing(e); }, { passive: false });
  canvas.addEventListener('touchmove', (e) => { e.preventDefault(); draw(e); }, { passive: false });
  canvas.addEventListener('touchend', (e) => { e.preventDefault(); stopDrawing(); }, { passive: false });
  
  canvas.addEventListener('mousedown', startDrawing);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDrawing);
  canvas.addEventListener('mouseleave', stopDrawing);
}

function getEventPos(e) {
  const rect = canvas.getBoundingClientRect();
  if (e.touches && e.touches.length > 0) {
    return {
      x: e.touches[0].clientX - rect.left,
      y: e.touches[0].clientY - rect.top
    };
  }
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  };
}

// Custom pastel/rainbow colors for kids drawing
const brushColors = ['#f43f5e', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
let currentBrushColorIndex = 0;

function startDrawing(e) {
  gameState.isDrawing = true;
  const pos = getEventPos(e);
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y);
  
  // Pick a random nice color or cycle color
  currentBrushColorIndex = (currentBrushColorIndex + 1) % brushColors.length;
  ctx.strokeStyle = brushColors[currentBrushColorIndex];
  
  playSound('click');
}

function draw(e) {
  if (!gameState.isDrawing) return;
  const pos = getEventPos(e);
  
  // Custom glowing line shadow effect
  ctx.shadowColor = ctx.strokeStyle;
  ctx.shadowBlur = 4;
  
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();
  
  // Increment drawing volume/activity
  gameState.canvasInkCount++;
  
  // Show sparkle particles periodically
  if (gameState.canvasInkCount % 5 === 0) {
    createSparkle(pos.x + canvas.getBoundingClientRect().left, pos.y + canvas.getBoundingClientRect().top);
  }
}

function stopDrawing() {
  if (gameState.isDrawing) {
    ctx.closePath();
    ctx.shadowBlur = 0; // reset
  }
  gameState.isDrawing = false;
}

function clearCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Draw helper guideline centered vertically
  ctx.beginPath();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = '#e2e8f0'; // light gray dash
  ctx.lineWidth = 2;
  ctx.moveTo(0, canvas.height / 2);
  ctx.lineTo(canvas.width, canvas.height / 2);
  ctx.stroke();
  ctx.setLineDash([]); // reset
  
  // Reset brush style
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  gameState.canvasInkCount = 0;
  playSound('click');
}

function checkWritingSuccess() {
  if (gameState.canvasInkCount < 20) {
    // Child touched canvas too briefly
    speakText("조금 더 크게 멋지게 한글을 써보세요!");
    return;
  }
  
  // Celebrate Success
  playSound('correct');
  speakText("참 잘했어요! 대단해요!");
  
  // Show cute success badge
  const stamp = document.getElementById('stamping-animation');
  stamp.classList.remove('hidden');
  stamp.classList.add('animate-bounce');
  
  setTimeout(() => {
    stamp.classList.add('hidden');
    stamp.classList.remove('animate-bounce');
    
    // Go to next word
    if (gameState.writingIndex < gameState.writingList.length - 1) {
      gameState.writingIndex++;
      initWritingPractice();
    } else {
      // Completed all words -> transition to battle stage!
      showScreen('battle-screen');
    }
  }, 1500);
}

// Sparkle/Particle effect for kids drawing
function createSparkle(x, y) {
  const particle = document.createElement('div');
  particle.className = 'absolute pointer-events-none text-xl z-50 animate-bounce';
  particle.style.left = `${x}px`;
  particle.style.top = `${y}px`;
  
  const icons = ['⭐', '✨', '🎈', '💖', '🍀'];
  particle.textContent = icons[Math.floor(Math.random() * icons.length)];
  
  document.body.appendChild(particle);
  
  setTimeout(() => {
    particle.remove();
  }, 800);
}


// STAGE 3: Naval Battle (Starlight Cannon Game)
function initBattleGame() {
  gameState.purifiedCount = 0;
  gameState.ourShipsAmmo = [2, 2, 2, 2, 2];
  document.getElementById('battle-counter').textContent = `우리가 물리친 왜군 배: 0 / ${gameState.totalEnemies}대`;
  
  // Render our 5 defensive Ships (3 Panokseons, 2 Geobukseons) in crane-wing (Hagikjin) arc
  renderOurFleet();
  
  // Render enemy Sekibune ships on the right side
  renderEnemyFleet();
 
  // Show the Hansando Briefing Modal on load
  const briefingModal = document.getElementById('hansando-briefing-modal');
  if (briefingModal) {
    briefingModal.classList.remove('hidden');
    briefingModal.classList.remove('opacity-0');
    briefingModal.classList.remove('pointer-events-none');
  }
 
  // Grand general voice starts automatically immediately
  speakText("나를 따르라! 권이도 대장군님! 승리의 한산도 대첩 작전 회의에 오신 것을 환영해요! 아래 시작 버튼을 꼭 누르고 나쁜 왜군들을 물리치러 가요!");
}
 
function startHansandoBattle() {
  const briefingModal = document.getElementById('hansando-briefing-modal');
  if (briefingModal) {
    briefingModal.classList.add('opacity-0');
    briefingModal.classList.add('pointer-events-none');
    setTimeout(() => {
      briefingModal.classList.add('hidden');
    }, 500);
  }
  
  // High-spirited General's shout - Soft, warm, yet brave and confident!
  speakText("나를 따르라! 우리에겐 5척의 단단한 거북선과 판옥선이 있으며, 각각 2발의 화포를 충전해 두었느니라! 멋진 학익진을 펼쳐 10척의 왜군 세키부네를 모두 물리치자! 발사!");
}

function renderOurFleet() {
  const container = document.getElementById('our-fleet');
  container.innerHTML = '';
  
  // Generate coordinates for crane wing (Hagikjin) arc
  // We want 5 ships: 3 Panokseons, 2 Geobukseons.
  // Arranged in a beautiful half-circle on the left half of the harbor.
  const numShips = 5;
  const startAngle = -Math.PI / 2.8; // roughly -64 deg
  const endAngle = Math.PI / 2.8;   // roughly 64 deg
  
  for (let i = 0; i < numShips; i++) {
    // 3 Panokseons, 2 Geobukseons
    // Indices 1, 2 are Geobukseons (center-ish), indices 0, 3, 4 are Panokseons
    const isGeobukseon = (i === 1 || i === 2);
    let label = '';
    let shipImgSrc = '';
    
    if (isGeobukseon) {
      label = `거북선 ${i}`;
      shipImgSrc = 'src/assets/images/cute_turtle_ship_1782397504724.jpg';
    } else {
      const panIndex = i === 0 ? 1 : (i === 3 ? 2 : 3);
      label = `판옥선 ${panIndex}`;
      shipImgSrc = 'src/assets/images/panokseon_ship_1782398403552.jpg';
    }
    
    // Circle formula centered at x: -40, y: 50% height
    const ratio = i / (numShips - 1);
    const angle = startAngle + ratio * (endAngle - startAngle);
    
    const xPercent = Math.cos(angle) * 30 + 8;  // 8% to 38% width
    const yPercent = 50 + Math.sin(angle) * 38; // 12% to 88% height
    
    const shipDiv = document.createElement('button');
    shipDiv.id = `our-ship-${i}`;
    shipDiv.className = `absolute z-20 transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2 bubble-btn p-1 flex flex-col items-center select-none focus:outline-none pointer-events-auto cursor-pointer`;
    shipDiv.style.left = `${xPercent}%`;
    shipDiv.style.top = `${yPercent}%`;
    
    // Graphic styling - REAL SHIP IMAGE! No simple circles anymore!
    const shipImg = document.createElement('img');
    shipImg.id = `ship-img-${i}`;
    shipImg.src = shipImgSrc;
    shipImg.alt = label;
    shipImg.className = `w-16 h-16 md:w-20 md:h-20 object-cover rounded-2xl border-4 ${
      isGeobukseon ? 'border-emerald-400' : 'border-sky-400'
    } shadow-lg relative transition-all duration-300`;
    shipImg.referrerPolicy = 'no-referrer';
    
    // Name Label
    const shipLabel = document.createElement('span');
    shipLabel.className = `text-[10px] md:text-xs font-bold px-1.5 py-0.5 mt-1 rounded-full ${
      isGeobukseon ? 'bg-emerald-500 text-white' : 'bg-sky-500 text-white'
    } shadow-sm whitespace-nowrap`;
    shipLabel.textContent = label;

    // Ammunition Label (⭐⭐)
    const ammoLabel = document.createElement('span');
    ammoLabel.id = `ship-ammo-${i}`;
    ammoLabel.className = `text-xs font-black mt-1 text-vibrant-amberText px-1.5 py-0.2 bg-amber-100 rounded-lg border border-amber-300 whitespace-nowrap`;
    ammoLabel.textContent = '⭐'.repeat(gameState.ourShipsAmmo[i]);
    
    shipDiv.appendChild(shipImg);
    shipDiv.appendChild(shipLabel);
    shipDiv.appendChild(ammoLabel);
    
    // Add Click action to Shoot Cannon!
    shipDiv.onclick = () => fireStarlightCannon(i, isGeobukseon, xPercent, yPercent);
    
    container.appendChild(shipDiv);
  }
}

function renderEnemyFleet() {
  const container = document.getElementById('enemy-fleet');
  container.innerHTML = '';
  
  // Arrange enemies on the right side
  // 10 enemy Sekibune ships arranged in a neat double-column grid (5 rows x 2 columns)
  for (let i = 0; i < gameState.totalEnemies; i++) {
    const row = i % 5;
    const col = Math.floor(i / 5);
    
    const enemyX = 70 + col * 15; // 70% and 85% width
    const enemyY = 13 + row * 18; // spaced vertically from 13% to 85%
    
    const enemyDiv = document.createElement('div');
    enemyDiv.id = `enemy-ship-${i}`;
    enemyDiv.className = `absolute z-20 transform -translate-x-1/2 -translate-y-1/2 transition-all duration-700 flex flex-col items-center cursor-default select-none`;
    enemyDiv.style.left = `${enemyX}%`;
    enemyDiv.style.top = `${enemyY}%`;
    
    // Image container representing Sekibune
    const itemContainer = document.createElement('div');
    itemContainer.className = 'relative w-16 h-16 flex items-center justify-center';
    
    // Real Sekibune Ship Image instead of circular div!
    const shipImg = document.createElement('img');
    shipImg.id = `enemy-visual-${i}`;
    shipImg.src = 'src/assets/images/sekibune_ship_1782398419541.jpg';
    shipImg.alt = `세키부네 ${i + 1}`;
    shipImg.className = 'w-14 h-14 object-cover border-4 border-rose-400 rounded-2xl shadow-md transition-all duration-300';
    shipImg.referrerPolicy = 'no-referrer';
    
    itemContainer.appendChild(shipImg);
    
    // Add a text speech balloon placeholder
    const bubble = document.createElement('div');
    bubble.id = `enemy-bubble-${i}`;
    bubble.className = 'absolute -top-10 bg-white text-gray-700 text-[10px] font-bold py-1 px-2 rounded-lg shadow border border-gray-200 opacity-0 transition-all duration-300 whitespace-nowrap pointer-events-none z-30';
    bubble.textContent = '흥! 심술 부릴 거야!';
    itemContainer.appendChild(bubble);
    
    // Enemy ship description / identity tag
    const nameLabel = document.createElement('span');
    nameLabel.id = `enemy-label-${i}`;
    nameLabel.className = 'text-[9px] font-bold bg-rose-500 text-white px-1.5 py-0.5 mt-1 rounded-full shadow-sm whitespace-nowrap';
    nameLabel.textContent = `세키부네 ${i + 1}`;
    
    enemyDiv.appendChild(itemContainer);
    enemyDiv.appendChild(nameLabel);
    
    container.appendChild(enemyDiv);
    
    // Make enemy bob up and down
    animateEnemyBobbing(enemyDiv, i);
  }
}

function animateEnemyBobbing(element, index) {
  let offset = 0;
  let direction = 1;
  const speed = 0.05 + index * 0.01;
  
  function bob() {
    if (gameState.currentStage !== 'battle') return;
    offset += speed * direction;
    if (Math.abs(offset) > 6) {
      direction *= -1;
    }
    
    // Extract base position to keep bobbing stable
    const yVal = parseFloat(element.style.top);
    element.style.transform = `translate(-50%, calc(-50% + ${offset}px))`;
    requestAnimationFrame(bob);
  }
  requestAnimationFrame(bob);
}

// Shooting Mechanics
function fireStarlightCannon(shipIndex, isGeobukseon, startX, startY) {
  // Find closest active (unpurified) enemy ship to lock on!
  let targetIndex = -1;
  let minDistance = 9999;
  
  for (let i = 0; i < gameState.totalEnemies; i++) {
    const enemyEl = document.getElementById(`enemy-ship-${i}`);
    if (enemyEl && !enemyEl.classList.contains('purified')) {
      const eX = parseFloat(enemyEl.style.left);
      const eY = parseFloat(enemyEl.style.top);
      const dist = Math.hypot(eX - startX, eY - startY);
      if (dist < minDistance) {
        minDistance = dist;
        targetIndex = i;
      }
    }
  }
  
  // If all enemies are already purified, do nothing
  if (targetIndex === -1) return;
  
  // Ammunition check for the clicked ship
  if (gameState.ourShipsAmmo[shipIndex] <= 0) {
    speakText("이 배는 화포를 모두 쏘았어요! 다른 멋진 배를 터치해 주세요!");
    return;
  }
  
  // Consume ammunition
  gameState.ourShipsAmmo[shipIndex]--;
  playSound('fire');
  
  // Update Ammo UI
  const ammoLabel = document.getElementById(`ship-ammo-${shipIndex}`);
  if (ammoLabel) {
    ammoLabel.textContent = '⭐'.repeat(gameState.ourShipsAmmo[shipIndex]) || '비어있음';
  }
  
  // Keep ships in full color even when ammunition is spent
  
  // Animate friendly ship recoil
  const shipEl = document.getElementById(`our-ship-${shipIndex}`);
  if (shipEl) {
    shipEl.classList.add('scale-95', '-translate-x-2');
    setTimeout(() => {
      shipEl.classList.remove('scale-95', '-translate-x-2');
    }, 150);
  }
  
  // Generate visual projectile
  const arena = document.getElementById('battle-arena');
  const projectile = document.createElement('div');
  projectile.className = `absolute z-30 w-8 h-8 rounded-full flex items-center justify-center text-lg transform -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none`;
  projectile.style.left = `${startX}%`;
  projectile.style.top = `${startY}%`;
  projectile.textContent = isGeobukseon ? '⭐' : '🌟';
  projectile.style.filter = 'drop-shadow(0 0 10px #facc15)';
  arena.appendChild(projectile);
  
  // Target position
  const targetEl = document.getElementById(`enemy-ship-${targetIndex}`);
  const targetX = parseFloat(targetEl.style.left);
  const targetY = parseFloat(targetEl.style.top);
  
  // Bezier curve control point (gives the flight a lovely arched rainbow path!)
  const p0 = { x: startX, y: startY };
  const p2 = { x: targetX, y: targetY };
  // The curve rises high in the sky (which is lower Y percent value)
  const midX = (startX + targetX) / 2;
  const midY = (startY + targetY) / 2;
  const p1 = { x: midX, y: Math.max(5, midY - 30) }; // beautiful arch upward!
  
  const startTime = performance.now();
  const duration = 650; // 0.65 seconds for visual perfection
  
  function animateCurve(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Quadratic Bezier interpolation formula
    const mt = 1 - progress;
    const currentX = mt * mt * p0.x + 2 * mt * progress * p1.x + progress * progress * p2.x;
    const currentY = mt * mt * p0.y + 2 * mt * progress * p1.y + progress * progress * p2.y;
    
    projectile.style.left = `${currentX}%`;
    projectile.style.top = `${currentY}%`;
    
    // Create gorgeous glowing star trails
    if (Math.random() < 0.4) {
      createSparkleTrail(currentX, currentY);
    }
    
    if (progress < 1) {
      requestAnimationFrame(animateCurve);
    } else {
      projectile.remove();
      purifyEnemyShip(targetIndex);
    }
  }
  requestAnimationFrame(animateCurve);
}

function createSparkleTrail(xPercent, yPercent) {
  const arena = document.getElementById('battle-arena');
  if (!arena) return;
  const trail = document.createElement('div');
  trail.className = 'absolute pointer-events-none text-xs z-20 transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2 opacity-100 scale-100';
  trail.style.left = `${xPercent}%`;
  trail.style.top = `${yPercent}%`;
  
  const stars = ['✨', '⭐', '💫', '💛', '🌈'];
  trail.textContent = stars[Math.floor(Math.random() * stars.length)];
  arena.appendChild(trail);
  
  setTimeout(() => {
    trail.style.opacity = '0';
    trail.style.transform = 'translate(-50%, -50%) scale(0.5) translateY(5px)';
  }, 50);
  
  setTimeout(() => {
    trail.remove();
  }, 350);
}

function purifyEnemyShip(enemyIndex) {
  const enemyEl = document.getElementById(`enemy-ship-${enemyIndex}`);
  if (!enemyEl || enemyEl.classList.contains('purified')) return;
  
  // Mark as purified
  enemyEl.classList.add('purified');
  gameState.purifiedCount++;
  
  // Play positive chime
  playSound('purify');
  
  // Update scoreboard
  document.getElementById('battle-counter').textContent = `우리가 물리친 왜군 배: ${gameState.purifiedCount} / ${gameState.totalEnemies}대`;
  
  // Trigger magical transformation & disappearance on target!
  const visual = document.getElementById(`enemy-visual-${enemyIndex}`);
  const label = document.getElementById(`enemy-label-${enemyIndex}`);
  
  // Dynamic colorful transition before disappearing!
  if (visual) {
    visual.className = 'w-14 h-14 bg-emerald-100 border-4 border-emerald-400 rounded-full flex items-center justify-center shadow-lg transform rotate-45 scale-110 transition-all duration-300';
  }
  
  if (label) {
    label.className = 'text-[9px] font-bold bg-emerald-500 text-white px-1.5 py-0.5 mt-1 rounded-full shadow-sm';
    label.textContent = `물리침!`;
  }
  
  // Spawn stars!
  const rect = enemyEl.getBoundingClientRect();
  for (let s = 0; s < 12; s++) {
    createSparkle(rect.left + Math.random() * 40 - 20, rect.top + Math.random() * 40 - 20);
  }

  // Fade out, shrink, and completely remove the enemy ship
  setTimeout(() => {
    enemyEl.style.transition = 'all 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    enemyEl.style.opacity = '0';
    enemyEl.style.transform = 'translate(-50%, -50%) scale(0) rotate(180deg)';
    
    // Completely hide after transition finishes
    setTimeout(() => {
      enemyEl.style.display = 'none';
    }, 800);
  }, 150);
  
  // General encouragement
  if (gameState.purifiedCount === 5) {
    speakText("절반이나 물리쳤어요! 이도 장군님, 대단해요!");
  } else if (gameState.purifiedCount === gameState.totalEnemies) {
    // All enemies purified -> Win!
    setTimeout(() => {
      showScreen('victory-screen');
    }, 1500);
  }
}


// Confetti celebration animation for Victory screen
function launchConfetti() {
  const container = document.getElementById('victory-screen');
  const colors = ['#f43f5e', '#3b82f6', '#10b981', '#fbbf24', '#8b5cf6', '#ec4899'];
  
  for (let i = 0; i < 60; i++) {
    const particle = document.createElement('div');
    particle.className = 'absolute pointer-events-none w-3 h-3 rounded-sm z-50';
    particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `-10px`;
    
    const speed = 2 + Math.random() * 4;
    const rotSpeed = Math.random() * 360;
    const horizontalWave = Math.random() * 30 - 15;
    
    container.appendChild(particle);
    
    let currentY = -10;
    let currentX = parseFloat(particle.style.left);
    let rot = 0;
    
    function fall() {
      currentY += speed;
      rot += 5;
      particle.style.top = `${currentY}px`;
      particle.style.transform = `rotate(${rot}deg) translateX(${Math.sin(currentY / 10) * 10}px)`;
      
      if (currentY < window.innerHeight) {
        requestAnimationFrame(fall);
      } else {
        particle.remove();
      }
    }
    requestAnimationFrame(fall);
  }
  
  speakText("권이도 장군님 대승리! 5척의 정예 배로 10척의 왜군 배를 멋지게 물리쳤어요! 이순신 장군님과 권이도 장군님이 두 손을 꼭 잡고 행복한 얼굴로 우리 조선을 안전하게 지켜내었답니다! 너무 고마워요!");
}

// Reset Game to start
function restartGame() {
  gameState.encyclopediaIndex = 0;
  gameState.writingIndex = 0;
  gameState.purifiedCount = 0;
  showScreen('start-screen');
}

// Mute button handler
function toggleSound() {
  gameState.soundEnabled = !gameState.soundEnabled;
  const icon = document.getElementById('sound-icon');
  if (gameState.soundEnabled) {
    icon.innerHTML = '<path d="M11 5L6 9H2v6h4l5 4V5z"></path><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>';
    speakText("소리가 켜졌어요!");
  } else {
    icon.innerHTML = '<path d="M11 5L6 9H2v6h4l5 4V5z"></path><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>';
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

// Start screen welcome speak
window.addEventListener('DOMContentLoaded', () => {
  // Setup nice icon support on static HTML
  if (window.lucide) {
    window.lucide.createIcons();
  }
  
  // Welcome Speech triggering
  setTimeout(() => {
    speakText("안녕! 나는 바다를 수호하는 꼬마대장 권이도 장군님이야! 나와 함께 튼튼한 거북선이랑 판옥선을 알아보고 한글 쓰기 모험을 떠나볼까? 아래 초록색 단추를 꾹 눌러줘!");
  }, 1000);
});
