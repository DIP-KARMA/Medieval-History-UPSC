# Little Recall

A mobile-friendly, pink-themed UPSC flashcard starter website.

## Included
- History → Medieval History library
- Import chapter decks from CSV
- Tap-to-flip flashcards
- Again / Remembered review buttons with simple due dates
- Due count, total cards, and a basic study streak
- Export and restore a JSON backup
- PWA manifest and service worker for installability/offline caching

## CSV format
Required columns: `question` and `answer`.

Optional columns: `chapter`, `deck`, `chapter_name`, `source_page`.

Accepted question headers: `question`, `front`, `prompt`.
Accepted answer headers: `answer`, `back`, `response`.

Example:

```csv
chapter,question,answer,source_page
Delhi Sultanate,Who founded the Mamluk dynasty in India?,Qutb al-Din Aibak,12
```

Import one CSV per chapter. If the chapter name already exists, the app asks whether to append the cards.

## Deploy using GitHub + Netlify (phone-friendly)
1. Extract the ZIP on your phone.
2. Create a GitHub repository named `little-recall`.
3. Upload the **contents** of this folder into the repository root (not the ZIP file).
4. In Netlify, choose **Add new project → Import an existing project → GitHub**.
5. Select `little-recall`. Leave build command blank and set publish directory to `.`.
6. Deploy.

Netlify can automatically redeploy when you commit future changes to GitHub.

## Important limitations in this starter
- Cards and progress are stored in the current browser/device using local storage.
- Google login and cross-device cloud sync are NOT implemented yet.
- There are no push reminders or Quizlet-style games yet.
- Export a JSON backup regularly. Clearing browser data can erase locally stored progress.
- Supabase SQL is a starting point only; it does not activate cloud sync.
- Free hosting/database plans have usage limits and terms that can change.

Do not place Supabase service-role keys or other private secrets in frontend files.
