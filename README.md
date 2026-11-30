# DeutschFlow — Production-Ready German Learning Engine (A1 to C2)

A complete, responsive web application built with **React**, **Vite**, and **Tailwind CSS** that teaches German to English speakers across all 6 CEFR levels (A1 Breakthrough to C2 Mastery), featuring an optional **Urdu translation & support layer**.

---

## 🌟 Key Features

1. **Zero-Code Lesson Auto-Discovery**
   - Lessons live as standalone JSON files in `/content/<level>/lesson-XX.json`.
   - Adding a new lesson requires **zero changes** to TypeScript, React, or build configuration files. Vite's glob import engine instantly discovers, validates, and indexes new files.
2. **Optional Urdu Translation Layer (اردو سپورٹ)**
   - English remains the default language across the entire platform.
   - An on-screen toggle switch labelled **"اردو" (Urdu)** in the top navigation bar toggles Urdu translations on/off globally.
   - Preference persists across refreshes in `localStorage` with in-memory fallback.
   - Visual display hierarchy: **German (primary, large) -> English -> Urdu**.
   - Typography powered by Google's **Noto Nastaliq Urdu** with generous line-height (`~2.1`) to prevent Nastaliq vowel mark clipping.
   - Isolated RTL blocks (`dir="rtl"`, `lang="ur"`, `unicode-bidi: isolate`) ensuring German words embedded in Urdu sentences flow without layout distortion.
   - Completely backward-compatible: if Urdu fields are omitted, they silently hide with zero layout shifts or empty boxes.
3. **6-Stage Structured Lesson Player**
   - **Goal:** Clear learning objectives and module breakdown.
   - **Vocabulary:** 3D interactive flashcards with native pronunciation, translations, and example sentences.
   - **Grammar:** Structured grammar rules with categorized examples and pronunciation.
   - **Dialogue:** Real-world chat interface with dual-speaker audio and optional subtitle toggles.
   - **Exercises:** Knowledge checks (Multiple-choice, Fill-in-the-blank, Translation) with anti-double-click protection, instant feedback, hints, and explanations.
   - **Summary:** Final score report, 70% passing threshold, celebratory confetti blast, and automatic progression unlocking.
4. **Native German Web Speech API Audio**
   - German pronunciation (`de-DE`) with audio indicator animations on all vocabulary, examples, dialogue lines, and questions. Gracefully hidden on browsers without speech synthesis support.
   - **Audio stays German-only:** The audio player strictly pronounces German text; it never attempts to speak Urdu text.
5. **On-Screen German Special Character Keyboard**
   - Dynamic on-screen keys (`ä`, `ö`, `ü`, `ß`, `Ä`, `Ö`, `Ü`) under every input field that insert characters at the cursor position and preserve focus.
6. **Intelligent Answer Normalization**
   - Case-insensitive, whitespace-trimmed, and strips trailing punctuation.
   - **Digraph Equivalence:** Automatically recognizes `ae`, `oe`, `ue`, `ss` as valid substitutes for `ä`, `ö`, `ü`, `ß` (e.g., `tschuess` == `tschüss`, `gross` == `groß`).
   - Checks against the primary answer and all acceptable synonyms.
7. **Robust Progress & Persistence**
   - Automatically tracks completed lessons, best scores, and last-visited lesson.
   - Wrapped in `try/catch` with automatic in-memory fallback if `localStorage` is disabled or blocked.
   - Next level unlocks after completing 80% of the current level.
   - **Placement Override:** Instant one-click toggle to unlock all levels for experienced learners.
8. **Comprehensive Edge Case Handling**
   - **Malformed JSON:** Validated safely; displays a friendly error card without crashing the app.
   - **Empty Levels:** Displays an elegant "Coming Soon" curriculum preview.
   - **Missing Images:** Automatically falls back to a neutral German motif card; never shows broken image icons.
   - **Mid-Lesson Refresh:** Restores the active section and exercise state via session persistence.
   - **Responsive Typography:** Urdu Nastaliq blocks use `break-words` and fluid containers tested down to 360px viewport widths.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (tested with Node v24)
- npm 9+

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### 3. Run the Test Suite
```bash
npm test
```

### 4. Build for Production
```bash
npm run build
```
Creates an optimized, production-ready static build in `/dist`.

---

## 📖 How to Add a New Lesson (Zero Code Changes)

Adding a new lesson requires **only creating a JSON file** in the corresponding level directory.

### Step 1: Choose the Level Folder
Select the level directory inside `/content/`:
- `/content/a1/` — Beginner
- `/content/a2/` — Elementary
- `/content/b1/` — Intermediate
- `/content/b2/` — Upper-Intermediate
- `/content/c1/` — Advanced
- `/content/c2/` — Mastery

### Step 2: Create the JSON File
Name your file with the naming convention `lesson-XX.json` (e.g., `content/a1/lesson-01.json`).

### Step 3: Fill Out the Lesson Schema (with Optional Urdu Fields)

All Urdu fields (`title_ur`, `goal_ur`, `ur`, `example_ur`, `explanation_ur`, `hint_ur`) are **completely optional**. If a field is omitted, it will silently hide without affecting the English and German presentation.

#### Sample Vocabulary Item with Urdu Support:
```json
{
  "de": "Hallo",
  "en": "Hello / Hi",
  "ur": "ہیلو / سلام",
  "example_de": "Hallo, ich bin Lukas.",
  "example_en": "Hello, I am Lukas.",
  "example_ur": "ہیلو، میں لوکاس ہوں۔",
  "image": "hallo.webp"
}
```

#### Full Lesson Schema Template:
```json
{
  "id": "a1-01",
  "level": "A1",
  "title": "Greetings & Introductions",
  "title_ur": "سلام دعا اور تعارف",
  "goal": "Learn how to greet people at different times of day and introduce yourself.",
  "goal_ur": "دن کے مختلف اوقات میں سلام کرنا اور اپنا تعارف کروانا سیکھیں۔",
  "estimatedMinutes": 12,
  "image": "greetings-hero.svg",
  "vocabulary": [
    {
      "de": "Guten Morgen",
      "en": "Good morning",
      "ur": "صبح بخیر",
      "example_de": "Guten Morgen! Wie geht es Ihnen?",
      "example_en": "Good morning! How are you?",
      "example_ur": "صبح بخیر! آپ کا کیا حال ہے؟",
      "image": "guten-morgen.webp"
    }
  ],
  "grammar": [
    {
      "title": "Formal (Sie) vs. Informal (du)",
      "title_ur": "باضابطہ (Sie) بمقابلہ دوستانہ (du)",
      "explanation": "Use 'du' with friends and family. Use 'Sie' with strangers and officials.",
      "explanation_ur": "دوستوں کے لیے 'du' اور اجنبیوں یا بزرگوں کے احترام کے لیے 'Sie' استعمال کریں۔",
      "examples": [
        {
          "de": "Wie heißt du?",
          "en": "What is your name?",
          "ur": "تمہارا کیا نام ہے؟"
        }
      ]
    }
  ],
  "dialogue": [
    {
      "speaker": "Anna",
      "de": "Guten Tag! Ich heiße Anna.",
      "en": "Good day! My name is Anna.",
      "ur": "دن بخیر! میرا نام اینا ہے۔"
    }
  ],
  "exercises": [
    {
      "type": "multiple-choice",
      "question": "Which greeting is used in the morning?",
      "options": ["Guten Morgen", "Gute Nacht", "Tschüss"],
      "answer": "Guten Morgen",
      "explanation": "'Guten Morgen' means 'Good morning'.",
      "explanation_ur": "'Guten Morgen' کا مطلب صبح بخیر ہے۔",
      "hint_ur": "صبح کے وقت سلام کے لیے استعمال ہونے والا جملہ چنیں۔"
    },
    {
      "type": "fill-blank",
      "sentence": "Hallo, ich ___ Lukas.",
      "answer": "bin",
      "explanation": "'ich bin' means 'I am'.",
      "explanation_ur": "ضمیر 'ich' کے ساتھ 'bin' استعمال ہوتا ہے۔",
      "hint_ur": "فعل sein کی ich کے ساتھ گردان۔"
    },
    {
      "type": "translate",
      "prompt": "Translate to German: 'Good evening!'",
      "answer": "Guten Abend",
      "acceptable": ["Guten Abend!", "Guten abend"],
      "explanation": "'Guten Abend' is the evening greeting.",
      "explanation_ur": "'Guten Abend' شام کے وقت سلام کے لیے بولا جاتا ہے۔",
      "hint_ur": "شام بخیر کا جرمن ترجمہ۔"
    }
  ]
}
```

---

## 🗂️ Project Directory Structure

```
deutsch-flow/
├── content/                     # Lesson JSON repository
│   ├── a1/                      # Level A1 lessons
│   │   ├── lesson-01.json       # Complete lesson with full English + Urdu translations
│   │   └── lesson-02.json       # Sample lesson with NO Urdu (tests clean fallback)
│   ├── a2/                      # Level A2 (auto-discovered on file drop)
│   ├── b1/                      # Level B1
│   ├── b2/                      # Level B2
│   ├── c1/                      # Level C1
│   └── c2/                      # Level C2
├── public/
│   ├── favicon.svg              # App icon
│   └── images/
│       └── lessons/             # Staged lesson images
│           └── a1/
│               └── a1-01/
├── src/
│   ├── components/              # Modular UI components
│   │   ├── ErrorBoundary.tsx    # Global React error handler
│   │   ├── Footer.tsx           # App footer with CEFR guide
│   │   ├── GermanKeyboard.tsx   # Special character on-screen keyboard
│   │   ├── ImageWithFallback.tsx# Image loader with neutral fallback placeholder
│   │   ├── Navbar.tsx           # Responsive header with Urdu toggle & progress
│   │   ├── SpeakerButton.tsx    # Web Speech API German voice player (German only)
│   │   └── UrduText.tsx         # Isolated RTL Nastaliq Urdu rendering component
│   ├── context/
│   │   └── UrduContext.tsx      # Urdu toggle React context with localStorage persistence
│   ├── pages/
│   │   ├── HomePage.tsx         # Hero, CEFR level cards, overall stats
│   │   ├── LevelPage.tsx        # Curriculum list, locked/current states, empty level UI
│   │   └── LessonPage.tsx       # 6-step player, flashcards, exercises & summary
│   ├── types/
│   │   └── lesson.ts            # Type definitions & CEFR models
│   ├── utils/
│   │   ├── answerChecker.ts     # Normalization & digraph checking (ae/oe/ue/ss)
│   │   ├── lessonLoader.ts      # Vite glob auto-discovery & validation
│   │   ├── speech.ts            # Web Speech API utility
│   │   └── storage.ts           # LocalStorage wrapper with in-memory fallback
│   ├── App.tsx                  # Hash router & root state orchestrator
│   ├── index.css                # Tailwind CSS v4 styling & Urdu typography
│   └── main.tsx                 # React DOM mount point
├── verify-engine.ts             # Unit verification test suite
├── vite.config.ts               # Vite configuration with Tailwind v4
└── package.json                 # Dependencies and scripts
```

---

## 🛠️ Verification & Quality Assurance

Run the test suite anytime with:
```bash
npm test
```
The test suite validates:
- Case-insensitivity & whitespace trimming
- Digraph equivalence (`tschüss` <-> `tschuess`, `groß` <-> `gross`, `heißt` <-> `heisst`)
- Punctuation tolerance
- Acceptable synonym array matching
- Optional Urdu schema validation (with and without Urdu fields)
- LocalStorage error trapping and memory fallback
