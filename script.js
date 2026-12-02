const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const dateInput = document.querySelector("#task-date");
const dateHeading = document.querySelector("#selected-date-heading");

const legacyStorageKey = "daily-todos";
const datedStorageKey = "daily-todos-by-date";
let todos = JSON.parse(localStorage.getItem(legacyStorageKey)) || [];
let todosByDate = JSON.parse(localStorage.getItem(datedStorageKey)) || {};

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function selectedDateHeading(dateKey) {
  const date = new Date(`${dateKey}T12:00:00`);
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function currentTodos() {
  return dateInput ? (todosByDate[dateInput.value] || []) : todos;
}

function persistTodos() {
  if (dateInput) {
    localStorage.setItem(datedStorageKey, JSON.stringify(todosByDate));
  } else {
    localStorage.setItem(legacyStorageKey, JSON.stringify(todos));
  }
}

function saveAndRender() {
  const dateKey = dateInput?.value;
  const dayTodos = currentTodos();
  persistTodos();

  if (dateHeading && dateKey) {
    dateHeading.textContent = selectedDateHeading(dateKey);
  }

  list.innerHTML = "";

  dayTodos.forEach((todo, index) => {
    const item = document.createElement("li");
    item.className = todo.completed ? "completed" : "";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.setAttribute("aria-label", `Mark ${todo.text} ${todo.completed ? "incomplete" : "complete"}`);
    checkbox.addEventListener("change", () => {
      dayTodos[index].completed = checkbox.checked;
      saveAndRender();
    });

    const text = document.createElement("span");
    text.textContent = todo.text;
    text.className = "todo-text";
    text.setAttribute("role", "checkbox");
    text.setAttribute("aria-checked", String(Boolean(todo.completed)));
    text.tabIndex = 0;

    function toggleCompleted() {
      dayTodos[index].completed = !dayTodos[index].completed;
      saveAndRender();
    }

    text.addEventListener("click", toggleCompleted);
    text.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleCompleted();
      }
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete";
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      dayTodos.splice(index, 1);
      if (dateInput && dayTodos.length === 0) {
        delete todosByDate[dateInput.value];
      }
      saveAndRender();
    });

    item.append(checkbox, text, deleteButton);
    list.append(item);
  });
}

if (dateInput) {
  dateInput.value = dateInput.value || localDateString();
  dateInput.addEventListener("change", saveAndRender);
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  const dayTodos = currentTodos();
  dayTodos.push({ text, completed: false });

  if (dateInput) {
    todosByDate[dateInput.value] = dayTodos;
  }

  input.value = "";
  saveAndRender();
});

saveAndRender();
