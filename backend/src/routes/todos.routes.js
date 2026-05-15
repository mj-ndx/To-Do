const express = require("express");
const controller = require("../controllers/todos.controller");

const router = express.Router();

router.get("/", controller.getTodos);
router.get("/:id", controller.getTodo);
router.post("/", controller.createTodo);
router.put("/:id", controller.updateTodo);
router.delete("/:id", controller.deleteTodo);


module.exports = router;
