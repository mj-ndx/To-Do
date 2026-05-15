const request = require("supertest");
const app = require("../app");
const pool = require("../db");

beforeAll(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS todos (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      importance VARCHAR(20) NOT NULL DEFAULT 'normal' CHECK (importance IN ('low', 'normal', 'high')),
      due_date DATE,
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

beforeEach(async () => {
  await pool.query("TRUNCATE TABLE todos RESTART IDENTITY");
});

afterAll(async () => {
  await pool.end();
});

describe("To-Do REST API", () => {
  test("GET /api returns the API overview", async () => {
    const response = await request(app).get("/api?format=json");

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("To-Do REST API");
    expect(response.body.openapi).toBe("/openapi/openapi.yaml");
    expect(response.body.endpoints).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ method: "GET", path: "/api/todos" }),
        expect.objectContaining({ method: "POST", path: "/api/todos" }),
        expect.objectContaining({ method: "PUT", path: "/api/todos/:id" }),
        expect.objectContaining({ method: "DELETE", path: "/api/todos/:id" }),
      ])
    );
  });

  test("POST /api/todos creates a todo", async () => {
    const response = await request(app)
      .post("/api/todos")
      .send({
        title: "Learn REST",
        description: "Practice API endpoints",
        importance: "high",
        due_date: "2026-06-01",
      });

    expect(response.status).toBe(201);
    expect(response.body.title).toBe("Learn REST");
    expect(response.body.importance).toBe("high");
  });

  test("GET /api/todos returns todos", async () => {
    await request(app).post("/api/todos").send({ title: "Todo 1", importance: "normal" });
    await request(app).post("/api/todos").send({ title: "Todo 2", importance: "low" });

    const response = await request(app).get("/api/todos");

    expect(response.status).toBe(200);
    expect(response.body.length).toBe(2);
  });

  test("GET /api/todos supports search", async () => {
    await request(app).post("/api/todos").send({ title: "Study database" });
    await request(app).post("/api/todos").send({ title: "Buy food" });

    const response = await request(app).get("/api/todos?search=database");

    expect(response.status).toBe(200);
    expect(response.body.length).toBe(1);
    expect(response.body[0].title).toBe("Study database");
  });

  test("GET /api/todos supports filtering by importance", async () => {
    await request(app).post("/api/todos").send({ title: "Urgent task", importance: "high" });
    await request(app).post("/api/todos").send({ title: "Small task", importance: "low" });

    const response = await request(app).get("/api/todos?importance=high");

    expect(response.status).toBe(200);
    expect(response.body.length).toBe(1);
    expect(response.body[0].importance).toBe("high");
  });

  test("GET /api/todos supports filtering by completed state", async () => {
    await request(app).post("/api/todos").send({ title: "Open task", completed: false });
    await request(app).post("/api/todos").send({ title: "Done task", completed: true });

    const response = await request(app).get("/api/todos?completed=true");

    expect(response.status).toBe(200);
    expect(response.body.length).toBe(1);
    expect(response.body[0].title).toBe("Done task");
    expect(response.body[0].completed).toBe(true);
  });

  test("GET /api/todos supports sorting", async () => {
    await request(app).post("/api/todos").send({ title: "Later task", due_date: "2026-06-02" });
    await request(app).post("/api/todos").send({ title: "Earlier task", due_date: "2026-06-01" });

    const response = await request(app).get("/api/todos?sortBy=due_date&order=asc");

    expect(response.status).toBe(200);
    expect(response.body.map((todo) => todo.title)).toEqual(["Earlier task", "Later task"]);
  });

  test("PUT /api/todos/:id updates a todo", async () => {
    const createResponse = await request(app).post("/api/todos").send({ title: "Old title" });

    const response = await request(app)
      .put(`/api/todos/${createResponse.body.id}`)
      .send({
        title: "New title",
        description: "Updated description",
        importance: "high",
        due_date: "2026-06-02",
        completed: true,
      });

    expect(response.status).toBe(200);
    expect(response.body.title).toBe("New title");
    expect(response.body.completed).toBe(true);
  });

  test("DELETE /api/todos/:id deletes a todo", async () => {
    const createResponse = await request(app).post("/api/todos").send({ title: "Delete me" });

    const response = await request(app).delete(`/api/todos/${createResponse.body.id}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Todo deleted");
  });
});
