const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const dateInput = document.querySelector("#task-date");
const dateHeading = document.querySelector("#selected-date-heading");
const carryButton = document.querySelector("#carry-tasks");
const carryStatus = document.querySelector("#carry-status");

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

function dateFromKey(dateKey) {
  return new Date(`${dateKey}T12:00:00`);
}

function selectedDateHeading(dateKey) {
  return dateFromKey(dateKey).toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function nextDateKey(dateKey) {
  const date = dateFromKey(dateKey);
  date.setDate(date.getDate() + 1);
  return localDateString(date);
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

  if (carryButton) {
    carryButton.disabled = !dayTodos.some(todo => !todo.completed);
  }

  list.innerHTML = "";

  dayTodos.forEach((todo, index) => {
    const item = document.createElement("li");
    item.className = todo.completed ? "completed" : "";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(todo.completed);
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

    const editButton = document.createElement("button");
    editButton.className = "edit";
    editButton.textContent = "Edit";
    editButton.type = "button";
    editButton.setAttribute("aria-label", `Edit ${todo.text}`);
    editButton.addEventListener("click", () => {
      const editor = document.createElement("input");
      editor.type = "text";
      editor.value = todo.text;
      editor.className = "todo-edit-input";
      editor.setAttribute("aria-label", "Edit task");

      const saveButton = document.createElement("button");
      saveButton.className = "save-edit";
      saveButton.textContent = "Save";
      saveButton.type = "button";

      function saveEdit() {
        const updatedText = editor.value.trim();
        if (!updatedText) {
          editor.focus();
          return;
        }
        dayTodos[index].text = updatedText;
        saveAndRender();
      }

      saveButton.addEventListener("click", saveEdit);
      editor.addEventListener("keydown", event => {
        if (event.key === "Enter") saveEdit();
        if (event.key === "Escape") saveAndRender();
      });
      editor.addEventListener("blur", event => {
        if (event.relatedTarget !== saveButton) saveEdit();
      });

      text.replaceWith(editor);
      editButton.replaceWith(saveButton);
      editor.focus();
      editor.select();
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

    item.append(checkbox, text, editButton, deleteButton);
    list.append(item);
  });
}

if (dateInput) {
  dateInput.value = dateInput.value || localDateString();
  dateInput.addEventListener("change", () => {
    carryStatus.textContent = "";
    saveAndRender();
  });
}

if (carryButton) {
  carryButton.addEventListener("click", () => {
    const sourceKey = dateInput.value;
    const destinationKey = nextDateKey(sourceKey);
    const sourceTodos = todosByDate[sourceKey] || [];
    const incompleteTodos = sourceTodos.filter(todo => !todo.completed);

    if (incompleteTodos.length === 0) {
      carryStatus.textContent = "There are no incomplete tasks to carry forward.";
      return;
    }

    const destinationTodos = todosByDate[destinationKey] || [];
    let copied = 0;

    incompleteTodos.forEach(todo => {
      const alreadyExists = destinationTodos.some(existing =>
        existing.text.trim().toLowerCase() === todo.text.trim().toLowerCase()
      );

      if (!alreadyExists) {
        destinationTodos.push({ text: todo.text, completed: false });
        copied += 1;
      }
    });

    if (copied > 0) {
      todosByDate[destinationKey] = destinationTodos;
      persistTodos();
      carryStatus.textContent = `${copied} incomplete ${copied === 1 ? "task" : "tasks"} copied to ${selectedDateHeading(destinationKey)}.`;
    } else {
      carryStatus.textContent = "Those incomplete tasks are already scheduled for tomorrow.";
    }

    saveAndRender();
  });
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
  carryStatus.textContent = "";
  saveAndRender();
});

saveAndRender();
