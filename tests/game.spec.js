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
    const wordBankQuestion = tieredQuestions[2].find((question) => question.type === 'word-bank');
    currentTier = 2;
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

test('game opens and exposes the stage 1 question pool', async ({ page }) => {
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
  expect(firstQuestion.firstPrompt).toBe('Select the correct Latvian spelling:');
  expect(firstQuestion.firstCorrect).toBe('Sveiki');
  expect(firstQuestion.firstOptions).toEqual(['Sveķi', 'Sveiki', 'Sveikī', 'Sveikii']);
  expect(firstQuestion.visibleOptions).toEqual(firstQuestion.firstOptions);
  await expect(page.getByTestId('progress-segment')).toHaveCount(36);
  await expect(page.getByTestId('progress-segment').first()).toHaveClass(/is-active/);
  await expect(page.locator('.header-status #tier-progress')).toHaveCount(0);
});

test('footer tracks tier progress, XP, streak bonus, and grammar tips', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('.header-status').getByTestId('xp-display')).toHaveCount(0);
  await expect(page.locator('.footer-status').getByTestId('xp-display')).toBeVisible();
  await expect(page.locator('.footer-status').getByTestId('best-streak')).toBeVisible();
  await expect(page.locator('.footer-status').getByTestId('heart-progress')).toBeVisible();
  await expect(page.getByTestId('tier-progress')).toHaveText('Tier 1 • 1/36');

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
  await expect(page.locator('#grammar-tip')).toHaveText('Test grammar tip.');
  await page.locator('#check-action').click();

  await expect(page.getByTestId('xp-display')).toHaveText('✨ XP: 10');
  await expect(page.getByTestId('best-streak')).toHaveText('🏆 Best: 1');
  await expect(page.getByTestId('tier-progress')).toHaveText('Tier 1 • 2/36');

  await answerCurrentQuestionCorrectly(page);
  await expect(page.getByTestId('xp-display')).toHaveText('✨ XP: 25');
  await expect(page.getByTestId('best-streak')).toHaveText('🏆 Best: 2');

  await page.evaluate(() => {
    questions[currentQuestionIndex].isHard = true;
  });
  await answerCurrentQuestionCorrectly(page);
  await expect(page.getByTestId('xp-display')).toHaveText('✨ XP: 60');
  await expect(page.getByTestId('best-streak')).toHaveText('🏆 Best: 3');
});

test('player can build a streak and buy a yellow heart', async ({ page }) => {
  await openGame(page);

  for (let i = 0; i < 3; i++) {
    await answerCurrentQuestionCorrectly(page);
  }

  await expect(page.locator('#streak-display')).toHaveText('🔥 Streak: 3');
  await expect(page.locator('#shop-btn')).toBeEnabled();
  await page.getByRole('button', { name: 'Buy 💛 (Costs 3 🔥)' }).click();

  await expect(page.locator('#hearts-display')).toContainText('💛');
  await expect(page.locator('#streak-display')).toHaveText('🔥 Streak: 0');
});

test('yellow heart hint removes one wrong option', async ({ page }) => {
  await openGame(page);

  for (let i = 0; i < 3; i++) {
    await answerCurrentQuestionCorrectly(page);
  }

  await page.getByRole('button', { name: 'Buy 💛 (Costs 3 🔥)' }).click();
  await expect(page.locator('#hint-action')).toBeEnabled();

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
  await expect(page.locator('#feedback')).toContainText('Hint used: one wrong option removed.');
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

test('Tier 3 advances to Tier 4 and completing Tier 4 shows victory', async ({ page }) => {
  await openGame(page);

  await page.evaluate(() => {
    questions = [questions[currentQuestionIndex]];
    window.questions = questions;
    currentQuestionIndex = 0;
  });

  await answerCurrentQuestionCorrectly(page);
  await expect(page.locator('#level-modal')).toHaveClass(/visible/);
  await page.keyboard.press('Enter');
  await expect(page.locator('#level-modal')).not.toHaveClass(/visible/);
  await expect(page.locator('#game-screen')).toHaveClass(/active/);
  const tierQuestionCount = await page.evaluate(() => questions.length);
  expect(tierQuestionCount).toBeGreaterThan(40);
  await expect(page.getByTestId('progress-segment')).toHaveCount(tierQuestionCount);
  await expect(page.locator('#progress')).toHaveClass(/is-compact/);

  await page.evaluate(() => {
    currentTier = 3;
    window.currentTier = currentTier;
    questions = [{ prompt: 'Test prompt', target: 'Test', correct: 'Pareizi', options: ['Pareizi', 'Nepareizi'] }];
    window.questions = questions;
    currentQuestionIndex = 0;
    loadQuestion();
  });

  const correctOptionIndex = await page.evaluate(() =>
    Array.from(document.querySelectorAll('.option-btn')).findIndex((button) =>
      button.textContent.replace(/^\d+\.\s*/, '') === 'Pareizi'
    )
  );
  await page.locator('.option-btn').nth(correctOptionIndex).click();
  await page.locator('#check-action').click();

  await expect(page.locator('#level-modal')).toHaveClass(/visible/);
  await expect(page.locator('#level-modal-title')).toHaveText('Difficulty level 4 achieved');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('tier-progress')).toHaveText('Tier 4 • 1/30');
  await expect(page.locator('#target-word')).toHaveText('Es nesaprotu');

  await page.evaluate(() => {
    questions = [questions[0]];
    window.questions = questions;
    currentQuestionIndex = 0;
    loadQuestion();
  });
  const tierFourCorrectIndex = await page.evaluate(() => {
    const correct = window.questions[currentQuestionIndex].correct;
    return Array.from(document.querySelectorAll('.option-btn')).findIndex((button) =>
      button.textContent.replace(/^\d+\.\s*/, '') === correct
    );
  });
  await page.locator('.option-btn').nth(tierFourCorrectIndex).click();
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
    await page.locator('#check-action').click();
  }

  await expect(page.locator('#game-over-screen')).toHaveClass(/active/);
  await expect(page.locator('#game-over-stats')).toContainText('This run: 0 XP');
  await page.getByRole('button', { name: 'Review Mistakes' }).click();
  await expect(page.locator('#review-list .review-item')).toHaveCount(2);
  await expect(page.getByTestId('practice-mistakes')).toBeVisible();

  await page.getByTestId('practice-mistakes').click();
  await expect(page.locator('#game-screen')).toHaveClass(/active/);
  await expect(page.getByTestId('tier-progress')).toHaveText('Practice • 1/2');
  await expect(page.locator('#target-word')).toHaveText('Hello');

  await answerCurrentQuestionCorrectly(page);
  await expect(page.getByTestId('tier-progress')).toHaveText('Practice • 2/2');
  await expect(page.locator('#target-word')).toHaveText('Thank you');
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
  await expect(page.locator('#feedback')).toContainText('one distractor tile removed.');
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

test('Tier 4 quick start answers a Latvian phrase and shows its usage tip', async ({ page }) => {
  await page.goto('/?testMode=true');
  await expect(page).toHaveTitle('Integrācijas Ceļš');
  await expect(page.locator('.intro-title')).toHaveText('Integrācijas Ceļš');
  await expect(page.locator('.intro-subtitle')).toHaveText('The Road to Becoming Latvian');
  await expect(page.getByTestId('tier-option').nth(0)).toHaveAttribute('aria-pressed', 'true');

  const tierFourOption = page.getByTestId('tier-option').filter({ hasText: 'Tier 4' });
  await tierFourOption.click();
  await expect(tierFourOption).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'DESCEND' }).click();

  await expect(page.getByTestId('tier-progress')).toHaveText('Tier 4 • 1/30');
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

test('intro title and Streak Shop stay within the viewport on narrow screens', async ({ page }) => {
  const viewportWidth = 320;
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

  await page.getByRole('button', { name: 'DESCEND' }).click();
  const shop = page.locator('.streak-shop');
  const header = page.locator('.header-status');
  const shopBox = await shop.boundingBox();
  const headerBox = await header.boundingBox();
  expect(shopBox).not.toBeNull();
  expect(headerBox).not.toBeNull();

  for (const button of await shop.locator('.shop-btn').all()) {
    const buttonBox = await button.boundingBox();
    expect(buttonBox).not.toBeNull();
    expect(buttonBox.x).toBeGreaterThanOrEqual(shopBox.x);
    expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(shopBox.x + shopBox.width);
    expect(buttonBox.x).toBeGreaterThanOrEqual(headerBox.x);
    expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(headerBox.x + headerBox.width);
  }
});

test('black heart cracks into a white heart and the white heart is destroyed on the next wrong answer', async ({ page }) => {
  await openGame(page);

  for (let i = 0; i < 10; i++) {
    await answerCurrentQuestionCorrectly(page);
  }

  await expect(page.locator('#streak-display')).toHaveText('🔥 Streak: 10');
  await page.getByRole('button', { name: 'Buy 🖤 (Costs 10 🔥)' }).click();
  await expect(page.locator('#hearts-display')).toContainText('🖤');

  const wrongOptionIndex = await page.evaluate(() => {
    const q = window.questions[currentQuestionIndex];
    return Array.from(document.querySelectorAll('.option-btn')).findIndex((button) =>
      button.textContent.replace(/^\d+\.\s*/, '') !== q.correct
    );
  });

  await page.locator('.option-btn').nth(wrongOptionIndex).click();

  await expect(page.locator('#feedback')).toContainText('Black Heart cracked into a White Heart.');
  await expect(page.locator('#hearts-display')).toContainText('🤍');
  await expect(page.locator('#hearts-display')).not.toContainText('🖤');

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
});
