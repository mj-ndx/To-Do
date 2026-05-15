const express = require("express");
const cors = require("cors");
const path = require("path");
const todosRouter = require("./routes/todos.routes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/openapi", express.static(path.join(__dirname, "../openapi")));

const apiOverview = {
  name: "To-Do REST API",
  version: "1.0.0",
  openapi: "/openapi/openapi.yaml",
  endpoints: [
    {
      method: "GET",
      path: "/api",
      description: "Shows this API overview with endpoint descriptions and a link to the OpenAPI specification.",
    },
    {
      method: "GET",
      path: "/api/todos",
      description: "Returns all To-Do entries. Supports search, completed, importance, sortBy and order query parameters.",
    },
    {
      method: "POST",
      path: "/api/todos",
      description: "Creates a new To-Do entry from a JSON request body.",
    },
    {
      method: "GET",
      path: "/api/todos/:id",
      description: "Returns one To-Do entry by ID.",
    },
    {
      method: "PUT",
      path: "/api/todos/:id",
      description: "Updates an existing To-Do entry by ID.",
    },
    {
      method: "DELETE",
      path: "/api/todos/:id",
      description: "Deletes an existing To-Do entry by ID.",
    },
  ],
};

function renderApiOverview() {
  const rows = apiOverview.endpoints
    .map(
      (endpoint) => `
        <tr>
          <td><span class="method">${endpoint.method}</span></td>
          <td><code>${endpoint.path}</code></td>
          <td>${endpoint.description}</td>
        </tr>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${apiOverview.name}</title>
    <style>
      :root {
        color-scheme: light;
        --text: #152238;
        --muted: #5f6f82;
        --line: #d9e2ec;
        --blue: #2855b8;
        --teal: #0f8a83;
        --bg: #eef2f5;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: linear-gradient(135deg, #eef2f5 0%, #f6f0e8 100%);
        color: var(--text);
      }
      main {
        width: min(980px, calc(100% - 32px));
        margin: 0 auto;
        padding: 48px 0;
      }
      header {
        margin-bottom: 22px;
      }
      .eyebrow {
        color: var(--teal);
        font-size: 13px;
        font-weight: 800;
        text-transform: uppercase;
      }
      h1 {
        margin: 10px 0;
        font-size: clamp(34px, 6vw, 54px);
        line-height: 1;
      }
      p {
        margin: 0;
        color: var(--muted);
        font-size: 17px;
      }
      a {
        color: var(--blue);
        font-weight: 800;
      }
      .panel {
        overflow: hidden;
        border: 1px solid rgba(255,255,255,0.8);
        border-radius: 8px;
        background: rgba(255,255,255,0.92);
        box-shadow: 0 24px 60px rgba(18, 32, 51, 0.12);
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      th, td {
        padding: 16px;
        border-bottom: 1px solid var(--line);
        text-align: left;
        vertical-align: top;
      }
      th {
        background: #f7f9fb;
        color: #344054;
        font-size: 13px;
        text-transform: uppercase;
      }
      tr:last-child td {
        border-bottom: 0;
      }
      code {
        color: #1d3f8a;
        font-weight: 800;
      }
      .method {
        display: inline-block;
        min-width: 66px;
        border-radius: 999px;
        padding: 6px 10px;
        background: #e9f2ff;
        color: #1d3f8a;
        font-size: 12px;
        font-weight: 900;
        text-align: center;
      }
      .links {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin: 22px 0;
      }
      .links a {
        border: 1px solid var(--line);
        border-radius: 8px;
        padding: 10px 12px;
        background: white;
        text-decoration: none;
      }
      @media (max-width: 680px) {
        th:nth-child(3), td:nth-child(3) {
          display: block;
        }
      }
    </style>
  </head>
  <body>
    <main>
      <header>
        <span class="eyebrow">API overview</span>
        <h1>${apiOverview.name}</h1>
        <p>Endpoint overview from the same route surface as the application.</p>
      </header>
      <div class="links">
        <a href="${apiOverview.openapi}">OpenAPI YAML</a>
        <a href="/api?format=json">JSON overview</a>
      </div>
      <section class="panel">
        <table>
          <thead>
            <tr>
              <th>Method</th>
              <th>Endpoint</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </section>
    </main>
  </body>
</html>`;
}

app.get("/", (req, res) => {
  res.json({
    message: "To-Do REST API is running",
    api: "/api",
    documentation: "/openapi/openapi.yaml",
  });
});

app.get("/api", (req, res) => {
  if (req.query.format === "json" || req.get("accept")?.includes("application/json")) {
    return res.json(apiOverview);
  }

  res.type("html").send(renderApiOverview());
});

app.use("/api/todos", todosRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});

module.exports = app;
