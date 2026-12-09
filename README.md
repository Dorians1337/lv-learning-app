# [![Playwright Tests](https://github.com/Dorians1337/lv-learning-app/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/Dorians1337/lv-learning-app/actions/workflows/playwright.yml)

# 🎭 Integrācijas Ceļš — Everyday Latvian Learning & Exam Prep

A browser-based Latvian learning game for real-life integration and exam preparation. Progress through twelve bite-sized tiers, from beginner Latvian-to-English vocabulary and numbers to everyday time and home phrases, spelling, grammar, and sentence building.

🔗 **Live Game Demo:**  https://dorians1337.github.io/lv-learning-app/

---

## 🚀 Core Features

- **Gamified Progression:** Twelve focused tiers cover essential words, everyday nouns, numbers and ordinals, days and time, home and family phrases, survival phrases, life in Latvia, spelling, core verbs and cases, grammar, and sentence building.
- **Heart Economy & Armor:** ❤️ Red Hearts are health; earn one every 10 correct answers or trade 2 for 🖤 Black Heart armor. 💛 Gold Hearts cost 3 🔥 in the Streak Shop or come from Hard Mode questions. 🖤 armor also rewards tier clears, protects your streak when it cracks into 🤍, and 🤍 absorbs one more mistake.
- **Smart Hint System:** Spend a 💛 Gold Heart to remove one wrong option and convert its charge into a ❤️ Red Heart.
- **Word-Bank Sentence Builder:** Arrange Latvian word tiles into complete sentences, with grammar tips for extra context.
- **XP & Personal Bests:** Earn XP for correct answers and track your best XP and streak across runs.
- **Practice Mistakes:** Review missed questions and replay them in a dedicated mini-run.
- **How to Play Guide:** Open the intro menu guide for heart rules, tier and XP progression, mistake practice, and keyboard shortcuts (1–6, H, Enter).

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
