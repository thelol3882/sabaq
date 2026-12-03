# Study app

Lessons plus retrieval-practice quizzes for one course. Desktop, light theme, and progress saved in your browser.

```
npm install
npm run app        # production build, served at http://localhost:3000
```

`npm run app` builds once and serves the static site: fast, no hot reload, no dev overlay. After changing content, run it again. Use `npm run dev` only while editing modules. The `out/` folder works on any static host.

**AI tutor:** on the Overview page, paste your Claude API key (console.anthropic.com). Then hover any block and press ✦, or press **Not clear? Ask** under a section, or **Why was I wrong?** after a quiz answer. Conversations are saved per course: reopening ✦ on the same block continues the thread, and **Tutor history** in the sidebar lists them all. **Practice** lets you pick the format (exam mix or multiple choice only), modules and length; each module page also has a **Multiple-choice drill** button. After a module quiz, **✦ More questions (AI)** writes a fresh set from the lesson, focused on what you missed. The key and the history stay in your browser.

- Writing content: **CONTENT_GUIDE.md**
- How the code is organised and how to add block kinds, question types and figures: **ARCHITECTURE.md**
- Course name, storage key and quiz rules: `src/course.config.ts`

Progress lives in localStorage. To move it between browsers, use **Export / Import** on the Overview page.
