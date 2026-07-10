interface Endpoint {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  note: string;
}

const AUTH_ENDPOINTS: Endpoint[] = [
  { method: 'POST', path: '/auth/register', note: 'Create an account' },
  { method: 'POST', path: '/auth/login', note: 'Authenticate' },
  { method: 'POST', path: '/auth/refresh', note: 'Rotate tokens' },
  { method: 'POST', path: '/auth/logout', note: 'Invalidate refresh token' },
];

const SERVICE_ENDPOINTS: Endpoint[] = [
  { method: 'POST', path: '/services', note: 'Create a service' },
  { method: 'GET', path: '/services', note: 'List services' },
  { method: 'GET', path: '/services/:id', note: 'Get a service' },
  { method: 'PATCH', path: '/services/:id', note: 'Update a service' },
  { method: 'DELETE', path: '/services/:id', note: 'Delete a service' },
];

const BOOKING_ENDPOINTS: Endpoint[] = [
  { method: 'POST', path: '/bookings', note: 'Create a booking (public)' },
  { method: 'GET', path: '/bookings', note: 'List bookings' },
  { method: 'GET', path: '/bookings/:id', note: 'Get a booking' },
  { method: 'PATCH', path: '/bookings/:id/status', note: 'Update status' },
  { method: 'PATCH', path: '/bookings/:id/cancel', note: 'Cancel a booking' },
];

const methodChip = (method: Endpoint['method']) =>
  `<span class="chip chip-${method.toLowerCase()}">${method}</span>`;

const endpointRow = (e: Endpoint) => `
  <li class="endpoint-row">
    ${methodChip(e.method)}
    <code>${e.path}</code>
    <span class="endpoint-note">${e.note}</span>
  </li>`;

const endpointGroup = (title: string, endpoints: Endpoint[], open = false) => `
  <details class="endpoint-group"${open ? ' open' : ''}>
    <summary>${title} <span class="group-count">${endpoints.length}</span></summary>
    <ul>${endpoints.map(endpointRow).join('')}</ul>
  </details>`;

export function buildLandingPageHtml(apiPrefix: string): string {
  const docsUrl = `/${apiPrefix}/docs`;
  const healthUrl = `/${apiPrefix}/health`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>EN2H Booking Platform API</title>
<meta name="description" content="REST API for managing a service catalog and customer bookings — JWT auth, authenticated service management, and public booking creation with server-enforced business rules." />
<meta property="og:type" content="website" />
<meta property="og:title" content="EN2H Booking Platform API" />
<meta property="og:description" content="REST API for managing a service catalog and customer bookings. Interactive Swagger docs, Postman collection, and a full endpoint reference." />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<style>
  :root {
    --bg: #f7f8fb;
    --card: #ffffff;
    --ink: #0f172a;
    --ink-soft: #475569;
    --ink-faint: #64748b;
    --line: #e2e8f0;
    --accent: #4f46e5;
    --accent-dark: #4338ca;
    --accent-ink: #ffffff;
    --accent-soft: #eef2ff;
    --shadow: rgba(15, 23, 42, 0.04);
    color-scheme: light;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #0b1020;
      --card: #131a2e;
      --ink: #e6e9f5;
      --ink-soft: #a5adc7;
      --ink-faint: #6b7390;
      --line: #232b45;
      --accent: #818cf8;
      --accent-dark: #a5b4fc;
      --accent-ink: #0b1020;
      --accent-soft: #1b2340;
      --shadow: rgba(0, 0, 0, 0.35);
      color-scheme: dark;
    }
  }
  :root[data-theme='dark'] {
    --bg: #0b1020;
    --card: #131a2e;
    --ink: #e6e9f5;
    --ink-soft: #a5adc7;
    --ink-faint: #6b7390;
    --line: #232b45;
    --accent: #818cf8;
    --accent-dark: #a5b4fc;
    --accent-ink: #0b1020;
    --accent-soft: #1b2340;
    --shadow: rgba(0, 0, 0, 0.35);
    color-scheme: dark;
  }
  :root[data-theme='light'] {
    --bg: #f7f8fb;
    --card: #ffffff;
    --ink: #0f172a;
    --ink-soft: #475569;
    --ink-faint: #64748b;
    --line: #e2e8f0;
    --accent: #4f46e5;
    --accent-dark: #4338ca;
    --accent-ink: #ffffff;
    --accent-soft: #eef2ff;
    --shadow: rgba(15, 23, 42, 0.04);
    color-scheme: light;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
      Helvetica, Arial, sans-serif;
    color: var(--ink);
    background-color: var(--bg);
    background-image:
      radial-gradient(circle at 1px 1px, color-mix(in srgb, var(--ink) 8%, transparent) 1px, transparent 0);
    background-size: 22px 22px;
    min-height: 100vh;
  }
  a { color: var(--accent); }
  a:focus-visible,
  button:focus-visible,
  summary:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
    border-radius: 4px;
  }
  .wrap {
    max-width: 980px;
    margin: 0 auto;
    padding: 56px 24px 80px;
  }
  .top-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
  }
  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.02em;
    padding: 4px 10px;
    border-radius: 999px;
    margin-bottom: 20px;
    border: 1px solid;
  }
  .status-badge::before {
    content: '';
    width: 7px;
    height: 7px;
    border-radius: 50%;
  }
  .status-badge[data-state='checking'] {
    color: var(--ink-faint);
    background: transparent;
    border-color: var(--line);
  }
  .status-badge[data-state='checking']::before { background: var(--ink-faint); }
  .status-badge[data-state='up'] {
    color: #059669;
    background: #ecfdf5;
    border-color: #a7f3d0;
  }
  .status-badge[data-state='up']::before { background: #059669; }
  .status-badge[data-state='down'] {
    color: #dc2626;
    background: #fef2f2;
    border-color: #fecaca;
  }
  .status-badge[data-state='down']::before { background: #dc2626; }

  .theme-toggle {
    border: 1px solid var(--line);
    background: var(--card);
    color: var(--ink-soft);
    width: 34px;
    height: 34px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 15px;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .theme-toggle:hover { border-color: var(--accent); color: var(--accent); }

  h1 {
    font-size: 34px;
    font-weight: 800;
    margin: 0 0 8px;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }
  h2.section-heading {
    font-size: 20px;
    font-weight: 700;
    margin: 0 0 18px;
  }
  .subtitle {
    color: var(--ink-soft);
    max-width: 620px;
    line-height: 1.55;
    margin: 0 0 32px;
    font-size: 16px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 20px;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 11px 20px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    text-decoration: none;
    border: 1px solid transparent;
    transition: transform 0.12s ease, box-shadow 0.12s ease, background 0.12s ease;
    cursor: pointer;
    font-family: inherit;
  }
  .btn:hover { transform: translateY(-1px); }
  .btn-primary {
    background: var(--accent);
    color: var(--accent-ink);
    box-shadow: 0 1px 2px color-mix(in srgb, var(--accent) 30%, transparent), 0 8px 20px -8px color-mix(in srgb, var(--accent) 55%, transparent);
  }
  .btn-primary:hover { background: var(--accent-dark); }
  .btn-secondary {
    background: var(--card);
    color: var(--ink);
    border-color: var(--line);
    box-shadow: 0 1px 2px var(--shadow);
  }
  .btn-secondary:hover { border-color: var(--accent); }
  .btn-ghost {
    background: transparent;
    color: var(--ink-soft);
  }
  .btn-ghost:hover { color: var(--ink); }

  .copy-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 44px;
  }
  .copy-row code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    background: var(--card);
    border: 1px solid var(--line);
    padding: 6px 10px;
    border-radius: 6px;
    font-size: 12.5px;
    color: var(--ink);
  }
  .copy-btn {
    border: 1px solid var(--line);
    background: var(--card);
    color: var(--ink-soft);
    font-size: 11.5px;
    font-weight: 600;
    padding: 5px 10px;
    border-radius: 6px;
    cursor: pointer;
    font-family: inherit;
  }
  .copy-btn:hover { border-color: var(--accent); color: var(--accent); }
  .copy-btn[data-copied='true'] { color: #059669; border-color: #a7f3d0; }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 20px;
    margin-bottom: 20px;
  }
  .card {
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 22px 24px;
    box-shadow: 0 1px 3px var(--shadow);
  }
  .card h3 {
    font-size: 13px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--ink-faint);
    margin: 0 0 14px;
    font-weight: 700;
  }
  .card ul { margin: 0; padding: 0; list-style: none; }
  .card li {
    font-size: 14px;
    color: var(--ink-soft);
    padding: 7px 0;
    border-bottom: 1px dashed var(--line);
  }
  .card li:last-child { border-bottom: none; }
  .card li b { color: var(--ink); font-weight: 600; }
  .note-card { grid-column: 1 / -1; }
  .note-card ul {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 4px 32px;
  }
  .note-card li { break-inside: avoid; }

  .endpoints { margin-top: 44px; }
  .endpoint-group {
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 4px 22px;
    margin-bottom: 12px;
    box-shadow: 0 1px 3px var(--shadow);
  }
  .endpoint-group > summary {
    list-style: none;
    cursor: pointer;
    padding: 16px 0;
    font-size: 14px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .endpoint-group > summary::-webkit-details-marker { display: none; }
  .endpoint-group > summary::before {
    content: '›';
    color: var(--accent);
    font-weight: 700;
    font-size: 16px;
    transition: transform 0.15s ease;
  }
  .endpoint-group[open] > summary::before { transform: rotate(90deg); }
  .group-count {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 11px;
    font-weight: 400;
    color: var(--ink-faint);
    margin-left: auto;
  }
  .endpoint-group ul {
    list-style: none;
    margin: 0;
    padding: 0 0 12px;
    border-top: 1px solid var(--line);
  }
  .endpoint-row {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    padding: 9px 0 9px;
    border-bottom: 1px solid var(--line);
    font-size: 13.5px;
  }
  .endpoint-row:last-child { border-bottom: none; }
  .endpoint-row code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    color: var(--ink);
    background: var(--accent-soft);
    padding: 2px 6px;
    border-radius: 5px;
    font-size: 12.5px;
  }
  .endpoint-note {
    color: var(--ink-faint);
    margin-left: auto;
    font-size: 12.5px;
  }
  .chip {
    display: inline-block;
    min-width: 52px;
    text-align: center;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.03em;
    padding: 3px 7px;
    border-radius: 5px;
    color: #ffffff;
  }
  .chip-get { background: #059669; }
  .chip-post { background: #2563eb; }
  .chip-patch { background: #d97706; }
  .chip-delete { background: #dc2626; }

  footer {
    margin-top: 56px;
    padding-top: 20px;
    border-top: 1px solid var(--line);
    color: var(--ink-faint);
    font-size: 13px;
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }
  footer a { color: var(--ink-soft); }

  .toast {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translate(-50%, 12px);
    background: var(--ink);
    color: var(--bg);
    padding: 10px 18px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.2s ease, transform 0.2s ease;
    z-index: 20;
  }
  .toast.visible {
    opacity: 1;
    transform: translate(-50%, 0);
  }

  @media (max-width: 600px) {
    .note-card ul { grid-template-columns: 1fr; }
    .endpoint-note { display: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    * { transition: none !important; }
  }
</style>
</head>
<body>
  <div class="wrap">
    <div class="top-row">
      <span class="status-badge" data-state="checking" id="statusBadge">Checking API…</span>
      <button class="theme-toggle" id="themeToggle" type="button" aria-label="Toggle dark mode">◐</button>
    </div>

    <h1>EN2H Booking Platform API</h1>
    <p class="subtitle">
      A REST API for managing a service catalog and customer bookings — JWT auth,
      authenticated service management, and public booking creation with
      server-enforced business rules.
    </p>

    <div class="actions">
      <a class="btn btn-primary" href="${docsUrl}">Open Swagger Docs →</a>
      <a class="btn btn-secondary" href="/postman-collection.json" download aria-label="Download Postman collection (JSON)" id="postmanBtn">Download Postman Collection</a>
      <a class="btn btn-ghost" href="${healthUrl}">Health Check</a>
    </div>

    <div class="copy-row">
      <code id="startCmd">npm run start:dev</code>
      <button class="copy-btn" data-copy-target="startCmd" type="button">Copy</button>
    </div>

    <h2 class="section-heading">Overview</h2>
    <div class="grid">
      <div class="card">
        <h3>Tech Stack</h3>
        <ul>
          <li><b>Framework</b> — NestJS 11 + TypeScript</li>
          <li><b>Database</b> — SQLite (better-sqlite3), Postgres-ready</li>
          <li><b>Auth</b> — JWT access + refresh tokens, bcrypt</li>
          <li><b>Validation</b> — class-validator, global pipe</li>
          <li><b>Docs</b> — Swagger / OpenAPI + Postman</li>
        </ul>
      </div>
      <div class="card">
        <h3>Auth Model</h3>
        <ul>
          <li><b>Services</b> — authenticated only (create/update/delete/list/get)</li>
          <li><b>Create Booking</b> — public, no token required</li>
          <li><b>Manage Bookings</b> — authenticated (list/get/status/cancel)</li>
          <li><b>Tokens</b> — 15m access / 7d refresh, rotated on refresh</li>
        </ul>
      </div>
      <div class="card note-card">
        <h3>Business Rules Enforced Server-Side</h3>
        <ul>
          <li>Booking must reference an existing, <b>active</b> service.</li>
          <li><b>bookingDate + bookingTime</b> cannot be in the past.</li>
          <li>No double-booking a service/date/time slot — checked in code and backed by a DB index.</li>
          <li>Status follows a state machine: cancelled and completed bookings are terminal.</li>
          <li>Every response is <code>{ success, statusCode, data }</code>; errors are uniform too.</li>
          <li>List endpoints are paginated with <code>{ items, meta }</code>.</li>
        </ul>
      </div>
    </div>

    <div class="endpoints">
      <h2 class="section-heading">Endpoint Reference</h2>
      ${endpointGroup('Auth', AUTH_ENDPOINTS, true)}
      ${endpointGroup('Services (authenticated)', SERVICE_ENDPOINTS)}
      ${endpointGroup('Bookings', BOOKING_ENDPOINTS)}
    </div>

    <footer>
      <span>EN2H Software Engineer Intern — Technical Assignment</span>
      <span><a href="${docsUrl}">Full interactive API reference in Swagger →</a></span>
    </footer>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script>
    (function () {
      // Theme toggle: defaults to OS preference, persists an explicit choice.
      var root = document.documentElement;
      var toggle = document.getElementById('themeToggle');
      var stored = localStorage.getItem('en2h-theme');
      if (stored) root.setAttribute('data-theme', stored);

      function currentIsDark() {
        var explicit = root.getAttribute('data-theme');
        if (explicit) return explicit === 'dark';
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
      function paintToggle() {
        toggle.textContent = currentIsDark() ? '☀' : '☾';
      }
      toggle.addEventListener('click', function () {
        var next = currentIsDark() ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        localStorage.setItem('en2h-theme', next);
        paintToggle();
      });
      paintToggle();

      // Live health check badge.
      var badge = document.getElementById('statusBadge');
      fetch('${healthUrl}')
        .then(function (res) { return res.ok ? res.json() : Promise.reject(); })
        .then(function () {
          badge.textContent = 'API online';
          badge.setAttribute('data-state', 'up');
        })
        .catch(function () {
          badge.textContent = 'API unreachable';
          badge.setAttribute('data-state', 'down');
        });

      // Toast helper.
      var toast = document.getElementById('toast');
      var toastTimer;
      function showToast(text) {
        toast.textContent = text;
        toast.classList.add('visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
          toast.classList.remove('visible');
        }, 2200);
      }

      document.getElementById('postmanBtn').addEventListener('click', function () {
        showToast('Downloading Postman collection…');
      });

      // Copy-to-clipboard buttons.
      Array.prototype.forEach.call(document.querySelectorAll('.copy-btn'), function (btn) {
        btn.addEventListener('click', function () {
          var target = document.getElementById(btn.dataset.copyTarget);
          navigator.clipboard.writeText(target.textContent).then(function () {
            var original = btn.textContent;
            btn.textContent = 'Copied';
            btn.setAttribute('data-copied', 'true');
            showToast('Copied to clipboard');
            setTimeout(function () {
              btn.textContent = original;
              btn.removeAttribute('data-copied');
            }, 1500);
          });
        });
      });
    })();
  </script>
</body>
</html>`;
}
