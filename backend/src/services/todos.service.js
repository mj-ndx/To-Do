const pool = require("../db");

const allowedSortFields = {
  id: "id",
  title: "title",
  importance: "importance",
  due_date: "due_date",
  completed: "completed",
  created_at: "created_at",
  updated_at: "updated_at",
};

function normalizeTodoInput(body) {
  return {
    title: body.title?.trim(),
    description: body.description?.trim() || null,
    importance: body.importance || "normal",
    due_date: body.due_date || null,
    completed: body.completed === true || body.completed === "true",
  };
}

function validateTodoInput(todo, isUpdate = false) {
  const errors = [];

  if (!isUpdate && !todo.title) {
    errors.push("Title is required");
  }

  if (todo.title !== undefined && todo.title !== null && todo.title.length > 255) {
    errors.push("Title must be at most 255 characters");
  }

  if (todo.importance && !["low", "normal", "high"].includes(todo.importance)) {
    errors.push("Importance must be one of: low, normal, high");
  }

  return errors;
}

async function getAllTodos(query) {
  const values = [];
  const where = [];

  if (query.search) {
    values.push(`%${query.search}%`);
    where.push(`(title ILIKE $${values.length} OR description ILIKE $${values.length})`);
  }

  if (query.completed === "true" || query.completed === "false") {
    values.push(query.completed === "true");
    where.push(`completed = $${values.length}`);
  }

  if (["low", "normal", "high"].includes(query.importance)) {
    values.push(query.importance);
    where.push(`importance = $${values.length}`);
  }

  const sortBy = allowedSortFields[query.sortBy] || "created_at";
  const order = query.order?.toLowerCase() === "asc" ? "ASC" : "DESC";

  const sql = `
    SELECT * FROM todos
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY ${sortBy} ${order}, id ASC
  `;

  const result = await pool.query(sql, values);
  return result.rows;
}

async function getTodoById(id) {
  const result = await pool.query("SELECT * FROM todos WHERE id = $1", [id]);
  return result.rows[0];
}

async function createTodo(body) {
  const todo = normalizeTodoInput(body);
  const errors = validateTodoInput(todo);

  if (errors.length) {
    const error = new Error(errors.join(", "));
    error.status = 400;
    throw error;
  }

  const result = await pool.query(
    `INSERT INTO todos (title, description, importance, due_date, completed)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [todo.title, todo.description, todo.importance, todo.due_date, todo.completed]
  );

  return result.rows[0];
}

async function updateTodo(id, body) {
  const todo = normalizeTodoInput(body);
  const errors = validateTodoInput(todo, true);

  if (!todo.title) {
    errors.push("Title is required");
  }

  if (errors.length) {
    const error = new Error(errors.join(", "));
    error.status = 400;
    throw error;
  }

  const result = await pool.query(
    `UPDATE todos
     SET title = $1,
         description = $2,
         importance = $3,
         due_date = $4,
         completed = $5,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $6
     RETURNING *`,
    [todo.title, todo.description, todo.importance, todo.due_date, todo.completed, id]
  );

  return result.rows[0];
}

async function deleteTodo(id) {
  const result = await pool.query("DELETE FROM todos WHERE id = $1 RETURNING *", [id]);
  return result.rows[0];
}

module.exports = {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
};
