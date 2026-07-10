/**
 * Plain, formal, white Swagger UI theme. No background texture, no
 * per-method row tinting — just clean white cards, thin grey borders,
 * and color used only where it's functionally meaningful (method badges,
 * lock icons, the Authorize/Execute buttons).
 */
export const swaggerCustomCss = `
  .swagger-ui .topbar { display: none; }

  body {
    background: #ffffff;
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

  .swagger-ui .info .title {
    color: #111827;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .swagger-ui .info .title small.version-stamp {
    background: #374151;
    border-radius: 4px;
  }

  .swagger-ui .info .description {
    color: #4b5563;
    font-size: 14.5px;
    line-height: 1.6;
  }

  .swagger-ui .info a.link,
  .swagger-ui .info a {
    color: #1d4ed8;
    font-weight: 600;
  }

  .swagger-ui .scheme-container {
    background: #ffffff;
    box-shadow: none;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 16px 20px;
    margin: 0 0 24px;
  }

  .swagger-ui .opblock-tag-section {
    margin-bottom: 4px;
  }

  .swagger-ui .opblock-tag {
    border-bottom: 1px solid #e5e7eb;
    color: #111827;
    font-weight: 700;
    font-size: 15px;
    padding: 12px 0;
  }
  .swagger-ui .opblock-tag:hover {
    background: transparent;
  }
  .swagger-ui .opblock-tag small {
    color: #9ca3af;
    font-weight: 400;
  }

  /* Flat, bordered rows — Swagger UI's own stylesheet tints these by
     method (green/blue/orange/red backgrounds); override all four
     variants explicitly back to plain white. */
  .swagger-ui .opblock,
  .swagger-ui .opblock.opblock-post,
  .swagger-ui .opblock.opblock-get,
  .swagger-ui .opblock.opblock-patch,
  .swagger-ui .opblock.opblock-delete {
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    box-shadow: none;
    margin-bottom: 8px;
  }
  .swagger-ui .opblock .opblock-summary,
  .swagger-ui .opblock.opblock-post .opblock-summary,
  .swagger-ui .opblock.opblock-get .opblock-summary,
  .swagger-ui .opblock.opblock-patch .opblock-summary,
  .swagger-ui .opblock.opblock-delete .opblock-summary {
    background: #ffffff;
    border: none;
    padding: 6px 10px;
  }
  .swagger-ui .opblock.opblock-post,
  .swagger-ui .opblock.opblock-get,
  .swagger-ui .opblock.opblock-patch,
  .swagger-ui .opblock.opblock-delete {
    border-color: #e5e7eb;
  }
  .swagger-ui .opblock .opblock-summary-path {
    color: #111827;
    font-weight: 600;
  }
  .swagger-ui .opblock .opblock-summary-description {
    color: #6b7280;
  }

  /* Method badges keep their color — that's a functional signal, not decor. */
  .swagger-ui .opblock-summary-method {
    border-radius: 4px;
    font-weight: 700;
    min-width: 70px;
    text-align: center;
  }
  .swagger-ui .opblock.opblock-post .opblock-summary-method { background: #1d4ed8; }
  .swagger-ui .opblock.opblock-get .opblock-summary-method { background: #047857; }
  .swagger-ui .opblock.opblock-patch .opblock-summary-method { background: #b45309; }
  .swagger-ui .opblock.opblock-delete .opblock-summary-method { background: #b91c1c; }

  .swagger-ui .opblock-body pre.microlight {
    background: #111827;
    border-radius: 4px;
  }

  .swagger-ui .btn {
    border-radius: 4px;
    font-weight: 600;
    box-shadow: none;
  }

  .swagger-ui .btn.authorize {
    border-color: #374151;
    color: #374151;
    background: #ffffff;
  }
  .swagger-ui .btn.authorize:hover {
    background: #f9fafb;
  }
  .swagger-ui .btn.authorize svg {
    fill: #374151;
  }

  .swagger-ui .btn.execute {
    background: #1d4ed8;
    border-color: #1d4ed8;
    color: #ffffff;
  }
  .swagger-ui .btn.execute:hover {
    background: #1e40af;
    border-color: #1e40af;
  }

  .swagger-ui .btn.try-out__btn {
    border-color: #d1d5db;
    color: #374151;
  }

  .swagger-ui .btn.cancel {
    border-color: #d1d5db;
    color: #b91c1c;
    background: #ffffff;
  }

  .swagger-ui select,
  .swagger-ui input[type='text'],
  .swagger-ui input[type='email'],
  .swagger-ui input[type='password'],
  .swagger-ui textarea {
    border-radius: 4px;
    border: 1px solid #d1d5db;
  }
  .swagger-ui select:focus,
  .swagger-ui input:focus,
  .swagger-ui textarea:focus {
    border-color: #1d4ed8;
    outline: none;
    box-shadow: 0 0 0 2px rgba(29, 78, 216, 0.15);
  }

  .swagger-ui table thead tr th,
  .swagger-ui table thead tr td {
    border-bottom: 1px solid #e5e7eb;
    color: #4b5563;
    font-weight: 600;
  }

  .swagger-ui .parameter__name {
    color: #111827;
    font-weight: 600;
  }
  .swagger-ui .parameter__type {
    color: #374151;
  }
  .swagger-ui .parameter__in {
    color: #9ca3af;
  }

  .swagger-ui .model-box {
    background: #f9fafb;
    border-radius: 4px;
    border: 1px solid #e5e7eb;
  }
  .swagger-ui .model-title {
    color: #111827;
  }
  .swagger-ui section.models {
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    background: #ffffff;
  }
  .swagger-ui section.models .model-container {
    background: #f9fafb;
    border-radius: 4px;
  }
  .swagger-ui section.models h4 {
    color: #111827;
  }

  .swagger-ui .responses-inner h4,
  .swagger-ui .responses-inner h5 {
    color: #111827;
  }

  .swagger-ui .response-col_status {
    color: #111827;
    font-weight: 700;
  }

  .swagger-ui .response-col_description__inner div.markdown p {
    color: #6b7280;
  }

  .swagger-ui .tab li {
    color: #6b7280;
  }
  .swagger-ui .tab li.active {
    color: #1d4ed8;
  }
  .swagger-ui .tab li.active::before,
  .swagger-ui .tab li.active::after,
  .swagger-ui .tab-item.active .opblock-title span::after {
    background: #1d4ed8 !important;
  }

  /* Swagger's bundled stylesheet gives the content-type <select> a green
     border by default; force it to the neutral/focus palette instead. */
  .swagger-ui .opblock-body select,
  .swagger-ui select.content-type {
    border-color: #d1d5db !important;
  }

  .swagger-ui .loading-container .loading::before {
    border-color: #1d4ed8 transparent transparent;
  }
`;
