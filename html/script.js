let gameConfig = null;
let availableKeys = [];
let uiConfig = null;
let isGameActive = false;

let currentKey = null;
let successCount = 0;
let requiredSuccess = 6;
let timePerKey = 1500;
let timerInterval = null;
let timeRemaining = 0;

// DOM要素
const gameContainer = document.getElementById('game-container');
const difficultyName = document.getElementById('difficulty-name');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const keyDisplay = document.getElementById('key-display');
const ringProgress = document.getElementById('ring-progress');
const resultDisplay = document.getElementById('result-display');
const resultText = document.getElementById('result-text');

// 円周の長さ
const CIRCUMFERENCE = 2 * Math.PI * 90;

// NUIメッセージリスナー
window.addEventListener('message', (event) => {
    const data = event.data;
    
    if (data.action === 'startGame') {
        gameConfig = data.config;
        availableKeys = data.keys || ['E', 'Q', 'R', 'F'];
        uiConfig = data.uiConfig || {};
        startGame();
    }
});

// キー入力リスナー
document.addEventListener('keydown', (event) => {
    if (!isGameActive || !currentKey) return;
    
    const pressedKey = event.key.toUpperCase();
    
    if (pressedKey === currentKey) {
        onKeySuccess();
    } else if (availableKeys.includes(pressedKey)) {
        onKeyFail();
    }
});

// ESCで閉じる
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isGameActive) {
        endGame(false);
    }
});

function startGame() {
    // 初期化
    successCount = 0;
    requiredSuccess = gameConfig.requiredSuccess || 6;
    timePerKey = gameConfig.timePerKey || 1500;
    isGameActive = true;
    
    // UI初期化
    difficultyName.textContent = gameConfig.name || 'NORMAL';
    updateProgress();
    resultDisplay.classList.add('hidden');
    
    // リングの初期化
    ringProgress.style.strokeDasharray = CIRCUMFERENCE;
    ringProgress.style.strokeDashoffset = 0;
    
    // 表示
    gameContainer.classList.remove('hidden');
    setTimeout(() => {
        gameContainer.classList.add('visible');
    }, 10);
    
    // 少し待ってから開始
    setTimeout(() => {
        showNextKey();
    }, 500);
}

function showNextKey() {
    if (!isGameActive) return;
    
    // ランダムにキーを選択
    currentKey = availableKeys[Math.floor(Math.random() * availableKeys.length)];
    
    // 表示を更新
    keyDisplay.textContent = currentKey;
    keyDisplay.className = 'key-display';
    
    // タイマーリセット
    timeRemaining = timePerKey;
    ringProgress.style.strokeDashoffset = 0;
    ringProgress.className = 'ring-progress';
    
    // タイマー開始
    startTimer();
}

function startTimer() {
    const startTime = Date.now();
    const shrinkSpeed = gameConfig.shrinkSpeed || 1.0;
    
    if (timerInterval) {
        clearInterval(timerInterval);
    }
    
    timerInterval = setInterval(() => {
        if (!isGameActive) {
            clearInterval(timerInterval);
            return;
        }
        
        const elapsed = Date.now() - startTime;
        timeRemaining = timePerKey - elapsed;
        
        // リングの更新
        const progress = elapsed / timePerKey;
        const offset = CIRCUMFERENCE * progress;
        ringProgress.style.strokeDashoffset = offset;
        
        // 色の変更
        if (progress > 0.7) {
            ringProgress.className = 'ring-progress danger';
        } else if (progress > 0.5) {
            ringProgress.className = 'ring-progress warning';
        }
        
        // 時間切れ
        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            onKeyFail();
        }
    }, 16);
}

function onKeySuccess() {
    clearInterval(timerInterval);
    
    successCount++;
    updateProgress();
    
    // 成功エフェクト
    keyDisplay.classList.add('success');
    
    // クリアチェック
    if (successCount >= requiredSuccess) {
        setTimeout(() => {
            endGame(true);
        }, 300);
    } else {
        // 次のキー
        setTimeout(() => {
            showNextKey();
        }, 400);
    }
}

function onKeyFail() {
    clearInterval(timerInterval);
    isGameActive = false;
    
    // 失敗エフェクト
    keyDisplay.classList.add('fail');
    
    setTimeout(() => {
        endGame(false);
    }, 500);
}

function updateProgress() {
    const percent = (successCount / requiredSuccess) * 100;
    progressFill.style.width = percent + '%';
    progressText.textContent = `${successCount} / ${requiredSuccess}`;
}

function endGame(success) {
    isGameActive = false;
    clearInterval(timerInterval);
    
    // 結果表示
    resultText.textContent = success ? 'SUCCESS' : 'FAILED';
    resultText.className = 'result-text ' + (success ? 'success' : 'fail');
    resultDisplay.classList.remove('hidden');
    
    // フェードアウトして終了
    setTimeout(() => {
        gameContainer.classList.add('fade-out');
        
        setTimeout(() => {
            gameContainer.classList.remove('visible', 'fade-out');
            gameContainer.classList.add('hidden');
            
            // FiveM に結果を送信
            fetch('https://in_qte_minigame/gameResult', {
                method: 'POST',
                body: JSON.stringify({ success: success })
            });
        }, 300);
    }, success ? 800 : 1000);
}

// 閉じる
function closeGame() {
    fetch('https://in_qte_minigame/closeGame', {
        method: 'POST',
        body: JSON.stringify({})
    });
}
