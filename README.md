# [![Playwright Tests](https://github.com/Dorians1337/lv-learning-app/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/Dorians1337/lv-learning-app/actions/workflows/playwright.yml)

# 🎭 Integrācijas Ceļš — Everyday Latvian Learning & Exam Prep

A browser-based Latvian learning game for real-life integration and exam preparation. Progress through ten bite-sized tiers, from beginner Latvian-to-English vocabulary and survival phrases to spelling, grammar, sentence building, and numbers and ordinals.

🔗 **Live Game Demo:**  https://dorians1337.github.io/lv-learning-app/

---

## 🚀 Core Features

- **Gamified Progression:** Ten focused tiers cover essential words, everyday nouns, survival phrases, life in Latvia, spelling, core verbs and cases, grammar, sentence building, and numbers and ordinals.
- **Game Economy & Risk Management:** Dynamic heart counters (❤️🖤💛🤍) acting as both health shields and hints currency.
- **Smart Hint System:** Deducts currency to randomly eliminate wrong options based on strict business logic constraints.
- **Word-Bank Sentence Builder:** Arrange Latvian word tiles into complete sentences, with grammar tips for extra context.
- **XP & Personal Bests:** Earn XP for correct answers and track your best XP and streak across runs.
- **Practice Mistakes:** Review missed questions and replay them in a dedicated mini-run.

## 🛠️ Automation & Testing Suite (Playwright)

To guarantee software stability and code quality, a robust end-to-end test framework was established. The tests inspect the active, shuffled question pool and select answers by exact option text, so gameplay remains randomized while streak and shop behavior can be tested reliably.

### Key Automated Test Scenarios Validated:
1. **Core Navigation:** Validates live application deployment, landing screen renders, and state changes upon `DESCEND`.
2. **Streak Mechanics:** Answers questions from the active tier to ensure correct streak tracking.
3. **Shop Validation:** Asserts visual triggers, state transitions, and validation behavior for purchasing gold and black hearts.
4. **Cross-Browser Verification:** Fully tested and running smoothly across multiple separate browser threads (**Chromium**, **Firefox**, and **WebKit**).

---

## 💻 How to Run the Test Suite Locally

If you want to pull this project locally and inspect the automated scripts, run the following commands in your terminal:

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Dorians1337/lv-learning-app.git

   cd lv-learning-app
   ```

2. **Install all dependencies:**
   ```bash
   npm install
   ```

3. **Run the Playwright E2E test scripts:**
   ```bash
   npx playwright test game
   ```

4. **Open the interactive testing UI (Optional):**
   ```bash
   npx playwright test --ui
   ```
