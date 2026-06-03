# Praxis Codebase Analysis

### 1. Overview & Purpose
**Praxis** is an execution infrastructure application designed for competitive exam aspirants (e.g., TNPSC). Unlike traditional habit trackers, it focuses on output-based tracking rather than just logging hours. It helps students track tasks, manage subject coverage, schedule revisions via spaced repetition, log mock exam scores, and receive AI-generated behavioral nudges.

### 2. Tech Stack & Dependencies
* **Framework:** React 18 with Vite for fast bundling and hot-module replacement.
* **Routing:** Currently uses conditional rendering based on a local `activePage` state in `App.jsx`, though `react-router-dom` is in the dependencies.
* **Styling:** Plain CSS mapped to components.
* **Icons:** `lucide-react` for modern, clean UI icons.
* **Data Visualization:** `recharts` for rendering analytics, progress charts, and mock score trends.
* **AI Integration:** `@google/generative-ai` to power the `gemini.js` library, which generates daily nudges and weekly briefs.

### 3. Application Architecture
* **Global State Management:** State is managed in `src/DataContext.jsx` using React Context. It handles exam selection, subjects, task tracking, Revision Engine logic, and smart planner generation.
* **AI Integration (`src/lib/gemini.js`):** Connects to the Gemini 2.5 Flash model with specific system instructions. The prompt engineering enforces a professional, identity-aligned tone, forbidding words like "streak" or "failed".

### 4. Key Pages / Modules
* **`App.jsx`**: Main layout wrapper.
* **`Onboarding.jsx`**: Initial setup for exams and goals.
* **`Dashboard.jsx`**: High-level overview displaying "Discipline Score" and today's overview.
* **`ExecutionBoard.jsx`**: Core action center. Users add daily tasks, use `FocusTimer`, track output metrics, and log statuses. Contains a `DayReviewModal` that triggers AI evaluation.
* **`SubjectTracker.jsx`**: Granular tracking of curriculum progress by subject and topic.
* **`RevisionEngine.jsx`**: Spaced-repetition interface showing due revisions.
* **`MockAnalyzer.jsx`**: Logs mock exams, tracking obtained vs. total marks and specific error patterns.
* **`Analytics.jsx`**: Visual dashboard using `recharts`.
* **`CommandCenter.jsx` & `StudentDetail.jsx`**: Admin/instructor side allowing oversight over students.

### 5. Notable Code Patterns
* **No Backend (Yet):** Relies primarily on local state/context.
* **Smart Prioritization:** `DataContext.jsx`'s `getSmartPlan()` cross-references due revisions, mock errors, weak subjects, and exam proximity to recommend crucial tasks.
* **Focus on "Discipline Score":** Calculates scores based on task completion rates and consistency, penalizing skipped tasks and rewarding focused time.
