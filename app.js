const STORAGE_KEY = "task-manager.tasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const priority = document.getElementById("priority");
const list = document.getElementById("task-list");
const counter = document.getElementById("counter");
const empty = document.getElementById("empty");
const filterButtons = document.querySelectorAll("[data-filter]");

let tasks = load();
let filter = "all";

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function render() {
  list.replaceChildren();
  const visible = tasks.filter((t) =>
    filter === "all" ? true : filter === "active" ? !t.completed : t.completed
  );

  for (const task of visible) {
    const li = document.createElement("li");
    li.className = "task" + (task.completed ? " completed" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark complete");
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      save();
      render();
    });

    const title = document.createElement("span");
    title.className = "title";
    title.textContent = task.title; // textContent prevents XSS

    const badge = document.createElement("span");
    badge.className = `badge ${task.priority}`;
    badge.textContent = task.priority;

    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "✕";
    del.setAttribute("aria-label", "Delete task");
    del.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      save();
      render();
    });

    li.append(checkbox, title, badge, del);
    list.append(li);
  }

  const remaining = tasks.filter((t) => !t.completed).length;
  counter.textContent = `${remaining} item${remaining === 1 ? "" : "s"} left`;
  empty.hidden = visible.length > 0;
  if (tasks.length === 0) empty.textContent = "No tasks yet.";
  else if (filter === "active") empty.textContent = "No active tasks — nice work!";
  else empty.textContent = "No completed tasks.";
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  tasks.push({
    id: crypto.randomUUID(),
    title,
    priority: priority.value,
    completed: false,
  });
  save();
  input.value = "";
  render();
});

filterButtons.forEach((btn) =>
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle("active", b === btn));
    render();
  })
);

document.getElementById("clear-completed").addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.completed);
  save();
  render();
});

render();
