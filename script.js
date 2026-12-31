(() => {
  const STORAGE_KEY = "codomax_todo_tasks_v1";

  const form = document.getElementById("todo-form");
  const input = document.getElementById("task-input");
  const errorEl = document.getElementById("form-error");
  const taskList = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const itemsLeft = document.getElementById("items-left");
  const progressBadge = document.getElementById("progress-badge");
  const clearCompletedBtn = document.getElementById("clear-completed");
  const filterButtons = document.querySelectorAll(".filter-btn");

  let tasks = loadTasks();
  let activeFilter = "all";

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      showError("Unable to save tasks to browser storage.");
    }
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = !message;
  }

  function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function addTask(rawText) {
    const text = rawText.trim();
    if (!text) {
      showError("Please enter a task before clicking Add.");
      return;
    }
    showError("");
    tasks.unshift({
      id: generateId(),
      text,
      completed: false,
      createdAt: new Date().toISOString(),
    });
    saveTasks();
    render();
    input.value = "";
    input.focus();
  }

  function toggleTask(id) {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    render();
  }

  function clearCompleted() {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    render();
  }

  function getFilteredTasks() {
    if (activeFilter === "active") {
      return tasks.filter((task) => !task.completed);
    }
    if (activeFilter === "completed") {
      return tasks.filter((task) => task.completed);
    }
    return tasks;
  }

  function render() {
    const filtered = getFilteredTasks();
    const totalCount = tasks.length;
    const completedCount = tasks.filter((t) => t.completed).length;
    const activeCount = totalCount - completedCount;

    taskList.innerHTML = "";

    filtered.forEach((task) => {
      const li = document.createElement("li");
      li.className = `task-item${task.completed ? " completed" : ""}`;
      li.dataset.id = task.id;

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "task-toggle";
      toggleBtn.setAttribute(
        "aria-label",
        task.completed ? `Mark "${task.text}" as active` : `Mark "${task.text}" as completed`
      );
      toggleBtn.setAttribute("aria-pressed", String(task.completed));
      toggleBtn.textContent = task.completed ? "\u2713" : "";
      toggleBtn.addEventListener("click", () => toggleTask(task.id));

      const textSpan = document.createElement("span");
      textSpan.className = "task-text";
      textSpan.textContent = task.text;
      textSpan.addEventListener("click", () => toggleTask(task.id));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "task-delete";
      deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", () => deleteTask(task.id));

      li.append(toggleBtn, textSpan, deleteBtn);
      taskList.appendChild(li);
    });

    emptyState.hidden = filtered.length > 0;
    itemsLeft.textContent = `${activeCount} ${activeCount === 1 ? "item" : "items"} left`;
    progressBadge.textContent = `${completedCount} / ${totalCount} done`;
    clearCompletedBtn.disabled = completedCount === 0;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(input.value);
  });

  input.addEventListener("input", () => {
    if (!errorEl.hidden && input.value.trim()) {
      showError("");
    }
  });

  clearCompletedBtn.addEventListener("click", clearCompleted);

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
      render();
    });
  });

  render();
})();
