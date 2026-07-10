/**
 * Light, professional Swagger UI theme. Swagger's own defaults ship a
 * dark-green topbar and mixed accent colors that read as "generated docs";
 * this overrides just enough to look like a deliberately designed page.
 */
export const swaggerCustomCss = `
  .swagger-ui .topbar { display: none; }

  body {
    background: #f8fafc;
  }

  .swagger-ui {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
      Helvetica, Arial, sans-serif;
  }

  .swagger-ui .info {
    margin: 32px 0 24px;
  }

  .swagger-ui .info .title {
    color: #0f172a;
    font-weight: 700;
  }

  .swagger-ui .info .title small.version-stamp {
    background: #4f46e5;
  }

  .swagger-ui .info a.link,
  .swagger-ui .info a {
    color: #4f46e5;
  }

  .swagger-ui .scheme-container {
    background: #ffffff;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 16px;
  }

  .swagger-ui .opblock-tag {
    border-bottom: 1px solid #e2e8f0;
    color: #0f172a;
    font-weight: 600;
  }

  .swagger-ui .opblock {
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    box-shadow: none;
    margin-bottom: 12px;
  }

  .swagger-ui .opblock .opblock-summary {
    border-radius: 8px;
  }

  .swagger-ui .opblock.opblock-post {
    background: rgba(37, 99, 235, 0.04);
    border-color: #bfdbfe;
  }
  .swagger-ui .opblock.opblock-post .opblock-summary-method {
    background: #2563eb;
  }

  .swagger-ui .opblock.opblock-get {
    background: rgba(5, 150, 105, 0.04);
    border-color: #a7f3d0;
  }
  .swagger-ui .opblock.opblock-get .opblock-summary-method {
    background: #059669;
  }

  .swagger-ui .opblock.opblock-patch {
    background: rgba(217, 119, 6, 0.04);
    border-color: #fde68a;
  }
  .swagger-ui .opblock.opblock-patch .opblock-summary-method {
    background: #d97706;
  }

  .swagger-ui .opblock.opblock-delete {
    background: rgba(220, 38, 38, 0.04);
    border-color: #fecaca;
  }
  .swagger-ui .opblock.opblock-delete .opblock-summary-method {
    background: #dc2626;
  }

  .swagger-ui .opblock-summary-method {
    border-radius: 6px;
    font-weight: 700;
  }

  .swagger-ui .btn.authorize {
    border-color: #4f46e5;
    color: #4f46e5;
    border-radius: 6px;
  }
  .swagger-ui .btn.authorize svg {
    fill: #4f46e5;
  }

  .swagger-ui .btn.execute {
    background: #4f46e5;
    border-color: #4f46e5;
    border-radius: 6px;
  }

  .swagger-ui select,
  .swagger-ui input[type='text'],
  .swagger-ui input[type='email'],
  .swagger-ui input[type='password'],
  .swagger-ui textarea {
    border-radius: 6px;
    border: 1px solid #cbd5e1;
  }

  .swagger-ui table thead tr th,
  .swagger-ui table thead tr td {
    border-bottom: 1px solid #e2e8f0;
    color: #475569;
  }

  .swagger-ui .model-box {
    background: #f8fafc;
    border-radius: 6px;
  }

  .swagger-ui .response-col_status {
    color: #0f172a;
    font-weight: 600;
  }
`;
