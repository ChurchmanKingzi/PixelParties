// Pixel Parties — Electron desktop shell.
//
// This is a thin desktop window around the existing web client. The game
// itself (server, multiplayer, lobbies, DB) is unchanged and lives wherever
// you host it. This shell just loads that URL in a Chromium window.
//
// Nothing here touches the Node/Express server code.

const {
  app, BrowserWindow, Menu, shell, screen, powerSaveBlocker, dialog, ipcMain, net,
} = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const https = require('https');
const crypto = require('crypto');

// ---------------------------------------------------------------------------
// Where to load the game from.
//
//   - For LOCAL TESTING: run your server (`node server.js` in the project
//     root) and set this to the localhost URL (or flip USE_PRODUCTION to false).
//   - For the PRODUCTION build (itch.io / Steam): USE_PRODUCTION = true loads the live server.
//
// Override at runtime any time with:  PIXEL_PARTIES_URL=http://localhost:3000 npm start
// ---------------------------------------------------------------------------
const LOCAL_URL = 'http://localhost:3000';
const PRODUCTION_URL = 'https://pixelpartiestcg.com';
const USE_PRODUCTION = true;

const TARGET_URL =
  process.env.PIXEL_PARTIES_URL ||
  (USE_PRODUCTION ? PRODUCTION_URL : LOCAL_URL);

const IS_DEV = !app.isPackaged;

// Standard: direkt ins Spiel (der Splash-Bildschirm überbrückt die Ladezeit). Die eigene Startseite (launcher.html) ist nur noch optional:
// `npm start -- --launcher` oder PP_LAUNCHER=1 (im gepackten Client nicht enthalten, siehe electron/package.json → files).
const SKIP_LAUNCHER = !(process.argv.includes('--launcher') || process.env.PP_LAUNCHER === '1');
const LAUNCHER_FILE = path.join(__dirname, 'launcher.html');

// ===========================================================================
// Google sign-in (desktop) — Authorization Code + PKCE flow.
//
// Why this exists: the web client's Google Identity Services button uses a
// popup that postMessages the credential back to its opener. Inside Electron
// that popup gets ejected to the system browser (see setWindowOpenHandler),
// which severs the opener link, so the credential never returns. Instead we
// run the OAuth dance the way Google recommends for desktop apps: open the
// SYSTEM browser to Google's consent screen, catch the redirect on a localhost
// loopback server, exchange the code (with PKCE) for an id_token, and hand
// that id_token to the web client — which posts it to /api/auth/google exactly
// like the browser flow does.
//
// Set up: create an OAuth client of type "Desktop app" in the Google Cloud
// console (separate from the web client). The desktop client id must also be
// set as GOOGLE_DESKTOP_CLIENT_ID on the server so verifyGoogleIdToken accepts
// that audience.
//
// Credentials are NEVER hardcoded here (GitHub push protection blocks committed
// OAuth secrets, and a public repo shouldn't carry them anyway). They load from
// env vars, or from a local, gitignored electron/desktop-secrets.json:
//   { "GOOGLE_DESKTOP_CLIENT_ID": "...", "GOOGLE_DESKTOP_CLIENT_SECRET": "..." }
// That file is in the electron-builder `files` list, so it IS bundled into the
// shipped .exe (for installed apps the "secret" isn't confidential — PKCE is
// the real protection — so shipping it is expected; keeping it out of git is
// just hygiene).
// ===========================================================================
function loadDesktopGoogleCreds() {
  let file = {};
  try {
    file = JSON.parse(fs.readFileSync(path.join(__dirname, 'desktop-secrets.json'), 'utf8'));
  } catch { /* no local secrets file — fall back to env (or unconfigured) */ }
  return {
    id: process.env.GOOGLE_DESKTOP_CLIENT_ID || file.GOOGLE_DESKTOP_CLIENT_ID || '',
    secret: process.env.GOOGLE_DESKTOP_CLIENT_SECRET || file.GOOGLE_DESKTOP_CLIENT_SECRET || '',
  };
}
const { id: GOOGLE_DESKTOP_CLIENT_ID, secret: GOOGLE_DESKTOP_CLIENT_SECRET } = loadDesktopGoogleCreds();

const b64url = (buf) => buf.toString('base64')
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// POST application/x-www-form-urlencoded to Google's token endpoint.
function exchangeCodeForTokens(form) {
  return new Promise((resolve, reject) => {
    const body = new URLSearchParams(form).toString();
    const req = https.request({
      method: 'POST',
      hostname: 'oauth2.googleapis.com',
      path: '/token',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(body),
      },
      timeout: 15000,
    }, (r) => {
      let data = '';
      r.setEncoding('utf8');
      r.on('data', (d) => { data += d; });
      r.on('end', () => {
        let json;
        try { json = JSON.parse(data); } catch { return reject(new Error('bad token response')); }
        if (r.statusCode !== 200) {
          return reject(new Error(json.error_description || json.error || `token ${r.statusCode}`));
        }
        resolve(json);
      });
    });
    req.on('error', reject);
    req.on('timeout', () => req.destroy(new Error('token request timed out')));
    req.end(body);
  });
}

// Runs the full PKCE flow. Resolves with a Google id_token (string), or null if
// the user cancelled, or rejects on a hard error.
function runGoogleDesktopSignIn() {
  return new Promise((resolve, reject) => {
    if (!GOOGLE_DESKTOP_CLIENT_ID || !GOOGLE_DESKTOP_CLIENT_SECRET) {
      return reject(new Error('Desktop Google sign-in is not configured.'));
    }

    const verifier = b64url(crypto.randomBytes(32));
    const challenge = b64url(crypto.createHash('sha256').update(verifier).digest());
    const state = b64url(crypto.randomBytes(16));

    let settled = false;
    let timer = null;
    const finish = (fn, arg) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { server.close(); } catch { /* already closing */ }
      fn(arg);
    };

    // Loopback redirect target. "Desktop app" clients accept any 127.0.0.1 port
    // without pre-registering it, so we let the OS pick a free one.
    const server = http.createServer(async (req, res) => {
      const reqUrl = new URL(req.url, `http://127.0.0.1`);
      if (reqUrl.pathname !== '/callback') { res.statusCode = 404; res.end(); return; }

      const closeTabHtml = (msg) => `<!doctype html><meta charset="utf-8">
        <body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;
        font-family:system-ui,sans-serif;background:#1a1a1a;color:#eee;text-align:center;">
        <div><h2 style="margin:0 0 8px;">${msg}</h2>
        <p style="opacity:.7;">You can close this tab and return to Pixel Parties.</p></div>`;

      const respond = (msg) => {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(closeTabHtml(msg));
      };

      const err = reqUrl.searchParams.get('error');
      const code = reqUrl.searchParams.get('code');
      const returnedState = reqUrl.searchParams.get('state');

      if (err) { respond('Sign-in cancelled.'); finish(resolve, null); return; }
      if (returnedState !== state) { respond('Sign-in failed (state mismatch).'); finish(reject, new Error('state mismatch')); return; }
      if (!code) { respond('Sign-in failed.'); finish(reject, new Error('no authorization code')); return; }

      try {
        const tokens = await exchangeCodeForTokens({
          code,
          client_id: GOOGLE_DESKTOP_CLIENT_ID,
          client_secret: GOOGLE_DESKTOP_CLIENT_SECRET,
          code_verifier: verifier,
          grant_type: 'authorization_code',
          redirect_uri: redirectUri,
        });
        if (!tokens.id_token) { respond('Sign-in failed.'); finish(reject, new Error('no id_token in response')); return; }
        respond('Signed in!');
        finish(resolve, tokens.id_token);
      } catch (e) {
        respond('Sign-in failed.');
        finish(reject, e);
      }
    });

    let redirectUri = '';
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      redirectUri = `http://127.0.0.1:${port}/callback`;
      const authUrl = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
        client_id: GOOGLE_DESKTOP_CLIENT_ID,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
        code_challenge: challenge,
        code_challenge_method: 'S256',
        state,
        prompt: 'select_account',
      }).toString();
      shell.openExternal(authUrl);
    });
    server.on('error', (e) => finish(reject, e));

    // Give up if the user never completes the flow (closed the browser, etc.).
    timer = setTimeout(() => finish(resolve, null), 5 * 60 * 1000);
  });
}

// Bridge for the web client's "Sign in with Google" button (desktop build).
ipcMain.handle('pixel-parties:google-signin', async () => {
  return runGoogleDesktopSignIn();
});

// Ende-Knopf des Titelbildschirms: beendet den ganzen Client. Nur vom Spielfenster aus.
ipcMain.on('pixel-parties:quit', (e) => {
  if (mainWindow && !mainWindow.isDestroyed() && e.sender === mainWindow.webContents) app.quit();
});

let mainWindow = null;
let splashWindow = null;
let mainRevealed = false;
let savedZoomFactor = 1;

// Cold-start auto-retry: Render's free tier sleeps when idle and can take
// ~30-60s to wake. Rather than show an error, keep the splash up and quietly
// reload a few times before giving up.
const MAX_COLD_START_RETRIES = 15;
let retryCount = 0;
let retryTimer = null;

// ===========================================================================
// Single-instance lock — a second launch focuses the running window instead
// of opening a duplicate (Steam users tend to double-click launchers).
// ===========================================================================
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
  app.whenReady().then(start);
}

// ===========================================================================
// Window-state persistence — remember size/position/maximized across runs.
// Stored as JSON in the per-user app data folder (no extra dependency).
// ===========================================================================
const stateFile = path.join(app.getPath('userData'), 'window-state.json');

function loadWindowState() {
  try {
    return JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  } catch {
    return {};
  }
}

function saveWindowState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  // getNormalBounds() is the size/pos when NOT maximized/minimized — that's
  // what we want to restore to.
  const bounds = mainWindow.getNormalBounds();
  let zoomFactor = savedZoomFactor;
  try { zoomFactor = mainWindow.webContents.getZoomFactor(); } catch { /* keep last */ }
  const state = {
    ...bounds,
    isMaximized: mainWindow.isMaximized(),
    isFullScreen: mainWindow.isFullScreen(),
    zoomFactor,
  };
  try {
    fs.writeFileSync(stateFile, JSON.stringify(state));
  } catch {
    /* best-effort; ignore write failures */
  }
}

// Returns starting bounds, guarding against saved positions that are now
// off-screen (e.g. a monitor was unplugged).
function getStartBounds(state) {
  const defaults = { width: 1280, height: 800 };
  if (!state.width || !state.height) return defaults;

  const onScreen = screen.getAllDisplays().some((d) => {
    const a = d.workArea;
    return (
      state.x != null && state.y != null &&
      state.x < a.x + a.width && state.x + state.width > a.x &&
      state.y < a.y + a.height && state.y + state.height > a.y
    );
  });

  const bounds = { width: state.width, height: state.height };
  if (onScreen) {
    bounds.x = state.x;
    bounds.y = state.y;
  }
  return bounds;
}

let saveStateTimer = null;
function scheduleSaveState() {
  clearTimeout(saveStateTimer);
  saveStateTimer = setTimeout(saveWindowState, 400); // debounce resize/move spam
}

// ===========================================================================
// Display-sleep blocker — keep the screen awake while the game window is the
// focused, active window so the monitor never sleeps mid-turn.
//
// (Upgrade path: for true "only during a match" behaviour, have the web client
// call into a preload bridge to toggle this when a game starts/ends.)
// ===========================================================================
let psbId = null;
function startSleepBlocker() {
  if (psbId == null || !powerSaveBlocker.isStarted(psbId)) {
    psbId = powerSaveBlocker.start('prevent-display-sleep');
  }
}
function stopSleepBlocker() {
  if (psbId != null && powerSaveBlocker.isStarted(psbId)) {
    powerSaveBlocker.stop(psbId);
  }
  psbId = null;
}

// ===========================================================================
// Splash window — shown instantly so the (possibly slow) cold-start load is
// never a blank window.
// ===========================================================================
function createSplash() {
  splashWindow = new BrowserWindow({
    width: 640,   // 16:9 — matches title.png so the art fills with no crop
    height: 360,
    frame: false,
    resizable: false,
    movable: true,
    center: true,
    backgroundColor: '#1a1a1a',
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  splashWindow.loadFile(path.join(__dirname, 'splash.html'));
  splashWindow.once('ready-to-show', () => splashWindow && splashWindow.show());
  splashWindow.on('closed', () => { splashWindow = null; });
}

// Swap splash → main once the game (or the error page) has actually rendered.
function revealMainWindow() {
  if (mainRevealed || !mainWindow) return;
  mainRevealed = true;
  if (splashWindow && !splashWindow.isDestroyed()) splashWindow.close();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  // Pull the window to the foreground even if the player alt-tabbed away during
  // a long cold-start wait. The brief always-on-top flip defeats Windows' focus-
  // stealing prevention without leaving the window permanently pinned on top.
  mainWindow.setAlwaysOnTop(true);
  mainWindow.focus();
  mainWindow.moveTop();
  app.focus({ steal: true });
  setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setAlwaysOnTop(false);
  }, 400);
}

// ===========================================================================
// Main window.
// ===========================================================================
function createWindow(withLauncher = false) {
  const savedState = loadWindowState();
  const bounds = getStartBounds(savedState);

  mainWindow = new BrowserWindow({
    ...bounds,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: '#1a1a1a',
    title: 'Pixel Parties',
    show: false, // stays hidden behind the splash until content is ready
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      autoplayPolicy: 'no-user-gesture-required', // Startseiten-Musik ohne vorherigen Klick
    },
  });

  // Restore maximized / fullscreen / zoom state.
  if (savedState.isMaximized) mainWindow.maximize();
  if (savedState.isFullScreen) mainWindow.setFullScreen(true);
  savedZoomFactor = savedState.zoomFactor > 0 ? savedState.zoomFactor : 1;
  retryCount = 0;

  if (withLauncher) loadLauncher(); else loadGame();

  // After every load, verify we actually landed on the game — not an
  // interstitial like Render's "spinning up" holding page — before swapping the
  // splash out for the window. See handleLoaded().
  mainWindow.webContents.on('did-finish-load', handleLoaded);
  // Persist zoom changes the player makes via Ctrl+scroll.
  mainWindow.webContents.on('zoom-changed', scheduleSaveState);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!isGameUrl(url)) {
      openExternalSafe(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isGameUrl(url)) {
      event.preventDefault();
      openExternalSafe(url);
    }
  });

  // If the main page fails to load, auto-retry with a short backoff (the
  // server may just be waking up) while the splash stays visible. Only after
  // exhausting the retries do we surface the friendly error screen.
  mainWindow.webContents.on('did-fail-load', (_e, errorCode, errorDesc, validatedURL, isMainFrame) => {
    if (errorCode === -3) return;   // aborted load (normal during redirects)
    if (!isMainFrame) return;       // ignore subframe/iframe failures
    if (retryCount < MAX_COLD_START_RETRIES && isGameUrl(validatedURL)) {
      scheduleColdStartRetry();
      return;
    }
    showErrorPage(errorDesc, validatedURL);
  });

  // Crash recovery — the renderer process died; offer a reload.
  mainWindow.webContents.on('render-process-gone', (_e, details) => {
    if (details.reason === 'clean-exit') return;
    const choice = dialog.showMessageBoxSync(mainWindow, {
      type: 'error',
      title: 'Pixel Parties',
      message: 'The game crashed unexpectedly.',
      detail: `Reason: ${details.reason}`,
      buttons: ['Reload', 'Quit'],
      defaultId: 0,
      cancelId: 1,
    });
    if (choice === 0) { retryCount = 0; loadGame(); } else app.quit();
  });

  // Freeze recovery — the page stopped responding; let the player wait or reload.
  let unresponsivePromptOpen = false;
  mainWindow.on('unresponsive', () => {
    if (unresponsivePromptOpen) return;
    unresponsivePromptOpen = true;
    const choice = dialog.showMessageBoxSync(mainWindow, {
      type: 'warning',
      title: 'Pixel Parties',
      message: 'The game is not responding.',
      detail: 'You can keep waiting for it to recover, or reload.',
      buttons: ['Keep waiting', 'Reload'],
      defaultId: 0,
      cancelId: 0,
    });
    unresponsivePromptOpen = false;
    if (choice === 1) { retryCount = 0; loadGame(); }
  });

  // Native right-click menu — Electron has none by default, so without this
  // copy/paste in the login and deck-search fields silently does nothing.
  mainWindow.webContents.on('context-menu', (_e, params) => {
    const { editFlags } = params;
    const hasSelection = !!(params.selectionText && params.selectionText.trim());
    const items = [];
    if (params.isEditable) {
      items.push({ role: 'cut', enabled: editFlags.canCut });
      items.push({ role: 'copy', enabled: editFlags.canCopy });
      items.push({ role: 'paste', enabled: editFlags.canPaste });
      items.push({ role: 'selectAll', enabled: editFlags.canSelectAll });
      items.push({ type: 'separator' });
    } else if (hasSelection) {
      items.push({ role: 'copy' });
      items.push({ type: 'separator' });
    }
    items.push({ label: 'Reload', click: () => { retryCount = 0; if (mainWindow.webContents.getURL().startsWith('file:')) loadLauncher(); else loadGame(); } });
    if (IS_DEV) {
      items.push({ type: 'separator' });
      items.push({ label: 'Inspect Element', click: () => mainWindow.webContents.inspectElement(params.x, params.y) });
    }
    Menu.buildFromTemplate(items).popup({ window: mainWindow });
  });

  // Display-sleep blocker follows window focus.
  mainWindow.on('focus', startSleepBlocker);
  mainWindow.on('blur', stopSleepBlocker);
  mainWindow.on('minimize', stopSleepBlocker);
  mainWindow.on('restore', () => { if (mainWindow.isFocused()) startSleepBlocker(); });

  // Persist window geometry.
  mainWindow.on('resize', scheduleSaveState);
  mainWindow.on('move', scheduleSaveState);
  mainWindow.on('close', saveWindowState);

  mainWindow.on('closed', () => {
    clearTimeout(retryTimer);
    stopSleepBlocker();
    mainWindow = null;
  });
}

function loadGame() {
  if (mainWindow) mainWindow.loadURL(TARGET_URL);
}

function loadLauncher() {
  if (mainWindow) { clearTimeout(retryTimer); playToken++; mainWindow.loadFile(LAUNCHER_FILE); }
}

// ===========================================================================
// Startseite — Brücke zu launcher.html (nur von dieser file://-Seite aus erlaubt).
// ===========================================================================
let playToken = 0;

function fromLauncher(e) {
  try { return new URL(e.senderFrame.url).protocol === 'file:' && e.senderFrame.url.endsWith('launcher.html'); } catch { return false; }
}

function readLauncherConfig() {
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'launcher-config.json'), 'utf8')); } catch { /* optional */ }
  return { links: {}, ...cfg };
}

// Fragt die Spielseite ab: 'ok' (Spiel antwortet), 'wake' (Server schläft/Zwischenseite), 'bad' (kein Netz).
async function probeServer() {
  const t0 = Date.now();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await net.fetch(TARGET_URL, { signal: ctrl.signal, cache: 'no-store' });
    const text = (await r.text()).slice(0, 200000);
    const ok = r.ok && (text.includes('boot-splash') || text.includes('CARDS_LOADED'));
    return { state: ok ? 'ok' : 'wake', ms: Date.now() - t0 };
  } catch (err) {
    return { state: ctrl.signal.aborted ? 'wake' : 'bad' };
  } finally {
    clearTimeout(timer);
  }
}

ipcMain.handle('pp-launcher:config', (e) => {
  if (!fromLauncher(e)) return null;
  const c = readLauncherConfig();
  return { version: app.getVersion(), serverUrl: TARGET_URL, links: c.links };
});
ipcMain.handle('pp-launcher:status', (e) => (fromLauncher(e) ? probeServer() : { state: 'bad' }));

// PLAY: erst warten, bis der Server das Spiel wirklich ausliefert (schlafender Server
// wird so geweckt, die Startseite bleibt sichtbar), dann laden.
ipcMain.on('pp-launcher:play', async (e) => {
  if (!fromLauncher(e)) return;
  const token = ++playToken;
  const sender = e.sender;
  for (let i = 0; i < 40; i++) {
    const r = await probeServer();
    if (token !== playToken || !mainWindow || mainWindow.isDestroyed()) return;
    if (r.state === 'ok') { retryCount = 0; loadGame(); return; }
    await new Promise((res) => setTimeout(res, 2500));
    if (token !== playToken) return;
  }
  if (!sender.isDestroyed()) sender.send('pp-launcher:play-failed');
});

ipcMain.on('pp-launcher:open-external', (e, url) => {
  if (!fromLauncher(e)) return;
  const c = readLauncherConfig();
  if (Object.values(c.links || {}).includes(url) && /^https:\/\//.test(url)) shell.openExternal(url);
});
ipcMain.on('pp-launcher:fullscreen', (e) => {
  if (fromLauncher(e) && mainWindow) mainWindow.setFullScreen(!mainWindow.isFullScreen());
});
ipcMain.on('pp-launcher:quit', (e) => { if (fromLauncher(e)) app.quit(); });

// Nur http(s)-Links an das System weiterreichen (Sicherheitsaudit 25.11.): `shell.openExternal` mit `file:`/eigenen Protokollen kann Programme starten.
function openExternalSafe(url) {
  try {
    const u = new URL(String(url));
    if (u.protocol === 'https:' || u.protocol === 'http:') shell.openExternal(u.toString());
  } catch { /* keine gueltige URL: nichts oeffnen */ }
}

function isGameUrl(url) {
  try {
    return new URL(url).origin === new URL(TARGET_URL).origin;
  } catch {
    return false;
  }
}

// Truthy on the real game page: index.html defines window.CARDS_LOADED in an
// inline parse-time script and renders a #boot-splash element — neither exists
// on a Render "spinning up" holding page.
const GAME_MARKER_JS =
  "(typeof window.CARDS_LOADED !== 'undefined') || !!document.getElementById('boot-splash')";

// Runs after every load. A successful HTTP load isn't proof we reached the
// game: when Render's free tier is asleep, its router answers with its OWN
// holding page (200/503 + HTML) while the container wakes, so did-fail-load
// never fires. We confirm the game's marker before revealing; otherwise we
// keep the splash up and retry, exactly like a failed load.
async function handleLoaded() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const url = mainWindow.webContents.getURL();

  // Our own data: error page (or any non-game origin) — just show it.
  if (!isGameUrl(url)) { revealLoadedPage(); return; }

  let isGame = false;
  try {
    isGame = await mainWindow.webContents.executeJavaScript(GAME_MARKER_JS, true);
  } catch { /* navigation raced / page refused eval — treat as not-the-game */ }

  if (!mainWindow || mainWindow.isDestroyed()) return;

  if (isGame) { revealLoadedPage(); return; }

  // Interstitial holding page → keep waiting (splash stays up), or give up.
  if (retryCount < MAX_COLD_START_RETRIES) {
    scheduleColdStartRetry();
  } else {
    showErrorPage('The server is taking longer than expected to wake up.', url);
  }
}

function revealLoadedPage() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try { mainWindow.webContents.setZoomFactor(savedZoomFactor); } catch { /* ignore */ }
  retryCount = 0;
  revealMainWindow();
}

function scheduleColdStartRetry() {
  retryCount++;
  const delay = Math.min(2000 + retryCount * 800, 6000); // backoff, capped
  clearTimeout(retryTimer);
  retryTimer = setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed()) loadGame();
  }, delay);
}

function showErrorPage(errorDesc, url) {
  const html = `
    <!doctype html>
    <html>
      <head><meta charset="utf-8"><title>Pixel Parties</title></head>
      <body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;
                   font-family:system-ui,sans-serif;background:#1a1a1a;color:#eee;text-align:center;">
        <div style="max-width:520px;padding:24px;">
          <h1 style="margin:0 0 12px;">Can't reach the game server</h1>
          <p style="opacity:.8;line-height:1.5;">
            Tried to load:<br><code style="color:#9cf;">${escapeHtml(url)}</code>
          </p>
          <p style="opacity:.6;font-size:14px;">${escapeHtml(errorDesc || '')}</p>
          <p style="opacity:.7;font-size:14px;">
            The server may be waking up (free hosting sleeps when idle) — give it
            a moment and retry. If you're testing locally, make sure the server
            is running (<code>node server.js</code>).
          </p>
          <button id="retry"
            style="margin-top:16px;padding:10px 22px;font-size:15px;border:0;border-radius:8px;
                   background:#e8633a;color:#fff;cursor:pointer;">Retry</button>
        </div>
        <script>
          document.getElementById('retry').addEventListener('click', () => {
            window.location.href = ${JSON.stringify(TARGET_URL)};
          });
        </script>
      </body>
    </html>`;
  mainWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

// Minimal, game-friendly menu: reload, fullscreen, zoom, devtools, quit.
function buildMenu() {
  const template = [
    {
      label: 'Game',
      submenu: [
        { label: 'Reload', accelerator: 'CmdOrCtrl+R', click: () => { if (mainWindow && mainWindow.webContents.getURL().startsWith('file:')) loadLauncher(); else loadGame(); } },
        ...(SKIP_LAUNCHER ? [] : [{ label: 'Back to start page', accelerator: 'CmdOrCtrl+H', click: () => loadLauncher() }]),
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'togglefullscreen' }, // F11
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        ...(IS_DEV ? [{ type: 'separator' }, { role: 'toggleDevTools' }] : []),
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function start() {
  buildMenu();
  if (SKIP_LAUNCHER) createSplash();
  createWindow(!SKIP_LAUNCHER);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainRevealed = false;
      if (SKIP_LAUNCHER) createSplash();
      createWindow(!SKIP_LAUNCHER);
    }
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
