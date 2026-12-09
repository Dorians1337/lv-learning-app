const { test, expect } = require('@playwright/test');

async function openGame(page) {
  await page.goto('/?testMode=true');
  await expect(page.getByRole('button', { name: 'DESCEND' })).toBeVisible();
  await page.getByRole('button', { name: 'DESCEND' }).click();
  await expect(page.locator('#game-screen')).toHaveClass(/active/);
}

async function answerCurrentQuestionCorrectly(page) {
  const correctOptionIndex = await page.evaluate(() => {
    const correct = window.questions[currentQuestionIndex].correct;
    return Array.from(document.querySelectorAll('.option-btn')).findIndex((button) =>
      button.textContent.replace(/^\d+\.\s*/, '') === correct
    );
  });

  await page.locator('.option-btn').nth(correctOptionIndex).click();
  await expect(page.locator('#check-action')).toHaveText('CONTINUE');
  await page.locator('#check-action').click();
}

async function openWordBankQuestion(page, { redHearts = 3, goldHearts = 0 } = {}) {
  await openGame(page);
  await page.evaluate(({ red, gold }) => {
    const wordBankQuestion = tieredQuestions[12].find((question) => question.type === 'word-bank');
    currentTier = 12;
    window.currentTier = currentTier;
    questions = [wordBankQuestion];
    window.questions = questions;
    currentQuestionIndex = 0;
    redHearts = red;
    goldHearts = gold;
    blackHearts = 0;
    whiteHearts = 0;
    mistakeLog = [];
    isAnswerChecked = false;
    loadQuestion();
  }, { red: redHearts, gold: goldHearts });
  await expect(page.locator('#word-bank')).toBeVisible();
}

async function selectWordBankTokens(page, tokens) {
  for (const token of tokens) {
    await page.locator('#word-bank-tiles').getByRole('button', { name: `Add ${token} to sentence` }).click();
  }
}

test('game opens and exposes the Tier 1 Basic Words pool', async ({ page }) => {
  await openGame(page);

  const firstQuestion = await page.evaluate(() => ({
    currentTier: window.currentTier,
    questionsLength: window.questions.length,
    firstPrompt: window.questions[0].prompt,
    firstCorrect: window.questions[0].correct,
    firstOptions: window.questions[0].options,
    visibleOptions: Array.from(document.querySelectorAll('.option-btn')).map((button) =>
      button.textContent.replace(/^\d+\.\s*/, '')
    )
  }));

  expect(firstQuestion.currentTier).toBe(1);
  expect(firstQuestion.questionsLength).toBeGreaterThan(0);
  expect(firstQuestion.firstPrompt).toBe('What does this Latvian word mean?');
  expect(firstQuestion.firstCorrect).toBe('Hello');
  expect(firstQuestion.firstOptions).toEqual(['Hello', 'Goodbye', 'Good morning', 'Good afternoon']);
  expect(firstQuestion.visibleOptions).toEqual(firstQuestion.firstOptions);
  await expect(page.getByTestId('progress-segment')).toHaveCount(18);
  await expect(page.getByTestId('progress-segment').first()).toHaveClass(/is-active/);
  await expect(page.locator('.header-status #tier-progress')).toHaveCount(0);
  await expect(page.getByTestId('tier-progress')).toHaveText('Tier 1: Basic Words • 1/18');
});

test('answering a Tier 1 question incorrectly reveals its learning tip', async ({ page }) => {
  await openGame(page);
  await page.locator('.option-btn').nth(1).click();

  await expect(page.locator('#grammar-tip')).toBeVisible();
  await expect(page.locator('#grammar-tip')).toContainText('Sveiki is a friendly greeting');
});

test('CHECK stays disabled until an answer can be submitted or continued', async ({ page }) => {
  await openGame(page);
  const checkButton = page.getByTestId('check');

  await expect(checkButton).toBeDisabled();
  await page.locator('.option-btn').first().click();
  await expect(checkButton).toHaveText('CONTINUE');
  await expect(checkButton).toBeEnabled();

  await openWordBankQuestion(page);
  await expect(checkButton).toBeDisabled();
  await page.locator('#word-bank-tiles').getByRole('button', { name: 'Add Es to sentence' }).click();
  await expect(checkButton).toBeEnabled();

  await page.getByTestId('word-bank-tray').getByRole('button', { name: 'Remove Es from sentence' }).click();
  await expect(checkButton).toBeDisabled();
});

test('footer tracks tier progress, XP, streak bonus, and grammar tips', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('.header-status').getByTestId('xp-display')).toHaveCount(0);
  await expect(page.locator('.footer-status').getByTestId('xp-display')).toBeVisible();
  await expect(page.locator('.footer-status').getByTestId('best-streak')).toBeVisible();
  await expect(page.locator('.footer-status').getByTestId('heart-progress')).toBeVisible();
  await expect(page.locator('#hint-action')).toHaveText('HINT -1 💛');
  await expect(page.getByTestId('tier-progress')).toHaveText('Tier 1: Basic Words • 1/18');

  await page.evaluate(() => {
    questions[0].tip = 'Test grammar tip.';
  });

  const correctOptionIndex = await page.evaluate(() => {
    const correct = window.questions[currentQuestionIndex].correct;
    return Array.from(document.querySelectorAll('.option-btn')).findIndex((button) =>
      button.textContent.replace(/^\d+\.\s*/, '') === correct
    );
  });
  await page.locator('.option-btn').nth(correctOptionIndex).click();

  await expect(page.locator('#grammar-tip')).toBeVisible();
  await expect(page.locator('#grammar-tip')).toContainText('! TIP: Test grammar tip.');
  await page.locator('#check-action').click();

  await expect(page.getByTestId('xp-display')).toHaveText('✨ XP: 10');
  await expect(page.getByTestId('best-streak')).toHaveText('🏆 Best: 1');
  await expect(page.getByTestId('tier-progress')).toHaveText('Tier 1: Basic Words • 2/18');

  await answerCurrentQuestionCorrectly(page);
  await expect(page.getByTestId('xp-display')).toHaveText('✨ XP: 25');
  await expect(page.getByTestId('best-streak')).toHaveText('🏆 Best: 2');

  await page.evaluate(() => {
    questions[currentQuestionIndex].isHard = true;
    goldHearts = 3;
    updateStatusDisplay();
  });
  await answerCurrentQuestionCorrectly(page);
  await expect(page.getByTestId('xp-display')).toHaveText('✨ XP: 60');
  await expect(page.getByTestId('best-streak')).toHaveText('🏆 Best: 3');
  expect(await page.evaluate(() => goldHearts)).toBe(4);
});

test('player can build a streak and buy a yellow heart', async ({ page }) => {
  await openGame(page);

  for (let i = 0; i < 3; i++) {
    await answerCurrentQuestionCorrectly(page);
  }

  await expect(page.locator('#streak-display')).toHaveText('🔥 Streak: 3');
  await expect(page.locator('#shop-btn')).toBeEnabled();
  await page.getByRole('button', { name: 'Buy 💛 (3 🔥)' }).click();

  await expect(page.locator('#hearts-display')).toContainText('💛');
  await expect(page.locator('#streak-display')).toHaveText('🔥 Streak: 0');
});

test('player can buy more than three gold hearts and the display stays within 320px', async ({ page }) => {
  const viewportWidth = 320;
  await page.setViewportSize({ width: viewportWidth, height: 800 });
  await openGame(page);

  await page.evaluate(() => {
    currentStreak = 18;
    updateStatusDisplay();
  });

  for (let i = 0; i < 6; i++) {
    await expect(page.locator('#shop-btn')).toBeEnabled();
    await page.locator('#shop-btn').click();
  }

  expect(await page.evaluate(() => goldHearts)).toBe(6);
  await expect(page.getByTestId('heart-row-red')).toHaveText('❤️❤️❤️');
  await expect(page.getByTestId('heart-row-gold')).toHaveText('💛 × 6');
  await expect(page.locator('#shop-btn')).toBeDisabled();

  const headerBox = await page.locator('.header-status').boundingBox();
  const heartsBox = await page.locator('#hearts-display').boundingBox();
  expect(headerBox).not.toBeNull();
  expect(heartsBox).not.toBeNull();
  expect(heartsBox.x).toBeGreaterThanOrEqual(headerBox.x);
  expect(heartsBox.x + heartsBox.width).toBeLessThanOrEqual(headerBox.x + headerBox.width);
});

test('heart rows appear only when active and switch to counters above five', async ({ page }) => {
  await openGame(page);
  const heartTypes = [
    { type: 'red', symbol: '❤️' },
    { type: 'gold', symbol: '💛' },
    { type: 'black', symbol: '🖤' },
    { type: 'white', symbol: '🤍' }
  ];

  for (const count of [0, 1, 2, 3, 4, 5, 6, 10]) {
    await page.evaluate((heartCount) => {
      redHearts = heartCount;
      goldHearts = heartCount;
      blackHearts = heartCount;
      whiteHearts = heartCount;
      updateStatusDisplay();
    }, count);

    const expectedRows = count === 0
      ? []
      : heartTypes.map(({ type }) => `heart-row-${type}`);
    expect(await page.locator('#hearts-display').evaluate((element) =>
      Array.from(element.children, (row) => row.dataset.testid)
    )).toEqual(expectedRows);

    for (const { type, symbol } of heartTypes) {
      const row = page.getByTestId(`heart-row-${type}`);
      if (count === 0) {
        await expect(row).toHaveCount(0);
      } else {
        await expect(row).toHaveText(count <= 5 ? symbol.repeat(count) : `${symbol} × ${count}`);
      }
    }
  }
});

test('all heart types can stack above five without caps', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    redHearts = 5;
    heartProgressCount = 9;
    updateStatusDisplay();
  });
  await page.locator('.option-btn').first().click();
  expect(await page.evaluate(() => redHearts)).toBe(6);

  await page.evaluate(() => {
    redHearts = 20;
    goldHearts = 0;
    blackHearts = 0;
    whiteHearts = 0;
    currentStreak = 18;
    updateStatusDisplay();
  });

  for (let index = 0; index < 6; index++) {
    await expect(page.getByTestId('shop-black')).toBeEnabled();
    await page.getByTestId('shop-black').click();
  }
  expect(await page.evaluate(() => ({ redHearts, blackHearts }))).toEqual({
    redHearts: 8,
    blackHearts: 6
  });

  for (let index = 0; index < 6; index++) {
    await expect(page.getByTestId('shop-gold')).toBeEnabled();
    await page.getByTestId('shop-gold').click();
  }
  expect(await page.evaluate(() => goldHearts)).toBe(6);

  await page.getByTestId('check').click();
  for (let index = 0; index < 6; index++) {
    await page.locator('.option-btn').nth(1).click();
    if (index < 5) {
      await page.getByTestId('check').click();
    }
  }

  expect(await page.evaluate(() => ({ redHearts, goldHearts, blackHearts, whiteHearts }))).toEqual({
    redHearts: 8,
    goldHearts: 6,
    blackHearts: 0,
    whiteHearts: 6
  });
});

test('yellow heart hint removes one wrong option', async ({ page }) => {
  await openGame(page);

  for (let i = 0; i < 3; i++) {
    await answerCurrentQuestionCorrectly(page);
  }

  await page.getByRole('button', { name: 'Buy 💛 (3 🔥)' }).click();
  await expect(page.locator('#hint-action')).toBeEnabled();
  await expect(page.locator('#hint-action')).toHaveText('HINT -1 💛');

  const wrongOptions = await page.evaluate(() => {
    const q = window.questions[currentQuestionIndex];
    return q.options.filter((option) => option !== q.correct);
  });

  const beforeDisabledCount = await page.locator('.option-btn:disabled').count();
  await page.keyboard.press('h');

  const disabledText = await page.locator('.option-btn:disabled').evaluateAll((buttons) =>
    buttons.map((button) => button.textContent.replace(/^\d+\.\s*/, ''))
  );

  expect(beforeDisabledCount).toBe(0);
  expect(disabledText.some((text) => wrongOptions.includes(text))).toBeTruthy();
  await expect(page.locator('#feedback')).toContainText('Hint used: one wrong option removed (💛 → ❤️).');
  expect(await page.evaluate(() => ({ redHearts, goldHearts }))).toEqual({ redHearts: 4, goldHearts: 0 });
});

test('HINT converts the only gold heart into red health', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    redHearts = 0;
    goldHearts = 1;
    updateStatusDisplay();
  });

  await expect(page.getByTestId('hint')).toBeEnabled();
  await expect(page.getByTestId('hint')).toHaveText('HINT -1 💛');
  await page.keyboard.press('h');

  await expect(page.locator('#feedback')).toContainText('Hint used: one wrong option removed (💛 → ❤️).');
  expect(await page.evaluate(() => ({ redHearts, goldHearts, totalHearts: getTotalHearts() }))).toEqual({
    redHearts: 1,
    goldHearts: 0,
    totalHearts: 1
  });
});

test('number shortcuts select answers and show distinct correct and incorrect states', async ({ page }) => {
  await openGame(page);

  const wrongOptionNumber = await page.evaluate(() => {
    const question = window.questions[currentQuestionIndex];
    const buttons = Array.from(document.querySelectorAll('.option-btn'));
    return buttons.findIndex((button) =>
      button.textContent.replace(/^\d+\.\s*/, '') !== question.correct
    ) + 1;
  });

  await page.keyboard.press(String(wrongOptionNumber));
  await expect(page.locator('#check-action')).toHaveText('CONTINUE');
  await expect(page.locator('.option-btn.is-correct')).toHaveCount(1);
  await expect(page.locator('.option-btn.is-wrong')).toHaveCount(1);
});

test('Tier 11 advances to Tier 12 and completing Tier 12 shows victory', async ({ page }) => {
  await openGame(page);

  await page.evaluate(() => {
    currentTier = 11;
    window.currentTier = currentTier;
    questions = [{ prompt: 'Test prompt', target: 'Test', correct: 'Pareizi', options: ['Pareizi', 'Nepareizi'] }];
    window.questions = questions;
    currentQuestionIndex = 0;
    loadQuestion();
  });

  await answerCurrentQuestionCorrectly(page);
  await expect(page.locator('#level-modal')).toHaveClass(/visible/);
  await expect(page.locator('#level-modal-title')).toHaveText('Tier 12: Sentence Builder unlocked');
  await page.keyboard.press('Enter');
  await expect(page.locator('#level-modal')).not.toHaveClass(/visible/);
  await expect(page.getByTestId('tier-progress')).toHaveText('Tier 12: Sentence Builder • 1/15');
  await expect(page.locator('#target-word')).toHaveText('I drink water.');
  await expect(page.locator('#word-bank')).toBeVisible();

  await page.evaluate(() => {
    questions = [tieredQuestions[12][0]];
    window.questions = questions;
    currentQuestionIndex = 0;
    loadQuestion();
  });

  await selectWordBankTokens(page, ['Es', 'dzeru', 'ūdeni.']);
  await page.getByTestId('check').click();
  await page.getByTestId('check').click();

  await expect(page.locator('#victory-screen')).toHaveClass(/active/);
  await expect(page.locator('#review-screen')).not.toHaveClass(/active/);
  await expect(page.locator('#victory-stats')).toContainText('Personal best:');
  await expect(page.locator('#victory-stats')).toContainText('Rank:');
  await expect(page.locator('#victory-stats')).toContainText('Lifetime XP:');
});

test('Practice Mistakes starts a mini-run containing only missed questions', async ({ page }) => {
  await openGame(page);

  await page.evaluate(() => {
    questions = questions.slice(0, 2);
    window.questions = questions;
    currentQuestionIndex = 0;
    redHearts = 2;
    updateStatusDisplay();
    loadQuestion();
  });

  for (let index = 0; index < 2; index++) {
    const wrongOptionIndex = await page.evaluate(() => {
      const correct = window.questions[currentQuestionIndex].correct;
      return Array.from(document.querySelectorAll('.option-btn')).findIndex((button) =>
        button.textContent.replace(/^\d+\.\s*/, '') !== correct
      );
    });
    await page.locator('.option-btn').nth(wrongOptionIndex).click();
    if (index === 0) {
      await page.locator('#check-action').click();
    } else {
      await expect(page.locator('#game-over-screen')).toHaveClass(/active/);
    }
  }

  await expect(page.locator('#game-over-screen')).toHaveClass(/active/);
  await expect(page.locator('#game-over-stats')).toContainText('This run: 0 XP');
  await page.getByRole('button', { name: 'Review Mistakes' }).click();
  await expect(page.locator('#review-list .review-item')).toHaveCount(2);
  await expect(page.getByTestId('practice-mistakes')).toBeVisible();

  await page.getByTestId('practice-mistakes').click();
  await expect(page.locator('#game-screen')).toHaveClass(/active/);
  await expect(page.getByTestId('tier-progress')).toHaveText('Practice • 1/2');
  await expect(page.locator('#target-word')).toHaveText('Sveiki');

  await answerCurrentQuestionCorrectly(page);
  await expect(page.getByTestId('tier-progress')).toHaveText('Practice • 2/2');
  await expect(page.locator('#target-word')).toHaveText('Paldies');
  await answerCurrentQuestionCorrectly(page);

  await expect(page.locator('#review-screen')).toHaveClass(/active/);
  await expect(page.locator('#review-title')).toHaveText('Practice complete');
  await expect(page.locator('#review-list .review-item')).toHaveCount(2);
});

test('word-bank tiles can be selected and returned without submitting', async ({ page }) => {
  await openWordBankQuestion(page);

  const tray = page.getByTestId('word-bank-tray');
  await expect(page.locator('#word-bank-tiles').getByTestId('word-bank-tile')).toHaveText([
    'Es', 'dzeru', 'ūdeni.', 'Tu', 'dzer', 'ūdens.'
  ]);
  await expect(tray.getByTestId('word-bank-tile')).toHaveCount(0);
  await page.locator('#word-bank-tiles').getByRole('button', { name: 'Add Es to sentence' }).click();
  await expect(tray.getByTestId('word-bank-tile')).toHaveText('Es');
  await expect(page.getByTestId('check')).toHaveText('CHECK');
  await expect(page.locator('#feedback')).toBeEmpty();

  await tray.getByRole('button', { name: 'Remove Es from sentence' }).click();
  await expect(tray.getByTestId('word-bank-tile')).toHaveCount(0);
  await expect(page.locator('#word-bank-tiles').getByRole('button', { name: 'Add Es to sentence' })).toBeVisible();
});

test('word-bank CHECK accepts a correctly assembled sentence', async ({ page }) => {
  await openWordBankQuestion(page);
  await selectWordBankTokens(page, ['Es', 'dzeru', 'ūdeni.']);

  await page.getByTestId('check').click();

  await expect(page.locator('#feedback')).toContainText('✓ Correct solution!');
  await expect(page.locator('#grammar-tip')).toBeVisible();
  await expect(page.locator('#word-bank-tray .word-bank-tile.is-correct')).toHaveCount(3);
  await expect(page.locator('#word-bank-tiles .word-bank-tile')).toHaveCount(3);
  await expect(page.locator('#word-bank-tiles .word-bank-tile.is-correct, #word-bank-tiles .word-bank-tile.is-wrong')).toHaveCount(0);
  await expect(page.getByTestId('check')).toHaveText('CONTINUE');
});

test('word-bank mistakes appear in review and can be practiced', async ({ page }) => {
  await openWordBankQuestion(page, { redHearts: 1 });
  await selectWordBankTokens(page, ['Es', 'dzeru', 'ūdens.']);

  await page.getByTestId('check').click();
  await expect(page.locator('#feedback')).toContainText('Correct answer was: Es dzeru ūdeni.');
  await expect(page.locator('#word-bank-tray .word-bank-tile.is-wrong')).toHaveCount(3);
  await expect(page.locator('#game-over-screen')).toHaveClass(/active/);

  await page.getByRole('button', { name: 'Review Mistakes' }).click();
  await expect(page.locator('#review-list .review-item')).toContainText('Es dzeru ūdens.');
  await expect(page.locator('#review-list .review-item')).toContainText('Es dzeru ūdeni.');
  await page.getByTestId('practice-mistakes').click();

  await expect(page.locator('#word-bank')).toBeVisible();
  await selectWordBankTokens(page, ['Es', 'dzeru', 'ūdeni.']);
  await page.getByTestId('check').click();
  await page.getByTestId('check').click();
  await expect(page.locator('#review-title')).toHaveText('Practice complete');
});

test('word-bank HINT removes an unused distractor tile', async ({ page }) => {
  await openWordBankQuestion(page, { goldHearts: 1 });
  const tiles = page.locator('#word-bank-tiles').getByTestId('word-bank-tile');
  const before = await tiles.allTextContents();
  const distractors = await page.evaluate(() => window.questions[currentQuestionIndex].distractorTokens);

  await page.getByTestId('hint').click();

  const after = await tiles.allTextContents();
  const removed = before.filter((token) => !after.includes(token));
  expect(after).toHaveLength(before.length - 1);
  expect(removed).toHaveLength(1);
  expect(distractors).toContain(removed[0]);
  await expect(page.locator('#feedback')).toContainText('one distractor tile removed (💛 → ❤️).');
  expect(await page.evaluate(() => ({ redHearts, goldHearts }))).toEqual({ redHearts: 4, goldHearts: 0 });
});

test('segmented progress records answers and lifetime XP advances the Latvian rank', async ({ page }) => {
  await page.goto('/?testMode=true');
  const rankThresholds = await page.evaluate(() =>
    [0, 249, 250, 749, 750, 1499, 1500, 2999, 3000].map(getRankForXp)
  );
  expect(rankThresholds).toEqual([
    'Iesācējs', 'Iesācējs',
    'Ceļotājs', 'Ceļotājs',
    'Zinātājs', 'Zinātājs',
    'Vārdu Meistars', 'Vārdu Meistars',
    'Īsts Latvietis'
  ]);
  await page.evaluate(() => {
    localStorage.setItem('lv-learning-personal-best', JSON.stringify({
      xp: 0,
      bestStreak: 0,
      lifetimeXp: 240
    }));
  });
  await page.reload();
  await expect(page.getByTestId('intro-rank')).toHaveText('Rank: Iesācējs • Lifetime XP: 240');
  await page.getByRole('button', { name: 'DESCEND' }).click();

  const correctOptionIndex = await page.evaluate(() => {
    const correct = window.questions[currentQuestionIndex].correct;
    return Array.from(document.querySelectorAll('.option-btn')).findIndex((button) =>
      button.textContent.replace(/^\d+\.\s*/, '') === correct
    );
  });
  const segments = page.getByTestId('progress-segment');
  await page.locator('.option-btn').nth(correctOptionIndex).click();
  await expect(segments.nth(0)).toHaveClass(/is-correct/);
  await expect(page.getByTestId('xp-display')).toHaveText('✨ XP: 10');
  await expect(page.getByTestId('intro-rank')).toHaveText('Rank: Ceļotājs • Lifetime XP: 250');

  await page.getByTestId('check').click();
  await expect(segments.nth(1)).toHaveClass(/is-active/);
  const wrongOptionIndex = await page.evaluate(() => {
    const correct = window.questions[currentQuestionIndex].correct;
    return Array.from(document.querySelectorAll('.option-btn')).findIndex((button) =>
      button.textContent.replace(/^\d+\.\s*/, '') !== correct
    );
  });
  await page.locator('.option-btn').nth(wrongOptionIndex).click();
  await expect(segments.nth(1)).toHaveClass(/is-wrong/);

  const savedLifetimeXp = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('lv-learning-personal-best')).lifetimeXp
  );
  expect(savedLifetimeXp).toBe(250);

  await page.reload();
  await expect(page.getByTestId('intro-rank')).toHaveText('Rank: Ceļotājs • Lifetime XP: 250');
});

test('Tier 6 quick start answers a Latvian phrase and shows its usage tip', async ({ page }) => {
  await page.goto('/?testMode=true');
  await expect(page).toHaveTitle('Integrācijas Ceļš');
  await expect(page.locator('.intro-title')).toHaveText('Integrācijas Ceļš');
  await expect(page.locator('.intro-subtitle')).toHaveText('The Road to Becoming Latvian');
  await expect(page.getByTestId('tier-option').nth(0)).toHaveAttribute('aria-pressed', 'true');

  const tierSixOption = page.getByTestId('tier-option').nth(5);
  await tierSixOption.click();
  await expect(tierSixOption).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'DESCEND' }).click();

  await expect(page.getByTestId('tier-progress')).toHaveText('Tier 6: Survival Phrases • 1/15');
  await expect(page.locator('#game-prompt')).toHaveText('What does this Latvian phrase mean?');
  await expect(page.locator('#target-word')).toHaveText('Es nesaprotu');

  const correctOptionIndex = await page.evaluate(() => {
    const correct = window.questions[currentQuestionIndex].correct;
    return Array.from(document.querySelectorAll('.option-btn')).findIndex((button) =>
      button.textContent.replace(/^\d+\.\s*/, '') === correct
    );
  });
  await page.locator('.option-btn').nth(correctOptionIndex).click();

  await expect(page.locator('#feedback')).toContainText('Correct solution!');
  await expect(page.locator('#grammar-tip')).toBeVisible();
  await expect(page.locator('#grammar-tip')).toContainText('when you have not understood something');
});

test('Tier 3 tests both number genders and awards a gold heart for a correct answer', async ({ page }) => {
  await page.goto('/?testMode=true');
  await page.locator('[data-tier="3"]').click();
  await page.getByRole('button', { name: 'DESCEND' }).click();

  const tierQuestions = await page.evaluate(() => questions.map((question) => ({
    target: question.target,
    isHard: question.isHard,
    optionCount: question.options.length
  })));
  expect(tierQuestions).toHaveLength(18);
  expect(tierQuestions.every((question) => question.isHard && question.optionCount === 6)).toBeTruthy();
  expect(tierQuestions.some((question) => question.target.includes('(masculine)'))).toBeTruthy();
  expect(tierQuestions.some((question) => question.target.includes('(feminine)'))).toBeTruthy();

  await page.evaluate(() => {
    const feminineQuestion = tieredQuestions[3].find((question) => question.target === 'First (feminine)');
    questions = [feminineQuestion];
    window.questions = questions;
    currentQuestionIndex = 0;
    goldHearts = 0;
    loadQuestion();
  });
  await answerCurrentQuestionCorrectly(page);

  await expect(page.locator('#feedback')).toContainText('Gold heart earned!');
  await expect(page.getByTestId('heart-row-gold')).toHaveText('💛');
});

test('Tier 5 resets choice and word-bank controls when question types change', async ({ page }) => {
  await page.goto('/?testMode=true');
  await page.locator('[data-tier="5"]').click();
  await page.getByRole('button', { name: 'DESCEND' }).click();
  await page.evaluate(() => {
    questions = [
      tieredQuestions[5][0],
      tieredQuestions[5].find((question) => question.type === 'word-bank'),
      tieredQuestions[5].find((question) => question.target === 'Pagaidi')
    ];
    window.questions = questions;
    currentTier = 5;
    window.currentTier = currentTier;
    currentQuestionIndex = 0;
    loadQuestion();
  });

  await expect(page.locator('#word-bank')).toBeHidden();
  await expect(page.getByTestId('options').getByTestId('option')).toHaveCount(4);
  await expect(page.getByTestId('check')).toBeDisabled();
  await answerCurrentQuestionCorrectly(page);

  await expect(page.locator('#word-bank')).toBeVisible();
  await expect(page.getByTestId('options')).toBeHidden();
  await expect(page.getByTestId('options').getByTestId('option')).toHaveCount(0);
  await expect(page.getByTestId('word-bank-tray')).toBeEmpty();
  await expect(page.getByTestId('check')).toBeDisabled();
  await selectWordBankTokens(page, ['Nāc', 'šurp.']);
  await expect(page.getByTestId('check')).toBeEnabled();
  await page.getByTestId('check').click();
  await expect(page.locator('#feedback')).toContainText('Correct solution!');
  await page.getByTestId('check').click();

  await expect(page.locator('#word-bank')).toBeHidden();
  await expect(page.locator('#word-bank-tray')).toBeEmpty();
  await expect(page.locator('#word-bank-tiles')).toBeEmpty();
  await expect(page.getByTestId('options')).toBeVisible();
  await expect(page.getByTestId('options').getByTestId('option')).toHaveCount(4);
  await expect(page.getByTestId('check')).toBeDisabled();
});

test('intro title and Heart Shop stay within the viewport on narrow screens', async ({ page }) => {
  const viewportWidth = 320;
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/?testMode=true');
  const desktopTierOptions = page.getByTestId('tier-option');
  await expect(desktopTierOptions).toHaveCount(12);
  for (const option of await desktopTierOptions.all()) {
    const box = await option.boundingBox();
    expect(box).not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(1280);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);

  await page.setViewportSize({ width: viewportWidth, height: 800 });
  await page.goto('/?testMode=true');

  const title = page.locator('.intro-title');
  const titleBox = await title.boundingBox();
  expect(titleBox).not.toBeNull();
  expect(titleBox.x).toBeGreaterThanOrEqual(0);
  expect(titleBox.x + titleBox.width).toBeLessThanOrEqual(viewportWidth);
  const titleWidths = await title.evaluate((element) => ({
    content: element.clientWidth,
    text: element.scrollWidth
  }));
  expect(titleWidths.text).toBeLessThanOrEqual(titleWidths.content);

  const tierOptions = page.getByTestId('tier-option');
  await expect(tierOptions).toHaveCount(12);
  for (const option of await tierOptions.all()) {
    const box = await option.boundingBox();
    expect(box).not.toBeNull();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewportWidth);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewportWidth);
  const tierDescription = page.getByTestId('tier-description');
  const descriptionBox = await tierDescription.boundingBox();
  expect(descriptionBox).not.toBeNull();
  expect(descriptionBox.x).toBeGreaterThanOrEqual(0);
  expect(descriptionBox.x + descriptionBox.width).toBeLessThanOrEqual(viewportWidth);
  const instructionsButton = page.getByTestId('instructions-button');
  const instructionsButtonBox = await instructionsButton.boundingBox();
  expect(instructionsButtonBox).not.toBeNull();
  expect(instructionsButtonBox.x).toBeGreaterThanOrEqual(0);
  expect(instructionsButtonBox.x + instructionsButtonBox.width).toBeLessThanOrEqual(viewportWidth);

  await tierOptions.nth(2).click();
  await page.getByRole('button', { name: 'DESCEND' }).click();
  const shop = page.locator('.streak-shop');
  const header = page.locator('.header-status');
  const menuButton = page.getByTestId('menu-button');
  const menuBox = await menuButton.boundingBox();
  const shopBox = await shop.boundingBox();
  const headerBox = await header.boundingBox();
  await expect(shop.locator('.shop-label')).toHaveText('Heart Shop');
  expect(menuBox).not.toBeNull();
  expect(shopBox).not.toBeNull();
  expect(headerBox).not.toBeNull();
  expect(menuBox.x).toBeGreaterThanOrEqual(0);
  expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(viewportWidth);
  expect(menuBox.y).toBeGreaterThanOrEqual(headerBox.y);
  expect(menuBox.y + menuBox.height).toBeLessThanOrEqual(headerBox.y + headerBox.height);
  await expect(page.getByTestId('tier-progress')).toHaveText('Tier 3: Numbers & Ordinals • 1/18');

  const shopButtons = await shop.locator('.shop-btn').all();
  let shopButtonRowY;
  for (const button of shopButtons) {
    const buttonBox = await button.boundingBox();
    expect(buttonBox).not.toBeNull();
    expect(buttonBox.x).toBeGreaterThanOrEqual(shopBox.x);
    expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(shopBox.x + shopBox.width);
    expect(buttonBox.x).toBeGreaterThanOrEqual(headerBox.x);
    expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(headerBox.x + headerBox.width);
    if (shopButtonRowY === undefined) {
      shopButtonRowY = buttonBox.y;
    } else {
      expect(buttonBox.y).toBe(shopButtonRowY);
    }
  }
  await expect(page.getByTestId('hint')).toBeVisible();
  await page.evaluate(() => {
    redHearts = 6;
    goldHearts = 6;
    blackHearts = 6;
    whiteHearts = 6;
    updateStatusDisplay();
  });
  await expect(page.locator('#hearts-display [data-testid^="heart-row-"]')).toHaveCount(4);
  for (const row of await page.locator('#hearts-display [data-testid^="heart-row-"]').all()) {
    const rowBox = await row.boundingBox();
    expect(rowBox).not.toBeNull();
    expect(rowBox.x).toBeGreaterThanOrEqual(0);
    expect(rowBox.x + rowBox.width).toBeLessThanOrEqual(viewportWidth);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewportWidth);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(800);
});

test('How to Play opens and closes cleanly on a 320px layout', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/?testMode=true');

  const instructionsButton = page.getByTestId('instructions-button');
  const modal = page.getByTestId('instructions-modal');
  await instructionsButton.click();
  await expect(modal).toBeVisible();
  await expect(page.getByRole('heading', { name: 'How to Play' })).toBeVisible();

  const modalBox = await page.locator('.instructions-card').boundingBox();
  expect(modalBox).not.toBeNull();
  expect(modalBox.x).toBeGreaterThanOrEqual(0);
  expect(modalBox.x + modalBox.width).toBeLessThanOrEqual(320);
  expect(modalBox.y).toBeGreaterThanOrEqual(0);
  expect(modalBox.y + modalBox.height).toBeLessThanOrEqual(800);

  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
  await expect(page.locator('#intro-overlay')).not.toHaveClass(/hidden/);
  await expect(instructionsButton).toBeFocused();

  await instructionsButton.click();
  await page.getByTestId('instructions-done').click();
  await expect(modal).toBeHidden();
  await expect(instructionsButton).toBeFocused();
});

test('tier picker descriptions update and launch the selected tier', async ({ page }) => {
  await page.goto('/?testMode=true');
  const description = page.getByTestId('tier-description');
  await expect(description).toContainText('Tier 1: Basic Words • 18 questions');

  await page.locator('[data-tier="7"]').click();
  await expect(description).toContainText('Tier 7: Life in Latvia • 15 questions');
  await expect(description).toContainText('healthcare');

  await page.locator('[data-tier="12"]').click();
  await expect(description).toContainText('Tier 12: Sentence Builder • 15 questions');
  await expect(description).toContainText('word tiles');
  await page.getByRole('button', { name: 'DESCEND' }).click();

  await expect(page.getByTestId('tier-progress')).toHaveText('Tier 12: Sentence Builder • 1/15');
  await expect(page.locator('#target-word')).toHaveText('I drink water.');
  await expect(page.locator('#word-bank')).toBeVisible();
});

test('all twelve tier pools have learning tips and valid unique answers and options', async ({ page }) => {
  await page.goto('/?testMode=true');
  const tiers = await page.evaluate(() => Object.entries(tieredQuestions).map(([number, questions]) => ({
    number: Number(number),
    count: questions.length,
    uniqueAnswers: new Set(questions.map((question) => question.correct)).size === questions.length,
    validQuestions: questions.every((question) => {
      if (!question.prompt || !question.target || !question.correct) return false;
      if (typeof question.tip !== 'string' || !question.tip.trim() || question.tip.length >= 110) return false;
      if (question.type === 'word-bank') {
        const allTokens = [...question.answerTokens, ...question.distractorTokens];
        return question.answerTokens.join(' ') === question.correct &&
          question.distractorTokens.length >= 2 &&
          question.distractorTokens.length <= 3 &&
          new Set(allTokens).size === allTokens.length;
      }

      const expectedOptionCount = question.isHard ? 6 : 4;
      return question.options.length === expectedOptionCount &&
        question.options.includes(question.correct) &&
        new Set(question.options).size === question.options.length;
    })
  })));

  expect(tiers.map((tier) => tier.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  expect(tiers.map((tier) => tier.count)).toEqual([18, 18, 18, 18, 18, 15, 15, 18, 18, 16, 16, 15]);
  expect(tiers.filter((tier) => !tier.uniqueAnswers || !tier.validQuestions)).toEqual([]);
  expect(await page.evaluate(() => Object.keys(tierMetadata).length)).toBe(12);

  const genderedNumberQuestions = await page.evaluate(() => tieredQuestions[3]
    .filter((question) => question.target.includes('(masculine)') || question.target.includes('(feminine)'))
    .map((question) => ({ target: question.target, correct: question.correct, options: question.options })));
  const traps = {
    'One (feminine)': 'Viens',
    'Two (feminine)': 'Divi',
    'Four (feminine)': 'Četri',
    'First (masculine)': 'Pirmā',
    'First (feminine)': 'Pirmais',
    'Second (feminine)': 'Otrais',
    'Third (masculine)': 'Trešā',
    'Third (feminine)': 'Trešais',
    'Fifth (feminine)': 'Piektais',
    'Tenth (feminine)': 'Desmitais'
  };
  for (const [target, oppositeGenderForm] of Object.entries(traps)) {
    const question = genderedNumberQuestions.find((candidate) => candidate.target === target);
    expect(question).toBeDefined();
    expect(question.options).toContain(oppositeGenderForm);
  }

  for (let tier = 1; tier <= 12; tier++) {
    await page.goto('/?testMode=true');
    await page.locator(`[data-tier="${tier}"]`).click();
    await page.getByRole('button', { name: 'DESCEND' }).click();
    await expect(page.getByTestId('tier-progress')).toContainText(`Tier ${tier}:`);

    const isWordBankQuestion = await page.evaluate(() => questions[0].type === 'word-bank');
    if (isWordBankQuestion) {
      await expect(page.locator('#word-bank')).toBeVisible();
      await expect(page.getByTestId('options')).toBeHidden();
    } else {
      await expect(page.locator('#word-bank')).toBeHidden();
      await expect(page.getByTestId('options').getByTestId('option')).toHaveCount(
        tier === 3 ? 6 : 4
      );
    }
  }
});

test('menu, answer action, and Tier 12 tips stay inside laptop and mobile viewports', async ({ page }) => {
  for (const viewport of [{ width: 1280, height: 720 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(viewport);
    await openGame(page);

    const menuButton = page.getByTestId('menu-button');
    const checkButton = page.getByTestId('check');
    await expect(menuButton).toBeVisible();
    await expect(checkButton).toBeVisible();

    const menuBox = await menuButton.boundingBox();
    const checkBox = await checkButton.boundingBox();
    expect(menuBox).not.toBeNull();
    expect(checkBox).not.toBeNull();
    expect(menuBox.y).toBeGreaterThanOrEqual(0);
    expect(checkBox.y + checkBox.height).toBeLessThanOrEqual(viewport.height);

    await page.locator('.option-btn').nth(1).click();
    await expect(checkButton).toHaveText('CONTINUE');
    const continueBox = await checkButton.boundingBox();
    expect(continueBox).not.toBeNull();
    expect(continueBox.y + continueBox.height).toBeLessThanOrEqual(viewport.height);

    await page.goto('/?testMode=true');
    await page.getByTestId('tier-option').nth(11).click();
    await page.getByRole('button', { name: 'DESCEND' }).click();
    const wrongTokens = await page.evaluate(() => {
      const question = questions[currentQuestionIndex];
      const distractor = question.distractorTokens.find((token) => token.endsWith('.'));
      return [...question.answerTokens.slice(0, -1), distractor];
    });
    await selectWordBankTokens(page, wrongTokens);
    await page.getByTestId('check').click();

    await expect(page.locator('#feedback')).toContainText('Correct answer was:');
    await expect(page.locator('#grammar-tip')).toBeVisible();
    const sentenceBuilderCheckBox = await checkButton.boundingBox();
    expect(sentenceBuilderCheckBox).not.toBeNull();
    expect(sentenceBuilderCheckBox.y + sentenceBuilderCheckBox.height).toBeLessThanOrEqual(viewport.height);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(viewport.height);
  }
});

test('wrong-answer feedback and green tip fit in a 1280x720 viewport without scrolling', async ({ page }) => {
  const viewport = { width: 1280, height: 720 };
  await page.setViewportSize(viewport);
  await openGame(page);
  await page.evaluate(() => {
    redHearts = 6;
    goldHearts = 6;
    blackHearts = 6;
    whiteHearts = 6;
    updateStatusDisplay();
  });
  await page.locator('.option-btn').nth(1).click();

  await expect(page.locator('#feedback')).toContainText('Wrong.');
  const tip = page.locator('#grammar-tip');
  await expect(tip).toBeVisible();
  await expect(tip).toContainText('! TIP:');

  const styles = await tip.evaluate((element) => {
    const tipStyle = getComputedStyle(element);
    const badgeStyle = getComputedStyle(element.querySelector('.grammar-tip-badge'));
    return {
      background: tipStyle.backgroundColor,
      border: tipStyle.borderTopColor,
      borderLeftColor: tipStyle.borderLeftColor,
      borderLeftWidth: tipStyle.borderLeftWidth,
      color: tipStyle.color,
      badgeColor: badgeStyle.color,
      badgeWeight: badgeStyle.fontWeight
    };
  });
  expect(styles.background).toBe('rgba(34, 139, 78, 0.28)');
  expect(styles.border).toBe('rgba(110, 231, 147, 0.65)');
  expect(styles.borderLeftColor).toBe('rgb(74, 222, 128)');
  expect(styles.borderLeftWidth).toBe('5px');
  expect(styles.color).toBe('rgb(217, 255, 229)');
  expect(styles.badgeColor).toBe('rgb(74, 222, 128)');
  expect(Number(styles.badgeWeight)).toBeGreaterThanOrEqual(800);

  const menuBox = await page.getByTestId('menu-button').boundingBox();
  const checkBox = await page.getByTestId('check').boundingBox();
  expect(menuBox).not.toBeNull();
  expect(checkBox).not.toBeNull();
  expect(menuBox.y).toBeGreaterThanOrEqual(0);
  expect(checkBox.y + checkBox.height).toBeLessThanOrEqual(viewport.height);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
    await page.evaluate(() => window.innerHeight)
  );
});

test('Menu returns to the intro and clears active timeouts without losing saved XP', async ({ page }) => {
  await openGame(page);
  await answerCurrentQuestionCorrectly(page);
  await page.evaluate(() => {
    showTemporaryFeedback('Temporary hint feedback', 'correct');
    defeatTimeout = setTimeout(showDefeatScreen, 10000);
  });

  await page.getByTestId('menu-button').click();
  await expect(page.locator('#intro-overlay')).not.toHaveClass(/hidden/);
  await expect(page.locator('#game-screen')).not.toHaveClass(/active/);
  await page.waitForTimeout(120);
  await expect(page.locator('#game-over-screen')).not.toHaveClass(/active/);
  await expect(page.locator('#level-modal')).not.toHaveClass(/visible/);

  const menuState = await page.evaluate(() => ({
    saved: JSON.parse(localStorage.getItem('lv-learning-personal-best')),
    defeatTimeout,
    hintMessageTimeout
  }));
  expect(menuState.saved.lifetimeXp).toBe(10);
  expect(menuState.saved.xp).toBe(10);
  expect(menuState.defeatTimeout).toBeNull();
  expect(menuState.hintMessageTimeout).toBeNull();
  await expect(page.getByTestId('intro-rank')).toHaveText('Rank: Iesācējs • Lifetime XP: 10');
});

test('buying a black heart costs two red hearts without changing streak', async ({ page }) => {
  await openGame(page);

  await page.evaluate(() => {
    redHearts = 3;
    blackHearts = 0;
    currentStreak = 7;
    updateStatusDisplay();
  });
  const blackHeartShop = page.getByRole('button', { name: 'Buy 🖤 (2 ❤️)' });
  await expect(blackHeartShop).toBeEnabled();
  await blackHeartShop.click();

  expect(await page.evaluate(() => ({ redHearts, blackHearts, currentStreak }))).toEqual({
    redHearts: 1,
    blackHearts: 1,
    currentStreak: 7
  });
  await expect(page.getByTestId('heart-row-red')).toHaveText('❤️');
  await expect(page.getByTestId('heart-row-black')).toHaveText('🖤');
  await expect(page.locator('#streak-display')).toHaveText('🔥 Streak: 7');
  await expect(blackHeartShop).toBeDisabled();
});

test('black heart protects streak until white heart breaks', async ({ page }) => {
  await openGame(page);
  await page.evaluate(() => {
    redHearts = 1;
    blackHearts = 1;
    whiteHearts = 0;
    currentStreak = 7;
    updateStatusDisplay();
  });

  const wrongOptionIndex = await page.evaluate(() => {
    const q = window.questions[currentQuestionIndex];
    return Array.from(document.querySelectorAll('.option-btn')).findIndex((button) =>
      button.textContent.replace(/^\d+\.\s*/, '') !== q.correct
    );
  });

  await page.locator('.option-btn').nth(wrongOptionIndex).click();

  await expect(page.locator('#feedback')).toContainText('Black Heart cracked into a White Heart — streak protected!');
  await expect(page.locator('#hearts-display')).toContainText('🤍');
  await expect(page.locator('#hearts-display')).not.toContainText('🖤');
  await expect(page.locator('#streak-display')).toHaveText('🔥 Streak: 7');
  expect(await page.evaluate(() => currentStreak)).toBe(7);

  await page.locator('#check-action').click();

  const nextWrongOptionIndex = await page.evaluate(() => {
    const q = window.questions[currentQuestionIndex];
    return Array.from(document.querySelectorAll('.option-btn')).findIndex((button) =>
      button.textContent.replace(/^\d+\.\s*/, '') !== q.correct
    );
  });

  await page.locator('.option-btn').nth(nextWrongOptionIndex).click();
  await expect(page.locator('#feedback')).toContainText('White Heart destroyed.');
  await expect(page.locator('#hearts-display')).not.toContainText('🤍');
  await expect(page.locator('#streak-display')).toHaveText('🔥 Streak: 0');
  expect(await page.evaluate(() => currentStreak)).toBe(0);
});
