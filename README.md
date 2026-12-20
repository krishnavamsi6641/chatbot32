# Ember chatbot with avatar

Files: `index.html` (demo page), `chatbot.css`, `chatbot.js`. No build step.

## Try it in Chrome
Open `index.html`. Click the avatar. Move the mouse: the eyes follow it. The mouth moves while the bot replies.
- Speaker button: reads replies aloud.
- Microphone button: speak your question (Chrome, over https or localhost).

## Add it to the food website
1. Copy `chatbot.css` and `chatbot.js` into the `food-site` folder.
2. In `index.html` of the site, add `<link rel="stylesheet" href="chatbot.css">` inside `<head>`, and `<script src="chatbot.js"></script>` just before `</body>`.
3. The "Book a table" answer links to the element with id `reserve`, which the food site already has.

## Deploy on GitHub Pages
1. Create a repository and upload these files to the root.
2. Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.
3. Live at `https://<username>.github.io/<repo-name>/`.

## Customize
Top of `chatbot.js`: name, greeting, quick-reply buttons and the answers (`KB`). Avatar drawing: the `AVATAR` string. Colors: variables at the top of `chatbot.css`.

## Smarter answers (optional)
GitHub Pages is static, so answers come from the built-in `KB`. To use an AI model, run your own small backend (e.g. a serverless function) that holds the API key and returns `{"reply": "..."}`, then set `apiUrl` in `CONFIG`. Never put an API key in `chatbot.js`.
