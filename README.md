# 2,026 apologies • 2,027 wishes

A three-screen mobile-first greeting from Hitesh. The project is a static site built with HTML, CSS, JavaScript and Canvas, with an optional Python QR generator. It has no server, database, analytics, external scripts or music. Subset fonts are bundled, so the animations do not depend on CDN requests. The private letter is in script.js.

## 1. Preview locally (Windows / VS Code)

Extract the ZIP, open the New-Year-Surprise folder in VS Code, then open a terminal:

    python -m http.server 8000

Go to http://localhost:8000 in a browser. Alternatively, open index.html with Live Server. Open DevTools (F12) and enable device emulation to preview a phone. Ctrl+C stops the Python preview server.

## 2. Experience
- Screen 1: I AM VERY SORRY! and a heart filled with exactly 2,026 apology text instances, cycling through 60 languages. The small line shows sample languages while the heart fills. The button is available throughout so the recipient can continue when ready.
- Screen 2: Tap the scissors/ribbon on the rolled letter. It opens and your message types out. Select "Read the full message" to finish typing immediately. Continue using the button at the bottom.
- Screen 3: A firecracker launches and the greeting appears. 2,027 multilingual wish text particles burst into fireworks. Your New Year message then types out; use Skip animation or Read the full message to proceed sooner. Replay resets the experience.
- Phone accessibility: keyboard-operable buttons, responsive layout and reduced-motion support.

## 3. Publish for a QR code

The easiest option is a static hosting service such as GitHub Pages. If using GitHub Free, create a public repository (e.g. new-year-2027) and upload index.html, style.css, script.js, languages.js, and the assets directory at the root (not nested under another folder). In the repository go to Settings > Pages, select Deploy from a branch, main and /(root), and Save. Wait for the published URL and open it from your phone on mobile data. The source folder can also be deployed through a static hosting provider of your choice.

IMPORTANT: The personal text is visible to anyone who obtains the published site URL or public repository URL. The noindex tag requests that search engines avoid indexing the site, but does not enforce privacy. If you want restricted access, use hosting with appropriate access controls rather than publishing this personal message publicly. Don't upload private information without considering this.

## 4. Generate the QR code
Once the public URL works, run these commands in VS Code:

    python -m pip install -r requirements.txt
    python generate_qr.py "https://YOUR-USERNAME.github.io/new-year-2027/"

The script saves surprise_qr.png beside the project. Alternatively, open the published URL in desktop Chrome and use the browser's Create QR Code sharing option. Scan the code using your phone and verify the full experience before sending. A localhost URL cannot work for a remote recipient. QR codes do not need hosting; the linked website does. No real QR is included because the final URL is not yet known.

## 5. Customize
- Exact personal message and wish: LETTER and WISH arrays in script.js.
- Headings and buttons: index.html.
- 60 multilingual phrase pairs: languages.js. Phrases use conventional informal greetings where possible; translation variants can differ by region and gender.
- Colours, typography and responsive layout: style.css.
- Timing, heart and fireworks: script.js. The heart draws 2,026 cells and the firework engine emits 2,027 text particles during normal uninterrupted playback; skip controls jump to completion.
- Bundled fonts are in assets/fonts with their license files.
