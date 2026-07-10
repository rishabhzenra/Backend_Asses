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

const endpointGroup = (title: string, endpoints: Endpoint[]) => `
  <div class="endpoint-group">
    <h3>${title}</h3>
    <ul>${endpoints.map(endpointRow).join('')}</ul>
  </div>`;

export function buildLandingPageHtml(apiPrefix: string): string {
  const docsUrl = `/${apiPrefix}/docs`;
  const healthUrl = `/${apiPrefix}/health`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>EN2H Booking Platform API</title>
<style>
  :root {
    --ink: #0f172a;
    --ink-soft: #475569;
    --ink-faint: #94a3b8;
    --accent: #4f46e5;
    --accent-dark: #4338ca;
    --line: #e2e8f0;
    --card: #ffffff;
    --bg: #f7f8fb;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
      Helvetica, Arial, sans-serif;
    color: var(--ink);
    background-color: var(--bg);
    background-image:
      radial-gradient(circle at 1px 1px, rgba(15, 23, 42, 0.06) 1px, transparent 0);
    background-size: 22px 22px;
    min-height: 100vh;
  }
  .wrap {
    max-width: 980px;
    margin: 0 auto;
    padding: 56px 24px 80px;
  }
  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.02em;
    color: #059669;
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    padding: 4px 10px;
    border-radius: 999px;
    margin-bottom: 20px;
  }
  .status-badge::before {
    content: '';
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #059669;
  }
  h1 {
    font-size: 34px;
    font-weight: 800;
    margin: 0 0 8px;
    letter-spacing: -0.02em;
  }
  .subtitle {
    font-size: 16px;
    color: var(--ink-soft);
    max-width: 620px;
    line-height: 1.55;
    margin: 0 0 32px;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 48px;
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
  }
  .btn:hover { transform: translateY(-1px); }
  .btn-primary {
    background: var(--accent);
    color: #ffffff;
    box-shadow: 0 1px 2px rgba(79, 70, 229, 0.25), 0 8px 20px -8px rgba(79, 70, 229, 0.55);
  }
  .btn-primary:hover { background: var(--accent-dark); }
  .btn-secondary {
    background: var(--card);
    color: var(--ink);
    border-color: var(--line);
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  }
  .btn-secondary:hover { border-color: #cbd5e1; background: #fafbfd; }
  .btn-ghost {
    background: transparent;
    color: var(--ink-soft);
  }
  .btn-ghost:hover { color: var(--ink); }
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
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  }
  .card h2 {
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
  .note-card {
    grid-column: 1 / -1;
  }
  .note-card ul { columns: 2; column-gap: 32px; }
  .note-card li { break-inside: avoid; }
  .endpoints {
    margin-top: 44px;
  }
  .endpoints > h2 {
    font-size: 20px;
    font-weight: 700;
    margin: 0 0 18px;
  }
  .endpoint-group {
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 20px 22px;
    margin-bottom: 16px;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  }
  .endpoint-group h3 {
    font-size: 14px;
    font-weight: 700;
    margin: 0 0 10px;
    color: var(--ink);
  }
  .endpoint-group ul { list-style: none; margin: 0; padding: 0; }
  .endpoint-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid #f1f5f9;
    font-size: 13.5px;
  }
  .endpoint-row:last-child { border-bottom: none; }
  .endpoint-row code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    color: var(--ink);
    background: #f8fafc;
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
  @media (max-width: 600px) {
    .note-card ul { columns: 1; }
  }
</style>
</head>
<body>
  <div class="wrap">
    <span class="status-badge">API online</span>
    <h1>EN2H Booking Platform API</h1>
    <p class="subtitle">
      A REST API for managing a service catalog and customer bookings — JWT auth,
      authenticated service management, and public booking creation with
      server-enforced business rules.
    </p>

    <div class="actions">
      <a class="btn btn-primary" href="${docsUrl}">Open Swagger Docs →</a>
      <a class="btn btn-secondary" href="/postman-collection.json" download>Download Postman Collection</a>
      <a class="btn btn-ghost" href="${healthUrl}">Health Check</a>
    </div>

    <div class="grid">
      <div class="card">
        <h2>Tech Stack</h2>
        <ul>
          <li><b>Framework</b> — NestJS 11 + TypeScript</li>
          <li><b>Database</b> — SQLite (better-sqlite3), Postgres-ready</li>
          <li><b>Auth</b> — JWT access + refresh tokens, bcrypt</li>
          <li><b>Validation</b> — class-validator, global pipe</li>
          <li><b>Docs</b> — Swagger / OpenAPI + Postman</li>
        </ul>
      </div>
      <div class="card">
        <h2>Auth Model</h2>
        <ul>
          <li><b>Services</b> — authenticated only (create/update/delete/list/get)</li>
          <li><b>Create Booking</b> — public, no token required</li>
          <li><b>Manage Bookings</b> — authenticated (list/get/status/cancel)</li>
          <li><b>Tokens</b> — 15m access / 7d refresh, rotated on refresh</li>
        </ul>
      </div>
      <div class="card note-card">
        <h2>Notes — Business Rules Enforced Server-Side</h2>
        <ul>
          <li>A booking must reference an existing, <b>active</b> service (404 / 400 otherwise).</li>
          <li><b>bookingDate + bookingTime</b> cannot be in the past (400).</li>
          <li>No double-booking the same service/date/time slot (409) — checked in the
            service layer <i>and</i> backed by a partial unique DB index.</li>
          <li>Status transitions follow a state machine: <b>PENDING → CONFIRMED|CANCELLED</b>,
            <b>CONFIRMED → COMPLETED|CANCELLED</b>. CANCELLED and COMPLETED are terminal —
            a cancelled booking can never become COMPLETED.</li>
          <li>Every response is wrapped as <code>{ success, statusCode, data }</code>;
            every error as <code>{ statusCode, timestamp, path, message, error }</code>.</li>
          <li>List endpoints are paginated: <code>{ items, meta: { total, page, limit, totalPages } }</code>.</li>
        </ul>
      </div>
    </div>

    <div class="endpoints">
      <h2>Endpoint Reference</h2>
      ${endpointGroup('Auth', AUTH_ENDPOINTS)}
      ${endpointGroup('Services (authenticated)', SERVICE_ENDPOINTS)}
      ${endpointGroup('Bookings', BOOKING_ENDPOINTS)}
    </div>

    <footer>
      <span>EN2H Software Engineer Intern — Technical Assignment</span>
      <span><a href="${docsUrl}">Full interactive API reference in Swagger →</a></span>
    </footer>
  </div>
</body>
</html>`;
}
