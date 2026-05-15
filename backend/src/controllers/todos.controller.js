const todoService = require("../services/todos.service");

async function getTodos(req, res, next) {
  try {
    const todos = await todoService.getAllTodos(req.query);
    res.json(todos);
  } catch (error) {
    next(error);
  }
}

async function getTodo(req, res, next) {
  try {
    const todo = await todoService.getTodoById(req.params.id);

    if (!todo) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json(todo);
  } catch (error) {
    next(error);
  }
}

async function createTodo(req, res, next) {
  try {
    const todo = await todoService.createTodo(req.body);
    res.status(201).json(todo);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
}

async function updateTodo(req, res, next) {
  try {
    const todo = await todoService.updateTodo(req.params.id, req.body);

    if (!todo) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json(todo);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
}

async function deleteTodo(req, res, next) {
  try {
    const todo = await todoService.deleteTodo(req.params.id);

    if (!todo) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json({ message: "Todo deleted", todo });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTodos,
  getTodo,
  createTodo,
  updateTodo,
  deleteTodo,
};
