// Data
const storageKey = "todo-app";
const emptyMessages = {
  all: "No tasks yet. Add one above.",
  active: "You’re all caught up!",
  done: "Tick a task and it’ll show up here."
};

const form = document.querySelector("#add-task");
const taskInput = document.querySelector("#task-text");
const filterButtons = document.querySelectorAll("#filters button");
const taskList = document.querySelector("#task-list");
const tasksLeft = document.querySelector("#tasks-left");
const emptyList = document.querySelector("#empty-list");
const memoryMessage = document.querySelector("#memory-message");

let tasks = loadTasks();
let currentFilter = "all";

// Memory
function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(savedTasks) && savedTasks.every(isTask)) {
      return savedTasks.map((task) => ({ ...task, urgent: task.urgent === true }));
    }
  } catch {
    // Start with an empty list if the saved data cannot be read.
  }
  return [];
}

function isTask(task) {
  return task !== null && typeof task === "object" &&
    typeof task.text === "string" && task.text.trim() !== "" &&
    typeof task.done === "boolean" &&
    (task.urgent === undefined || typeof task.urgent === "boolean");
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    memoryMessage.hidden = true;
  } catch {
    memoryMessage.hidden = false;
  }
}

// Display
function renderTasks(focusTask, focusControl = "input") {
  const activeCount = tasks.filter((task) => !task.done).length;
  const taskWord = activeCount === 1 ? "task" : "tasks";
  tasksLeft.textContent = `${activeCount} ${taskWord} left`;
  taskList.replaceChildren();

  const activeFilterButton = document.querySelector(`[data-filter="${currentFilter}"]`);
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", button === activeFilterButton);
  }

  let nextFocus = activeFilterButton;
  const orderedTasks = [...tasks].sort((first, second) => Number(second.urgent) - Number(first.urgent));
  for (const task of orderedTasks) {
    if (currentFilter === "all" || task.done === (currentFilter === "done")) {
      const row = createTaskRow(task);
      taskList.append(row);
      if (task === focusTask) {
        nextFocus = row.querySelector(focusControl);
      }
    }
  }

  emptyList.textContent = emptyMessages[currentFilter];
  emptyList.hidden = taskList.childElementCount > 0;
  if (focusTask) {
    nextFocus.focus();
  }
}

function createTaskRow(task) {
  const row = document.createElement("li");
  row.className = "task-row";
  row.classList.toggle("is-urgent", task.urgent);

  const label = document.createElement("label");
  label.className = "task-label";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.done;
  checkbox.addEventListener("change", () => tickTask(task, checkbox.checked));

  const text = document.createElement("span");
  text.textContent = task.text;
  label.append(checkbox, text);

  const urgentButton = document.createElement("button");
  urgentButton.type = "button";
  urgentButton.className = "urgent-button";
  urgentButton.textContent = "Urgent";
  urgentButton.setAttribute("aria-label", `Urgent: ${task.text}`);
  urgentButton.setAttribute("aria-pressed", task.urgent);
  urgentButton.addEventListener("click", () => toggleUrgent(task));

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", `Delete ${task.text}`);
  deleteButton.addEventListener("click", () => deleteTask(task));

  const controls = document.createElement("div");
  controls.className = "task-controls";
  controls.append(urgentButton, deleteButton);
  row.append(label, controls);
  return row;
}

// Actions
function addTask(event) {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }

  tasks.push({ text, done: false, urgent: false });
  taskInput.value = "";
  if (currentFilter === "done") {
    currentFilter = "all";
  }
  saveTasks();
  renderTasks();
  taskInput.focus();
}

function tickTask(task, done) {
  task.done = done;
  saveTasks();
  renderTasks(task);
}

function toggleUrgent(task) {
  task.urgent = !task.urgent;
  saveTasks();
  renderTasks(task, ".urgent-button");
}

function deleteTask(task) {
  tasks = tasks.filter((item) => item !== task);
  saveTasks();
  renderTasks(task);
}

form.addEventListener("submit", addTask);
for (const button of filterButtons) {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    renderTasks();
  });
}
renderTasks();
