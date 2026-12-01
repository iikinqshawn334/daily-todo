const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");

let todos = JSON.parse(localStorage.getItem("daily-todos")) || [];

function saveAndRender() {
  localStorage.setItem("daily-todos", JSON.stringify(todos));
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
      saveAndRender();
    });

    item.append(checkbox, text, deleteButton);
    list.append(item);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) return;

  todos.push({ text, completed: false });
  input.value = "";
  saveAndRender();
});

saveAndRender();
