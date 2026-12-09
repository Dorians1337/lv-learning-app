const testMode = new URLSearchParams(window.location.search).get('testMode') === 'true';
const PERSONAL_BEST_STORAGE_KEY = 'lv-learning-personal-best';

function loadPersonalBest() {
    const storedStats = JSON.parse(localStorage.getItem(PERSONAL_BEST_STORAGE_KEY) || '{"xp":0,"bestStreak":0,"lifetimeXp":0}');
    if (
        !storedStats ||
        !Number.isSafeInteger(storedStats.xp) ||
        !Number.isSafeInteger(storedStats.bestStreak) ||
        storedStats.xp < 0 ||
        storedStats.bestStreak < 0
    ) {
        throw new Error('Stored personal best stats are invalid.');
    }

    const lifetimeXp = storedStats.lifetimeXp === undefined ? storedStats.xp : storedStats.lifetimeXp;
    if (!Number.isSafeInteger(lifetimeXp) || lifetimeXp < 0) {
        throw new Error('Stored lifetime XP is invalid.');
    }

    return { ...storedStats, lifetimeXp };
}

let questions = [];
let defeatTimeout = null;
let personalBest = loadPersonalBest();
let currentTier = 1;
let selectedStartTier = 1;
let pendingTier = null;
let currentQuestionIndex = 0;
let runXp = 0;
let runBestStreak = 0;
let questionResults = [];
let progressQuestionPool = null;
let practiceMode = false;
let practiceQuestionCount = 0;
let selectedAnswer = null;
let wordBankTokens = [];
let selectedWordBankTokenIds = [];
let removedWordBankTokenIds = [];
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
    document.getElementById('instructions-modal').hidden = true;
    const gameScreen = document.getElementById('game-screen');
    const gameOverScreen = document.getElementById('game-over-screen');
    const victoryScreen = document.getElementById('victory-screen');

    clearTimeout(defeatTimeout);
    defeatTimeout = null;
    clearTimeout(hintMessageTimeout);
    hintMessageTimeout = null;
    hideLevelModal();
    pendingTier = null;
    introOverlay.classList.remove('hidden');
    gameScreen.classList.remove('active');
    gameOverScreen.classList.remove('active');
    victoryScreen.classList.remove('active');
    document.getElementById('review-screen').classList.remove('active');
    localStorage.removeItem(INTRO_STORAGE_KEY);
    updateIntroRankDisplay();
    updateTierDescription(selectedStartTier);
}

function initIntroFlow() {
    const introOverlay = document.getElementById('intro-overlay');
    const introButton = document.getElementById('intro-button');
    const instructionsButton = document.getElementById('instructions-btn');
    const soundToggle = document.getElementById('sound-toggle');
    const menuButton = document.getElementById('menu-btn');

    updateIntroRankDisplay();
    updateTierDescription(selectedStartTier);

    if (soundToggle) {
        soundToggle.addEventListener('click', () => {
            soundManager.toggleMute();
        });
    }

    instructionsButton.addEventListener('click', openInstructionsModal);
    document.getElementById('instructions-close').addEventListener('click', closeInstructionsModal);
    document.getElementById('instructions-done').addEventListener('click', closeInstructionsModal);

    menuButton.addEventListener('click', () => {
        soundManager.play('menu');
        showMainMenu();
    });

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
    clearTimeout(hintMessageTimeout);
    hintMessageTimeout = null;
    currentTier = selectedStartTier;
    pendingTier = null;
    practiceMode = false;
    practiceQuestionCount = 0;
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
    runXp = 0;
    runBestStreak = 0;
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
        hintMessageTimeout = null;
        if (!isAnswerChecked) {
            feedbackDiv.textContent = '';
            feedbackDiv.className = 'feedback';
        }
    }, 1400);
}

function updateActionLabels() {
    document.getElementById('hint-action').textContent = 'HINT -1 💛';
}

function openInstructionsModal() {
    document.getElementById('instructions-modal').hidden = false;
    document.getElementById('instructions-close').focus();
}

function closeInstructionsModal() {
    document.getElementById('instructions-modal').hidden = true;
    document.getElementById('instructions-btn').focus();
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

    blackHearts++;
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

function selectStartingTier(tier) {
    if (!Number.isInteger(tier) || !Object.prototype.hasOwnProperty.call(tieredQuestions, tier)) {
        throw new Error(`Unknown starting tier: ${tier}`);
    }

    selectedStartTier = tier;
    document.querySelectorAll('.tier-pill').forEach((button) => {
        const isSelected = Number(button.dataset.tier) === tier;
        button.classList.toggle('selected', isSelected);
        button.setAttribute('aria-pressed', String(isSelected));
    });
    updateTierDescription(tier);
}

function updateTierDescription(tier) {
    const metadata = tierMetadata[tier];
    const description = document.getElementById('tier-description');
    if (!metadata || !description) {
        throw new Error(`Missing metadata for tier ${tier}.`);
    }

    description.textContent = `Tier ${tier}: ${metadata.title} • ${tieredQuestions[tier].length} questions — ${metadata.description}`;
}

function loadQuestion() {
    updateProgressSegments();
    updateRunStatsDisplay();

    if (currentQuestionIndex >= questions.length) {
        if (practiceMode) {
            const completedPracticeCount = practiceQuestionCount;
            practiceMode = false;
            practiceQuestionCount = 0;
            showReviewScreen(
                'Practice complete',
                `You practiced ${completedPracticeCount} missed question${completedPracticeCount === 1 ? '' : 's'}.`
            );
            return;
        }

        const highestTier = Math.max(...Object.keys(tieredQuestions).map(Number));
        if (currentTier >= highestTier) {
            updateRunSummaryDisplays();
            showScreen('victory-screen');
            return;
        }

        pendingTier = currentTier + 1;
        const nextTierMetadata = tierMetadata[pendingTier];
        const currentTierMetadata = tierMetadata[currentTier];
        showLevelModal(
            `Tier ${pendingTier}: ${nextTierMetadata.title} unlocked`,
            `You cleared Tier ${currentTier}: ${currentTierMetadata.title}. Ready for the next challenge?`
        );
        return;
    }

    isAnswerChecked = false;
    selectedAnswer = null;
    hasUsedHintForCurrentQuestion = false;
    document.getElementById('feedback').className = 'feedback';
    document.getElementById('feedback').textContent = '';
    const grammarTip = document.getElementById('grammar-tip');
    grammarTip.textContent = '';
    grammarTip.hidden = true;
    document.getElementById('check-action').textContent = 'CHECK';
    document.getElementById('check-action').disabled = true;
    updateActionLabels();
    document.getElementById('hint-action').disabled = !canUseHint();

    const q = questions[currentQuestionIndex];
    document.getElementById('game-prompt').textContent = q.prompt;
    document.getElementById('target-word').textContent = q.target;

    const hardBadge = document.getElementById('hard-badge');
    hardBadge.style.display = q.isHard ? 'inline-flex' : 'none';

    const optionsDiv = document.getElementById('options');
    const wordBank = document.getElementById('word-bank');
    const isWordBankQuestion = q.type === 'word-bank';
    optionsDiv.innerHTML = '';
    optionsDiv.classList.remove('hard-grid');
    optionsDiv.hidden = isWordBankQuestion;
    wordBank.hidden = !isWordBankQuestion;

    if (isWordBankQuestion) {
        initializeWordBank(q);
    } else {
        wordBankTokens = [];
        selectedWordBankTokenIds = [];
        removedWordBankTokenIds = [];
        document.getElementById('word-bank-tray').replaceChildren();
        document.getElementById('word-bank-tiles').replaceChildren();
        const displayOptions = testMode ? [...q.options] : shuffleArray(q.options);
        optionsDiv.classList.toggle('hard-grid', displayOptions.length >= 6);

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
    }

}

function initializeWordBank(question) {
    const answerTokens = question.answerTokens.map((token, index) => ({
        id: index,
        token,
        distractor: false
    }));
    const distractorTokens = question.distractorTokens.map((token, index) => ({
        id: answerTokens.length + index,
        token,
        distractor: true
    }));

    wordBankTokens = [...answerTokens, ...distractorTokens];
    if (!testMode) {
        wordBankTokens = shuffleArray(wordBankTokens);
    }
    selectedWordBankTokenIds = [];
    removedWordBankTokenIds = [];
    selectedAnswer = null;
    renderWordBankTiles();
}

function renderWordBankTiles() {
    const tray = document.getElementById('word-bank-tray');
    const bank = document.getElementById('word-bank-tiles');
    tray.innerHTML = '';
    bank.innerHTML = '';

    const createTile = (word, inTray) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'word-bank-tile';
        button.dataset.testid = 'word-bank-tile';
        button.dataset.tokenId = word.id;
        button.textContent = word.token;
        button.disabled = isAnswerChecked;
        button.setAttribute('aria-label', inTray ? `Remove ${word.token} from sentence` : `Add ${word.token} to sentence`);
        button.onclick = () => {
            if (isAnswerChecked) return;

            if (inTray) {
                selectedWordBankTokenIds = selectedWordBankTokenIds.filter((id) => id !== word.id);
            } else {
                selectedWordBankTokenIds.push(word.id);
            }
            selectedAnswer = selectedWordBankTokenIds
                .map((id) => wordBankTokens.find((token) => token.id === id).token)
                .join(' ');
            renderWordBankTiles();
        };
        return button;
    };

    selectedWordBankTokenIds.forEach((id) => {
        const word = wordBankTokens.find((token) => token.id === id);
        tray.appendChild(createTile(word, true));
    });

    wordBankTokens
        .filter((word) => !selectedWordBankTokenIds.includes(word.id) && !removedWordBankTokenIds.includes(word.id))
        .forEach((word) => bank.appendChild(createTile(word, false)));

    document.getElementById('check-action').disabled = !isAnswerChecked && selectedWordBankTokenIds.length === 0;
}

function selectOption(button, option) {
    if (isAnswerChecked) return;

    document.querySelectorAll('.option-btn').forEach(btn => btn.classList.remove('selected'));
    button.classList.add('selected');
    selectedAnswer = option;
    checkAnswer();
}

function handleKeyboardAdvance(event) {
    const instructionsModal = document.getElementById('instructions-modal');
    if (!instructionsModal.hidden) {
        if (event.key === 'Escape') {
            event.preventDefault();
            closeInstructionsModal();
        } else if (event.key === 'Tab') {
            const focusableButtons = instructionsModal.querySelectorAll('button:not(:disabled)');
            const firstButton = focusableButtons[0];
            const lastButton = focusableButtons[focusableButtons.length - 1];
            if (!instructionsModal.contains(document.activeElement)) {
                firstButton.focus();
                event.preventDefault();
            } else if (event.shiftKey && document.activeElement === firstButton) {
                lastButton.focus();
                event.preventDefault();
            } else if (!event.shiftKey && document.activeElement === lastButton) {
                firstButton.focus();
                event.preventDefault();
            }
        }
        return;
    }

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
    updateRunSummaryDisplays();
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
    if (q.type === 'word-bank') {
        const availableDistractors = wordBankTokens.filter((word) =>
            word.distractor &&
            !selectedWordBankTokenIds.includes(word.id) &&
            !removedWordBankTokenIds.includes(word.id)
        );

        if (availableDistractors.length === 0) {
            showTemporaryFeedback('No unused distractor tile is available.', 'wrong');
            return;
        }

        const tileToRemove = testMode
            ? availableDistractors[0]
            : availableDistractors[Math.floor(Math.random() * availableDistractors.length)];
        removedWordBankTokenIds.push(tileToRemove.id);
        renderWordBankTiles();
        goldHearts--;
        redHearts++;
        hasUsedHintForCurrentQuestion = true;
        updateStatusDisplay();
        showTemporaryFeedback('Hint used: one distractor tile removed (💛 → ❤️).', 'correct');
        return;
    }

    const wrongOptions = q.options.filter(option => option !== q.correct);
    if (wrongOptions.length === 0) {
        showTemporaryFeedback('No hint available for this question.', 'wrong');
        return;
    }

    goldHearts--;
    redHearts++;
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
    showTemporaryFeedback('Hint used: one wrong option removed (💛 → ❤️).', 'correct');
}

function checkAnswer() {
    const feedbackDiv = document.getElementById('feedback');
    const q = questions[currentQuestionIndex];
    if (q.type === 'word-bank' && selectedWordBankTokenIds.length !== q.answerTokens.length) {
        feedbackDiv.className = 'feedback wrong';
        feedbackDiv.textContent = 'Please complete the sentence first!';
        soundManager.play('wrong');
        return;
    }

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

    if (q.type === 'word-bank') {
        document.querySelectorAll('#word-bank-tray .word-bank-tile').forEach((button) => {
            button.disabled = true;
            button.classList.add(selectedAnswer === q.correct ? 'is-correct' : 'is-wrong');
        });
    } else {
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
    }

    if (selectedAnswer === q.correct) {
        questionResults[currentQuestionIndex] = 'correct';
        feedbackDiv.className = 'feedback correct';
        soundManager.play('correct');
        heartProgressCount++;
        const streakBonus = currentStreak > 0 ? 5 : 0;
        const xpEarned = 10 + (q.isHard ? 20 : 0) + streakBonus;
        runXp += xpEarned;
        currentStreak++;
        runBestStreak = Math.max(runBestStreak, currentStreak);
        savePersonalBest(xpEarned);
        totalCorrectAnswers++;

        if (heartProgressCount >= 10) {
            heartProgressCount = 0;
            redHearts++;
        }

        if (q.isHard) {
            goldHearts++;
            feedbackDiv.textContent = `✓ Correct solution! +${xpEarned} XP 💛 Gold heart earned!`;
        } else {
            feedbackDiv.textContent = `✓ Correct solution! +${xpEarned} XP`;
        }
    } else {
        questionResults[currentQuestionIndex] = 'wrong';
        const mistakeEntry = {
            tier: q.tier || currentTier,
            prompt: q.prompt,
            target: q.target,
            selectedAnswer,
            correct: q.correct,
            question: { ...q }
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

        if (!practiceMode && blackHearts > 0) {
            blackHearts--;
            whiteHearts++;
            feedbackDiv.textContent = `✕ Wrong. Correct answer was: ${q.correct} — Black Heart cracked into a White Heart — streak protected!`;
        } else {
            currentStreak = 0;
            if (!practiceMode && whiteHearts > 0) {
                whiteHearts--;
                feedbackDiv.textContent = `✕ Wrong. Correct answer was: ${q.correct} — White Heart destroyed.`;
            } else if (!practiceMode && redHearts > 0) {
                redHearts--;
            } else if (!practiceMode && goldHearts > 0) {
                goldHearts--;
            }
        }

        document.querySelectorAll('.option-btn').forEach((button) => {
            button.disabled = true;
        });

        document.getElementById('hint-action').disabled = true;
        document.getElementById('check-action').disabled = false;

        if (!practiceMode && getTotalHearts() <= 0) {
            defeatTimeout = setTimeout(() => {
                showDefeatScreen();
            }, 900);
        }
    }

    updateProgressSegments();
    const grammarTip = document.getElementById('grammar-tip');
    grammarTip.replaceChildren();
    if (q.tip) {
        const badge = document.createElement('span');
        badge.className = 'grammar-tip-badge';
        badge.textContent = '! TIP:';
        grammarTip.append(badge, document.createTextNode(` ${q.tip}`));
    }
    grammarTip.hidden = !q.tip;
    updateHeartProgressDisplay();
    updateStatusDisplay();
}

function buyGoldHeart() {
    if (currentStreak < 3) {
        showTemporaryFeedback('Not enough streak points!', 'wrong');
        return;
    }

    currentStreak -= 3;
    goldHearts++;
    updateStatusDisplay();
    showTemporaryFeedback('💛 Gold heart purchased!', 'correct');
}

function buyBlackHeart() {
    if (redHearts < 2) {
        if (redHearts < 2) {
            showTemporaryFeedback('Not enough red hearts!', 'wrong');
        }
        return;
    }

    redHearts -= 2;
    blackHearts++;
    updateStatusDisplay();
    showTemporaryFeedback('🖤 Black Heart purchased for 2 ❤️.', 'correct');
}

function updateStatusDisplay() {
    const heartGroups = [
        { type: 'red', symbol: '❤️', count: redHearts },
        { type: 'gold', symbol: '💛', count: goldHearts },
        { type: 'black', symbol: '🖤', count: blackHearts },
        { type: 'white', symbol: '🤍', count: whiteHearts }
    ];
    const heartsDisplay = document.getElementById('hearts-display');
    heartsDisplay.replaceChildren();
    heartGroups.forEach(({ type, symbol, count }) => {
        if (count <= 0) return;

        const row = document.createElement('span');
        row.className = `heart-row heart-row-${type}`;
        row.dataset.testid = `heart-row-${type}`;

        const heartIcon = document.createElement('span');
        heartIcon.className = 'heart-row-icon';
        heartIcon.textContent = symbol;
        row.appendChild(heartIcon);

        if (count <= 5) {
            for (let index = 1; index < count; index++) {
                row.appendChild(heartIcon.cloneNode(true));
            }
        } else {
            const countLabel = document.createElement('span');
            countLabel.className = 'heart-row-count';
            countLabel.textContent = `× ${count}`;
            row.append(document.createTextNode(' '), countLabel);
        }

        heartsDisplay.appendChild(row);
    });
    updateActionLabels();
    document.getElementById('hint-action').disabled = !canUseHint();
    document.getElementById('shop-btn').disabled = currentStreak < 3;
    document.getElementById('black-shop-btn').disabled = redHearts < 2;
    document.getElementById('streak-display').textContent = `🔥 Streak: ${currentStreak}`;
    updateRunStatsDisplay();
}

function updateRunStatsDisplay() {
    const totalQuestions = questions.length;
    const questionNumber = totalQuestions ? Math.min(currentQuestionIndex + 1, totalQuestions) : 0;
    const progressLabel = practiceMode
        ? 'Practice'
        : `Tier ${currentTier}: ${tierMetadata[currentTier].title}`;
    document.getElementById('tier-progress').textContent = `${progressLabel} • ${questionNumber}/${totalQuestions}`;
    document.getElementById('xp-display').textContent = `✨ XP: ${runXp}`;
    document.getElementById('best-streak-display').textContent = `🏆 Best: ${runBestStreak}`;
}

function updateProgressSegments() {
    const progressBar = document.getElementById('progress');
    if (progressQuestionPool !== questions) {
        progressQuestionPool = questions;
        questionResults = Array(questions.length).fill(null);
        progressBar.innerHTML = '';
        progressBar.classList.toggle('is-compact', questions.length > 40);

        questions.forEach((question, index) => {
            const segment = document.createElement('div');
            segment.className = 'progress-segment';
            segment.dataset.testid = 'progress-segment';
            segment.dataset.questionIndex = index;
            segment.setAttribute('aria-label', `Question ${index + 1}`);
            progressBar.appendChild(segment);
        });
    }

    progressBar.querySelectorAll('.progress-segment').forEach((segment, index) => {
        const result = questionResults[index];
        segment.classList.toggle('is-correct', result === 'correct');
        segment.classList.toggle('is-wrong', result === 'wrong');
        segment.classList.toggle('is-active', index === currentQuestionIndex && result === null);
    });
}

function getRankForXp(totalXp) {
    if (totalXp >= 3000) return 'Īsts Latvietis';
    if (totalXp >= 1500) return 'Vārdu Meistars';
    if (totalXp >= 750) return 'Zinātājs';
    if (totalXp >= 250) return 'Ceļotājs';
    return 'Iesācējs';
}

function updateIntroRankDisplay() {
    const rankSummary = document.getElementById('intro-rank-summary');
    if (rankSummary) {
        rankSummary.textContent = `Rank: ${getRankForXp(personalBest.lifetimeXp)} • Lifetime XP: ${personalBest.lifetimeXp}`;
    }
}

function savePersonalBest(xpEarned) {
    const updatedPersonalBest = {
        xp: Math.max(personalBest.xp, runXp),
        bestStreak: Math.max(personalBest.bestStreak, runBestStreak),
        lifetimeXp: personalBest.lifetimeXp + xpEarned
    };

    localStorage.setItem(PERSONAL_BEST_STORAGE_KEY, JSON.stringify(updatedPersonalBest));
    personalBest = updatedPersonalBest;
    updateIntroRankDisplay();
}

function updateRunSummaryDisplays() {
    const rank = getRankForXp(personalBest.lifetimeXp);
    const summary = `This run: ${runXp} XP • Best streak: ${runBestStreak} • Personal best: ${personalBest.xp} XP / ${personalBest.bestStreak} streak • Rank: ${rank} • Lifetime XP: ${personalBest.lifetimeXp}`;
    document.getElementById('game-over-stats').textContent = summary;
    document.getElementById('victory-stats').textContent = summary;
}

function updateHeartProgressDisplay() {
    document.getElementById('heart-progress').textContent = `${heartProgressCount}/10 ❤️`;
}

function renderMistakeLog() {
    const list = document.getElementById('review-list');
    list.innerHTML = '';
    document.getElementById('practice-mistakes-btn').hidden = mistakeLog.length === 0;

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

function startMistakePractice() {
    if (mistakeLog.length === 0) {
        return;
    }

    clearTimeout(defeatTimeout);
    defeatTimeout = null;
    if (hintMessageTimeout) {
        clearTimeout(hintMessageTimeout);
        hintMessageTimeout = null;
    }

    questions = mistakeLog.map((entry) => ({ ...entry.question, tier: entry.tier }));
    window.questions = questions;
    currentTier = questions[0].tier;
    window.currentTier = currentTier;
    currentQuestionIndex = 0;
    pendingTier = null;
    practiceMode = true;
    practiceQuestionCount = questions.length;
    redHearts = 3;
    goldHearts = 0;
    blackHearts = 0;
    whiteHearts = 0;
    currentStreak = 0;
    runXp = 0;
    runBestStreak = 0;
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
