import React, { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const emptyForm = {
  title: "",
  description: "",
  importance: "normal",
  due_date: "",
  completed: false,
};

function App() {
  const [todos, setTodos] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [completedFilter, setCompletedFilter] = useState("");
  const [importanceFilter, setImportanceFilter] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [order, setOrder] = useState("desc");
  const [error, setError] = useState("");
  const totalTodos = todos.length;
  const completedTodos = todos.filter((todo) => todo.completed).length;
  const openTodos = totalTodos - completedTodos;

  async function fetchTodos() {
    try {
      const params = new URLSearchParams();

      if (search) params.append("search", search);
      if (completedFilter) params.append("completed", completedFilter);
      if (importanceFilter) params.append("importance", importanceFilter);
      if (sortBy) params.append("sortBy", sortBy);
      if (order) params.append("order", order);

      const response = await fetch(`${API_BASE_URL}/todos?${params.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to fetch todos");
        return;
      }

      setTodos(data);
      setError("");
    } catch (error) {
      setError(`Cannot connect to the API at ${API_BASE_URL}`);
    }
  }

  useEffect(() => {
    fetchTodos();
  }, [search, completedFilter, importanceFilter, sortBy, order]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const method = editingId ? "PUT" : "POST";
    const url = editingId
      ? `${API_BASE_URL}/todos/${editingId}`
      : `${API_BASE_URL}/todos`;

    const payload = {
      ...form,
      due_date: form.due_date || null,
    };

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Saving failed");
      return;
    }

    setForm(emptyForm);
    setEditingId(null);
    await fetchTodos();
  }

  function startEditing(todo) {
    setEditingId(todo.id);
    setForm({
      title: todo.title || "",
      description: todo.description || "",
      importance: todo.importance || "normal",
      due_date: todo.due_date ? todo.due_date.substring(0, 10) : "",
      completed: todo.completed,
    });
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function toggleCompleted(todo) {
    await fetch(`${API_BASE_URL}/todos/${todo.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: todo.title,
        description: todo.description,
        importance: todo.importance,
        due_date: todo.due_date ? todo.due_date.substring(0, 10) : null,
        completed: !todo.completed,
      }),
    });

    await fetchTodos();
  }

  async function deleteTodo(id) {
    const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Delete failed");
      return;
    }

    await fetchTodos();
  }

  return (
    <main className="page">
      <section className="app-shell">
        <header className="header">
          <div className="header-copy">
            <span className="eyebrow">Task workspace</span>
            <h1>To-Do App</h1>
            <p>Plan, prioritize, and keep your tasks moving.</p>
          </div>
          <div className="stats">
            <div className="stat">
              <span>{totalTodos}</span>
              <small>Shown</small>
            </div>
            <div className="stat">
              <span>{openTodos}</span>
              <small>Open</small>
            </div>
            <div className="stat">
              <span>{completedTodos}</span>
              <small>Done</small>
            </div>
          </div>
        </header>

        {error && <div className="error">{error}</div>}

        <div className="workspace">
          <form className="todo-form panel" onSubmit={handleSubmit}>
            <div className="panel-heading">
              <h2>{editingId ? "Edit task" : "Create task"}</h2>
              <span>{editingId ? `ID ${editingId}` : "New"}</span>
            </div>

            <label>
              <span>Title</span>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Write the next task"
                required
              />
            </label>

            <label>
              <span>Description</span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Add useful details"
              />
            </label>

            <div className="form-row">
              <label>
                <span>Importance</span>
                <select name="importance" value={form.importance} onChange={handleChange}>
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
              </label>

              <label>
                <span>Due date</span>
                <input
                  type="date"
                  name="due_date"
                  value={form.due_date}
                  onChange={handleChange}
                />
              </label>
            </div>

            <label className="checkbox-label">
              <input
                type="checkbox"
                name="completed"
                checked={form.completed}
                onChange={handleChange}
              />
              <span>Completed</span>
            </label>

            <div className="button-row">
              <button type="submit">{editingId ? "Update task" : "Create task"}</button>
              {editingId && (
                <button type="button" className="secondary" onClick={cancelEditing}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <section className="task-panel panel">
            <div className="panel-heading">
              <h2>Tasks</h2>
              <span>{totalTodos} shown</span>
            </div>

            <section className="filters">
              <label className="search-field">
                <span>Search</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Title or description"
                />
              </label>

              <label>
                <span>Status</span>
                <select value={completedFilter} onChange={(event) => setCompletedFilter(event.target.value)}>
                  <option value="">All states</option>
                  <option value="false">Open</option>
                  <option value="true">Completed</option>
                </select>
              </label>

              <label>
                <span>Importance</span>
                <select value={importanceFilter} onChange={(event) => setImportanceFilter(event.target.value)}>
                  <option value="">All levels</option>
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
              </label>

              <label>
                <span>Sort by</span>
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                  <option value="created_at">Created date</option>
                  <option value="updated_at">Updated date</option>
                  <option value="due_date">Due date</option>
                  <option value="importance">Importance</option>
                  <option value="title">Title</option>
                  <option value="completed">Completed</option>
                </select>
              </label>

              <label>
                <span>Order</span>
                <select value={order} onChange={(event) => setOrder(event.target.value)}>
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </label>
            </section>

            <section className="todo-list">
              {todos.length === 0 ? (
                <div className="empty">
                  <strong>No To-Dos found.</strong>
                  <span>Create one or adjust the current filters.</span>
                </div>
              ) : (
                todos.map((todo) => (
                  <article key={todo.id} className={`todo-item ${todo.completed ? "completed" : ""}`}>
                    <div className="todo-main">
                      <div className="todo-title-row">
                        <h3>{todo.title}</h3>
                        <span className={`badge ${todo.importance}`}>{todo.importance}</span>
                      </div>
                      {todo.description && <p>{todo.description}</p>}
                      <div className="meta">
                        <span>Due: {todo.due_date ? todo.due_date.substring(0, 10) : "No date"}</span>
                        <span>{todo.completed ? "Completed" : "Open"}</span>
                      </div>
                    </div>

                    <div className="todo-actions">
                      <button onClick={() => toggleCompleted(todo)}>
                        {todo.completed ? "Reopen" : "Done"}
                      </button>
                      <button className="secondary" onClick={() => startEditing(todo)}>Edit</button>
                      <button className="danger" onClick={() => deleteTodo(todo.id)}>Delete</button>
                    </div>
                  </article>
                ))
              )}
            </section>
          </section>
        </div>
      </section>
    </main>
  );
}

export default App;
