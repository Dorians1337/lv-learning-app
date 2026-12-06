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
  expect(firstQuestion.firstPrompt).toBe("Select the correct spelling for 'Hello':");
  expect(firstQuestion.firstCorrect).toBe('Sveiki');
  expect(firstQuestion.firstOptions).toEqual(['Sveķi', 'Sveiki', 'Sveikī', 'Sveikii']);
  expect(firstQuestion.visibleOptions).toEqual(firstQuestion.firstOptions);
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

test('Enter dismisses the level-up modal and tier 3 completion shows victory', async ({ page }) => {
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
  await expect(page.locator('#victory-screen')).toHaveClass(/active/);
  await expect(page.locator('#review-screen')).not.toHaveClass(/active/);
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
