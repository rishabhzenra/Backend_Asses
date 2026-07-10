/**
 * Light, professional Swagger UI theme. Swagger's own defaults ship a
 * dark-green topbar and mixed accent colors that read as "generated docs";
 * this overrides enough of the surface (background texture, cards, buttons,
 * chips, tables) to look like a deliberately designed page rather than a
 * recolored default.
 */
export const swaggerCustomCss = `
  .swagger-ui .topbar { display: none; }

  body {
    background-color: #f7f8fb;
    background-image:
      radial-gradient(circle at 1px 1px, rgba(15, 23, 42, 0.06) 1px, transparent 0);
    background-size: 22px 22px;
  }

  .swagger-ui {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
      Helvetica, Arial, sans-serif;
  }

  .swagger-ui .wrapper {
    max-width: 1000px;
    padding: 0 24px;
  }

  .swagger-ui .info {
    margin: 40px 0 24px;
  }

  .swagger-ui .info hgroup.main {
    margin-bottom: 12px;
  }

  .swagger-ui .info .title {
    color: #0f172a;
    font-weight: 800;
    letter-spacing: -0.02em;
  }

  .swagger-ui .info .title small.version-stamp {
    background: #4f46e5;
    border-radius: 999px;
  }

  .swagger-ui .info .description {
    color: #475569;
    font-size: 15px;
    line-height: 1.6;
  }

  .swagger-ui .info a.link,
  .swagger-ui .info a {
    color: #4f46e5;
    font-weight: 600;
  }

  .swagger-ui .scheme-container {
    background: #ffffff;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 18px 20px;
    margin: 0 0 24px;
  }

  .swagger-ui .opblock-tag-section {
    margin-bottom: 8px;
  }

  .swagger-ui .opblock-tag {
    border-bottom: 1px solid #e2e8f0;
    color: #0f172a;
    font-weight: 700;
    font-size: 16px;
    padding: 12px 0;
  }

  .swagger-ui .opblock-tag:hover {
    background: transparent;
  }

  .swagger-ui .opblock-tag small {
    color: #94a3b8;
    font-weight: 400;
  }

  .swagger-ui .opblock {
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
    margin-bottom: 12px;
  }

  .swagger-ui .opblock .opblock-summary {
    border-radius: 10px;
    padding: 6px 10px;
  }

  .swagger-ui .opblock .opblock-summary-path {
    color: #0f172a;
    font-weight: 600;
  }

  .swagger-ui .opblock .opblock-summary-description {
    color: #64748b;
  }

  .swagger-ui .opblock.opblock-post {
    background: rgba(37, 99, 235, 0.035);
    border-color: #bfdbfe;
  }
  .swagger-ui .opblock.opblock-post .opblock-summary-method {
    background: #2563eb;
  }
  .swagger-ui .opblock.opblock-post .tab-header .tab-item.active h4 span::after {
    background: #2563eb;
  }

  .swagger-ui .opblock.opblock-get {
    background: rgba(5, 150, 105, 0.035);
    border-color: #a7f3d0;
  }
  .swagger-ui .opblock.opblock-get .opblock-summary-method {
    background: #059669;
  }

  .swagger-ui .opblock.opblock-patch {
    background: rgba(217, 119, 6, 0.035);
    border-color: #fde68a;
  }
  .swagger-ui .opblock.opblock-patch .opblock-summary-method {
    background: #d97706;
  }

  .swagger-ui .opblock.opblock-delete {
    background: rgba(220, 38, 38, 0.035);
    border-color: #fecaca;
  }
  .swagger-ui .opblock.opblock-delete .opblock-summary-method {
    background: #dc2626;
  }

  .swagger-ui .opblock-summary-method {
    border-radius: 6px;
    font-weight: 700;
    min-width: 74px;
    text-align: center;
  }

  .swagger-ui .opblock-body pre.microlight {
    background: #0f172a;
    border-radius: 8px;
  }

  .swagger-ui .btn {
    border-radius: 7px;
    font-weight: 600;
    box-shadow: none;
  }

  .swagger-ui .btn.authorize {
    border-color: #4f46e5;
    color: #4f46e5;
    background: #ffffff;
  }
  .swagger-ui .btn.authorize:hover {
    background: #eef2ff;
  }
  .swagger-ui .btn.authorize svg {
    fill: #4f46e5;
  }

  .swagger-ui .btn.execute {
    background: #4f46e5;
    border-color: #4f46e5;
    color: #ffffff;
  }
  .swagger-ui .btn.execute:hover {
    background: #4338ca;
    border-color: #4338ca;
  }

  .swagger-ui .btn.try-out__btn {
    border-color: #cbd5e1;
    color: #334155;
  }

  .swagger-ui .btn.cancel {
    border-color: #fecaca;
    color: #dc2626;
    background: #ffffff;
  }

  .swagger-ui select,
  .swagger-ui input[type='text'],
  .swagger-ui input[type='email'],
  .swagger-ui input[type='password'],
  .swagger-ui textarea {
    border-radius: 7px;
    border: 1px solid #cbd5e1;
  }
  .swagger-ui select:focus,
  .swagger-ui input:focus,
  .swagger-ui textarea:focus {
    border-color: #4f46e5;
    outline: none;
    box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12);
  }

  .swagger-ui table thead tr th,
  .swagger-ui table thead tr td {
    border-bottom: 1px solid #e2e8f0;
    color: #475569;
    font-weight: 600;
  }

  .swagger-ui .parameter__name {
    color: #0f172a;
    font-weight: 600;
  }
  .swagger-ui .parameter__type {
    color: #4f46e5;
  }
  .swagger-ui .parameter__in {
    color: #94a3b8;
  }

  .swagger-ui .model-box {
    background: #f8fafc;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
  }
  .swagger-ui .model-title {
    color: #0f172a;
  }
  .swagger-ui section.models {
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    background: #ffffff;
  }
  .swagger-ui section.models .model-container {
    background: #f8fafc;
    border-radius: 8px;
  }
  .swagger-ui section.models h4 {
    color: #0f172a;
  }

  .swagger-ui .responses-inner h4,
  .swagger-ui .responses-inner h5 {
    color: #0f172a;
  }

  .swagger-ui .response-col_status {
    color: #0f172a;
    font-weight: 700;
  }

  .swagger-ui .response-col_description__inner div.markdown p {
    color: #64748b;
  }

  .swagger-ui .tab li {
    color: #64748b;
  }
  .swagger-ui .tab li.active {
    color: #4f46e5;
  }

  .swagger-ui .loading-container .loading::before {
    border-color: #4f46e5 transparent transparent;
  }
`;
