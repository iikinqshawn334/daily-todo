const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const dateInput = document.querySelector("#task-date");
const dateHeading = document.querySelector("#selected-date-heading");

let todosByDate = JSON.parse(localStorage.getItem("daily-todos-by-date")) || {};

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

function saveAndRender() {
  const dateKey = dateInput.value;
  localStorage.setItem("daily-todos-by-date", JSON.stringify(todosByDate));
  dateHeading.textContent = selectedDateHeading(dateKey);

  const todos = todosByDate[dateKey] || [];
  list.innerHTML = "";

  todos.forEach((todo, index) => {
    const item = document.createElement("li");
    item.className = todo.completed ? "completed" : "";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () => {
      todos[index].completed = checkbox.checked;
      saveAndRender();
    });

    const text = document.createElement("span");
    text.textContent = todo.text;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete";
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      todos.splice(index, 1);
      if (todos.length === 0) delete todosByDate[dateKey];
      saveAndRender();
    });

    item.append(checkbox, text, deleteButton);
    list.append(item);
  });
}

dateInput.value = localDateString();
dateInput.addEventListener("change", saveAndRender);

form.addEventListener("submit", event => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  const dateKey = dateInput.value;
  if (!todosByDate[dateKey]) todosByDate[dateKey] = [];

  todosByDate[dateKey].push({ text, completed: false });
  input.value = "";
  saveAndRender();
});

saveAndRender();
