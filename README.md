# ClickLit: Clicking Toward Literacy
by **Teacher Jollie** · Froilan E. Lopez Elementary School, Tayabas City

One reading site with **8 levels, 180 sets** (1,087 activities): Levels 1–4 have 15 sets each and Levels 5–8 have 30 sets each. Every word or sentence has a **Listen** button and a **🎤 mic check**.

| Level | Topic |
|---|---|
| 1 Phonics Park | Short vowels |
| 2 Blend Beach | Blends and digraphs |
| 3 Vowel Valley | Long vowels and vowel teams |
| 4 Syllable Station | Syllables |
| 5 Sight Word Harbor | Sight words |
| 6 Vocabulary Village | Synonyms, antonyms, meanings |
| 7 Story Island | Passages and comprehension |
| 8 Grade 6 Summit | Long words, real-life topics, longer passages |

## Upload to GitHub Pages
1. Create one repository (e.g. `ClickLit`).
2. Upload **all 10 files**: index.html, styles.css, data.js, builder.js, app.js, sw.js, manifest.webmanifest, README.md, logo.png, favicon.png.
3. Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
4. Link: `https://<username>.github.io/ClickLit/`

## Add or change words
Open `data.js` and edit the lists (the instructions are at the top). Activities are made automatically from them. Do not edit `builder.js`.
Stars are saved in each pupil's own browser.

## Using it offline
Open the site once with internet. After that it is saved on the device and opens without internet. On Chrome or Edge, use the menu (⋮) → **Install app** (or **Add to Home screen** on a phone) to put a ClickLit icon on the device.
- Reading activities, quizzes, stars and printing work offline.
- **Listen** works offline only if the device has a voice installed. The **🎤 mic check** in Chrome and Edge needs internet.
- When you upload new files, open `sw.js` and change `clicklit-v1` to `clicklit-v2` (then v3, ...) so devices pick up the update.
