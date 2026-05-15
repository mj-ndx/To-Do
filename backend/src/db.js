const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || "todo_user",
  password: process.env.DB_PASSWORD || "todo_password",
  database: process.env.DB_NAME || "todo_db",
});

module.exports = pool;
