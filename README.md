# AI SONG STUDIO

A responsive AI music studio website and a lightweight Android WebView APK.

## What is included
- Song prompt, genre, vocal-style and custom-lyrics form.
- Responsive website in `web/`.
- Android APK build workflow in GitHub Actions.
- Express API in `server/`; the provider token stays on the server.
- Render deployment blueprint in `render.yaml`.

## Important: real song generation
The interface does not synthesize audio by itself. To generate real music, deploy the API and configure a valid Replicate API token as the server environment variable `REPLICATE_API_TOKEN`. The server calls the Replicate MusicGen model. Provider availability, account access, model limits and billing are controlled by Replicate. Do not place API tokens in the website, Android app, or public GitHub files.

### Deploy the API on Render
1. Open Render and create a new **Web Service** from this repository.
2. Set **Root Directory** to `server`, **Build Command** to `npm install`, and **Start Command** to `npm start`.
3. Add environment variable `REPLICATE_API_TOKEN` with your own token in Render's private Environment settings.
4. Deploy and open `https://YOUR-SERVICE.onrender.com/health`. It should return JSON with `ok: true`.
5. Open the website and paste that service URL into **API SERVER URL**. The website remembers it on that browser.

### Publish the website
The `Publish Website` GitHub Actions workflow publishes the `web/` folder to GitHub Pages. In the repository, open **Settings → Pages** and select **GitHub Actions** as the build/deployment source if GitHub asks you to configure it. Then check the Actions tab for the deployment URL.

### Build the Android APK
The `Android APK` workflow builds a debug APK whenever Android project files change. Open **Actions → Android APK → latest run → Artifacts** and download `AI-SONG-STUDIO-debug-apk`. The APK opens the published GitHub Pages website, so publish the website first for the best experience.

## Project layout
- `web/`: website frontend
- `server/`: private-key backend API
- `android/`: Android WebView application
- `.github/workflows/`: website deployment and APK build workflows

## Current limitations
- The Android app is a web wrapper; it needs an internet connection.
- The first version has no account system or cloud song library.
- Music generation needs the separately deployed API and a funded/authorized provider account. No fake generated audio is returned when the API is missing.
