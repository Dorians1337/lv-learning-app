const testMode = new URLSearchParams(window.location.search).get('testMode') === 'true';

let questions = [];
let defeatTimeout = null;
let currentTier = 1;
let pendingTier = null;
let currentQuestionIndex = 0;
let selectedAnswer = null;
let mistakeLog = [];
let isAnswerChecked = false;
let redHearts = 3;
let goldHearts = 0;
let blackHearts = 0;
let whiteHearts = 0;
let currentStreak = 0;
let totalCorrectAnswers = 0;
let heartProgressCount = 0;
let hasUsedHintForCurrentQuestion = false;
let hintMessageTimeout = null;

const INTRO_STORAGE_KEY = 'hasSeenIntro';

const soundManager = {
    enabled: true,
    audioContext: null,
    initialize() {
        if (!this.enabled) return;
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        if (!this.audioContext) {
            this.audioContext = new AudioCtor();
        }
    },
    playTone(frequency, duration, type = 'sine', volume = 0.04) {
        if (!this.enabled || !this.audioContext) return;
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        const oscillator = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;
        gain.gain.value = volume;

        oscillator.connect(gain);
        gain.connect(this.audioContext.destination);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    },
    play(eventName) {
        const presets = {
            correct: { frequency: 520, duration: 0.12, type: 'triangle', volume: 0.05 },
            wrong: { frequency: 180, duration: 0.18, type: 'sawtooth', volume: 0.05 },
            button: { frequency: 360, duration: 0.08, type: 'square', volume: 0.03 },
            menu: { frequency: 220, duration: 0.22, type: 'sine', volume: 0.025 }
        };

        if (!presets[eventName]) return;
        this.initialize();
        const { frequency, duration, type, volume } = presets[eventName];
        this.playTone(frequency, duration, type, volume);
    },
    toggleMute() {
        this.enabled = !this.enabled;
        const toggle = document.getElementById('sound-toggle');
        if (toggle) {
            toggle.textContent = this.enabled ? '🔊' : '🔇';
        }
    }
};

function showMainMenu() {
    const introOverlay = document.getElementById('intro-overlay');
    const gameScreen = document.getElementById('game-screen');
    const gameOverScreen = document.getElementById('game-over-screen');
    const victoryScreen = document.getElementById('victory-screen');

    introOverlay.classList.remove('hidden');
    gameScreen.classList.remove('active');
    gameOverScreen.classList.remove('active');
    victoryScreen.classList.remove('active');
    localStorage.removeItem(INTRO_STORAGE_KEY);
}

function initIntroFlow() {
    const introOverlay = document.getElementById('intro-overlay');
    const introButton = document.getElementById('intro-button');
    const soundToggle = document.getElementById('sound-toggle');

    if (soundToggle) {
        soundToggle.addEventListener('click', () => {
            soundManager.toggleMute();
        });
    }

    introOverlay.classList.remove('hidden');
    soundManager.play('menu');
    introButton.addEventListener('click', () => {
        soundManager.play('button');
        localStorage.setItem(INTRO_STORAGE_KEY, 'true');
        introOverlay.classList.add('hidden');
        initGame();
    });
}

function initGame() {
    clearTimeout(defeatTimeout);
    defeatTimeout = null;
    currentTier = 1;
    pendingTier = null;
    questions = getTierQuestions(currentTier);
    window.currentTier = currentTier;
    window.questions = questions;
    currentQuestionIndex = 0;
    mistakeLog = [];
    redHearts = 3;
    goldHearts = 0;
    blackHearts = 0;
    whiteHearts = 0;
    currentStreak = 0;
    totalCorrectAnswers = 0;
    heartProgressCount = 0;
    isAnswerChecked = false;
    selectedAnswer = null;
    hasUsedHintForCurrentQuestion = false;

    updateHeartProgressDisplay();
    updateStatusDisplay();
    showScreen('game-screen');
    loadQuestion();
}

function getTotalHearts() {
    return redHearts + goldHearts + blackHearts + whiteHearts;
}

function canUseHint() {
    if (isAnswerChecked || hasUsedHintForCurrentQuestion) return false;
    if (goldHearts <= 0) return false;
    const totalHearts = getTotalHearts();
    if (totalHearts === 1 && goldHearts === 1) return false;
    return true;
}

function showTemporaryFeedback(message, type) {
    const feedbackDiv = document.getElementById('feedback');
    feedbackDiv.className = `feedback ${type}`;
    feedbackDiv.textContent = message;

    if (hintMessageTimeout) {
        clearTimeout(hintMessageTimeout);
    }

    hintMessageTimeout = setTimeout(() => {
        if (!isAnswerChecked) {
            feedbackDiv.textContent = '';
            feedbackDiv.className = 'feedback';
        }
    }, 1400);
}

function updateActionLabels() {
    document.getElementById('hint-action').textContent = 'HINT -1 💛';
}

function showLevelModal(title, message) {
    const modal = document.getElementById('level-modal');
    document.getElementById('level-modal-title').textContent = title;
    document.getElementById('level-modal-text').textContent = message;
    modal.classList.add('visible');
}

function hideLevelModal() {
    document.getElementById('level-modal').classList.remove('visible');
}

function continueAfterLevelUp() {
    if (pendingTier === null) {
        return;
    }

    blackHearts = Math.min(blackHearts + 1, 3);
    hideLevelModal();
    currentTier = pendingTier;
    pendingTier = null;
    questions = getTierQuestions(currentTier);
    window.currentTier = currentTier;
    window.questions = questions;
    currentQuestionIndex = 0;
    isAnswerChecked = false;
    selectedAnswer = null;
    hasUsedHintForCurrentQuestion = false;
    document.getElementById('feedback').className = 'feedback';
    document.getElementById('feedback').textContent = '';
    updateHeartProgressDisplay();
    updateStatusDisplay();
    loadQuestion();
}

function shuffleArray(items) {
    const clone = [...items];
    for (let i = clone.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [clone[i], clone[j]] = [clone[j], clone[i]];
    }
    return clone;
}

function getTierQuestions(tier) {
    const tierQuestions = [...tieredQuestions[tier]];
    return testMode ? tierQuestions : shuffleArray(tierQuestions);
}

function loadQuestion() {
    if (currentQuestionIndex >= questions.length) {
        if (currentTier >= 3) {
            showScreen('victory-screen');
            return;
        }

        pendingTier = currentTier + 1;
        showLevelModal(
            `Difficulty level ${pendingTier} achieved`,
            `You cleared all of level ${currentTier}. Ready for the next challenge?`
        );
        return;
    }

    isAnswerChecked = false;
    selectedAnswer = null;
    hasUsedHintForCurrentQuestion = false;
    document.getElementById('feedback').className = 'feedback';
    document.getElementById('feedback').textContent = '';
    document.getElementById('check-action').textContent = 'CHECK';
    document.getElementById('check-action').disabled = false;
    updateActionLabels();
    document.getElementById('hint-action').disabled = !canUseHint();

    const q = questions[currentQuestionIndex];
    document.getElementById('game-prompt').textContent = q.prompt;
    document.getElementById('target-word').textContent = q.target;

    const hardBadge = document.getElementById('hard-badge');
    hardBadge.style.display = q.isHard ? 'inline-flex' : 'none';

    const displayOptions = testMode ? [...q.options] : shuffleArray(q.options);
    const optionsDiv = document.getElementById('options');
    optionsDiv.innerHTML = '';
    optionsDiv.classList.toggle('hard-grid', Array.isArray(displayOptions) && displayOptions.length >= 6);

    displayOptions.forEach((option, index) => {
        const button = document.createElement('button');
        button.className = 'option-btn';
        button.dataset.testid = 'option';
        button.innerText = `${index + 1}.   ${option}`;
        button.disabled = false;
        button.style.opacity = '1';
        button.style.textDecoration = 'none';
        button.onclick = () => {
            if (!isAnswerChecked) {
                selectOption(button, option);
            }
        };
        optionsDiv.appendChild(button);
    });

    if (displayOptions.length <= 4) {
        optionsDiv.classList.remove('hard-grid');
    } else {
        optionsDiv.classList.add('hard-grid');
    }

    const progressPercent = (currentQuestionIndex / questions.length) * 100;
    document.getElementById('progress').style.width = `${progressPercent}%`;
}

function selectOption(button, option) {
    if (isAnswerChecked) return;

    document.querySelectorAll('.option-btn').forEach(btn => btn.classList.remove('selected'));
    button.classList.add('selected');
    selectedAnswer = option;
    checkAnswer();
}

function handleKeyboardAdvance(event) {
    const introOverlay = document.getElementById('intro-overlay');
    const isIntroVisible = introOverlay && !introOverlay.classList.contains('hidden');

    if (event.key === 'Enter' && isIntroVisible) {
        event.preventDefault();
        document.getElementById('intro-button')?.click();
        return;
    }

    const levelModal = document.getElementById('level-modal');
    if (event.key === 'Enter' && levelModal.classList.contains('visible')) {
        event.preventDefault();
        continueAfterLevelUp();
        return;
    }

    const activeScreen = document.querySelector('.screen.active')?.id;
    if (activeScreen !== 'game-screen') return;

    if (/^[1-6]$/.test(event.key)) {
        event.preventDefault();
        document.querySelectorAll('.option-btn')[Number(event.key) - 1]?.click();
        return;
    }

    if (event.key.toLowerCase() === 'h') {
        event.preventDefault();
        useHint();
        return;
    }

    if (event.key !== 'Enter') return;

    event.preventDefault();

    if (!isAnswerChecked) {
        if (selectedAnswer) {
            checkAnswer();
        }
        return;
    }

    if (getTotalHearts() <= 0) {
        showDefeatScreen();
        return;
    }

    currentQuestionIndex++;
    loadQuestion();
}

function showDefeatScreen() {
    clearTimeout(defeatTimeout);
    defeatTimeout = null;
    const summaryText = `You missed ${mistakeLog.length} question${mistakeLog.length === 1 ? '' : 's'} this run.`;
    const gameOverSummary = document.getElementById('game-over-summary');
    if (gameOverSummary) {
        gameOverSummary.textContent = summaryText;
    }
    showScreen('game-over-screen');
}

function handleButtonClick() {
    soundManager.play('button');

    if (!isAnswerChecked) {
        checkAnswer();
        return;
    }

    if (getTotalHearts() <= 0) {
        showDefeatScreen();
        return;
    }

    currentQuestionIndex++;
    loadQuestion();
}

function useHint() {
    soundManager.play('button');

    if (!canUseHint()) {
        showTemporaryFeedback('Yellow hearts cannot be used at this time', 'wrong');
        return;
    }

    const q = questions[currentQuestionIndex];
    const wrongOptions = q.options.filter(option => option !== q.correct);

    if (wrongOptions.length === 0) {
        showTemporaryFeedback('No hint available for this question.', 'wrong');
        return;
    }

    goldHearts--;
    hasUsedHintForCurrentQuestion = true;
    document.getElementById('hint-action').disabled = true;

    const buttons = Array.from(document.querySelectorAll('.option-btn'));
    const optionToRemove = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
    const targetButton = buttons.find((button) => button.textContent.replace(/^\d+\.\s*/, '') === optionToRemove);

    if (targetButton) {
        targetButton.disabled = true;
        targetButton.style.opacity = '0.35';
        targetButton.style.textDecoration = 'line-through';
    }

    updateStatusDisplay();
    showTemporaryFeedback('Hint used: one wrong option removed.', 'correct');
}

function checkAnswer() {
    const feedbackDiv = document.getElementById('feedback');
    if (!selectedAnswer) {
        feedbackDiv.className = 'feedback wrong';
        feedbackDiv.textContent = 'Please select an option first!';
        soundManager.play('wrong');
        return;
    }

    isAnswerChecked = true;
    document.getElementById('check-action').textContent = 'CONTINUE';
    document.getElementById('check-action').disabled = false;
    document.getElementById('hint-action').disabled = true;

    const q = questions[currentQuestionIndex];
    const answerButtons = document.querySelectorAll('.option-btn');

    answerButtons.forEach((button) => {
        button.disabled = true;
        if (button.textContent.replace(/^\d+\.\s*/, '') === q.correct) {
            button.classList.add('is-correct');
        } else if (button.textContent.replace(/^\d+\.\s*/, '') === selectedAnswer) {
            button.classList.add('is-wrong');
        }
        button.classList.remove('selected');
    });

    if (selectedAnswer === q.correct) {
        feedbackDiv.className = 'feedback correct';
        soundManager.play('correct');
        heartProgressCount++;
        currentStreak++;
        totalCorrectAnswers++;

        if (heartProgressCount >= 10) {
            heartProgressCount = 0;
            if (redHearts < 5) {
                redHearts++;
            }
        }

        if (q.isHard) {
            if (goldHearts < 3) {
                goldHearts++;
            }
            feedbackDiv.textContent = '✓ Correct solution! 💛 Gold heart earned!';
        } else {
            feedbackDiv.textContent = '✓ Correct solution!';
        }
    } else {
        const mistakeEntry = {
            tier: currentTier,
            prompt: q.prompt,
            target: q.target,
            selectedAnswer,
            correct: q.correct
        };

        const isAlreadyRecorded = mistakeLog.some((entry) =>
            entry.tier === mistakeEntry.tier &&
            entry.prompt === mistakeEntry.prompt &&
            entry.target === mistakeEntry.target
        );

        if (!isAlreadyRecorded) {
            mistakeLog.push(mistakeEntry);
        }

        feedbackDiv.className = 'feedback wrong';
        feedbackDiv.textContent = `✕ Wrong. Correct answer was: ${q.correct}`;
        soundManager.play('wrong');
        currentStreak = 0;

        if (blackHearts > 0) {
            blackHearts--;
            whiteHearts++;
            feedbackDiv.textContent = `✕ Wrong. Correct answer was: ${q.correct} — Black Heart cracked into a White Heart.`;
        } else if (whiteHearts > 0) {
            whiteHearts--;
            feedbackDiv.textContent = `✕ Wrong. Correct answer was: ${q.correct} — White Heart destroyed.`;
        } else if (redHearts > 0) {
            redHearts--;
        } else if (goldHearts > 0) {
            goldHearts--;
        }

        document.querySelectorAll('.option-btn').forEach((button) => {
            button.disabled = true;
        });

        document.getElementById('hint-action').disabled = true;
        document.getElementById('check-action').disabled = false;

        if (getTotalHearts() <= 0) {
            defeatTimeout = setTimeout(() => {
                showDefeatScreen();
            }, 900);
        }
    }

    updateHeartProgressDisplay();
    updateStatusDisplay();
}

function buyGoldHeart() {
    if (currentStreak < 3 || goldHearts >= 3) {
        if (currentStreak < 3) {
            showTemporaryFeedback('Not enough streak points!', 'wrong');
        }
        return;
    }

    currentStreak -= 3;
    goldHearts++;
    updateStatusDisplay();
    showTemporaryFeedback('💛 Gold heart purchased!', 'correct');
}

function buyBlackHeart() {
    if (currentStreak < 10 || blackHearts >= 3) {
        if (currentStreak < 10) {
            showTemporaryFeedback('Not enough streak points!', 'wrong');
        }
        return;
    }

    currentStreak -= 10;
    blackHearts++;
    updateStatusDisplay();
    showTemporaryFeedback('🖤 Black heart purchased!', 'correct');
}

function updateStatusDisplay() {
    const redText = '❤️'.repeat(Math.max(redHearts, 0));
    const goldText = '💛'.repeat(Math.max(goldHearts, 0));
    const blackText = '🖤'.repeat(Math.max(blackHearts, 0));
    const whiteText = '🤍'.repeat(Math.max(whiteHearts, 0));
    document.getElementById('hearts-display').textContent = redText + goldText + blackText + whiteText;
    updateActionLabels();
    document.getElementById('hint-action').disabled = !canUseHint();
    document.getElementById('shop-btn').disabled = currentStreak < 3 || goldHearts >= 3;
    document.getElementById('black-shop-btn').disabled = currentStreak < 10 || blackHearts >= 3;
    document.getElementById('streak-display').textContent = `🔥 Streak: ${currentStreak}`;
}

function updateHeartProgressDisplay() {
    document.getElementById('heart-progress').textContent = `${heartProgressCount}/10 ❤️`;
}

function renderMistakeLog() {
    const list = document.getElementById('review-list');
    list.innerHTML = '';

    if (!mistakeLog.length) {
        const empty = document.createElement('div');
        empty.className = 'review-empty';
        empty.textContent = 'No mistakes this run — perfect round!';
        list.appendChild(empty);
        return;
    }

    mistakeLog.forEach((entry, index) => {
        const card = document.createElement('div');
        card.className = 'review-item';
        card.innerHTML = `
            <div class="review-meta">Tier ${entry.tier} • Question ${index + 1}</div>
            <div class="review-prompt">${entry.prompt}</div>
            <div class="review-target">Target: ${entry.target}</div>
            <div class="review-row">
                <span class="review-label">Your answer:</span>
                <span class="review-answer wrong">${entry.selectedAnswer}</span>
            </div>
            <div class="review-row">
                <span class="review-label">Correct answer:</span>
                <span class="review-answer correct">${entry.correct}</span>
            </div>
        `;
        list.appendChild(card);
    });
}

function showReviewScreen(title, subtitle) {
    const reviewTitle = document.getElementById('review-title');
    const reviewSubtitle = document.getElementById('review-subtitle');

    reviewTitle.textContent = title;
    reviewSubtitle.textContent = subtitle;
    renderMistakeLog();
    showScreen('review-screen');
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((screen) => screen.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function resetGame() {
    hideLevelModal();
    mistakeLog = [];
    showMainMenu();
}

document.addEventListener('keydown', handleKeyboardAdvance);
initIntroFlow();
