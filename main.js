document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const list = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const progressText = document.getElementById("progress-text");
  const progressBar = document.querySelector(".progress");
  const filterBtns = document.querySelectorAll(".filters button");

  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  let currentFilter = "all";

  function saveTasks(){ localStorage.setItem("tasks", JSON.stringify(tasks)); }
  function celebrate(){ confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } }); }

  function updateProgress(){
    const completed = tasks.filter(t => t.completed).length;
    const total = tasks.length;
    progressText.innerText = `${completed} / ${total}`;
    progressBar.style.width = total === 0 ? "0%" : (completed / total) * 100 + "%";
    if(total > 0 && completed === total) celebrate();
  }

  function renderTasks(filter = currentFilter){
    list.innerHTML = "";
    const filteredTasks = tasks.filter(task =>
      filter === "all" ? true : filter === "completed" ? task.completed : !task.completed
    );

    emptyState.style.display = filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach((task, index) => {
      const li = document.createElement("li");
      if(task.completed) li.classList.add("completed");
      li.innerHTML = `
        <span class="editable">${task.text} <small>${task.time}</small></span>
        <div>
          <button data-i="${index}" class="done">✔</button>
          <button data-i="${index}" class="edit">✏</button>
          <button data-i="${index}" class="del">🗑</button>
        </div>
      `;
      list.appendChild(li);
    });

    updateProgress();
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    if(input.value.trim() === "") return;
    tasks.push({ text: input.value, completed:false, time:new Date().toLocaleString() });
    input.value = "";
    saveTasks();
    renderTasks();
  });

  list.addEventListener("click", e => {
    const index = e.target.getAttribute("data-i");
    if(index === null) return;

    if(e.target.classList.contains("done")){
      tasks[index].completed = !tasks[index].completed;
    }
    if(e.target.classList.contains("del")){
      tasks.splice(index, 1);
    }
    if(e.target.classList.contains("edit")){
      const newText = prompt("Edit task:", tasks[index].text);
      if(newText) tasks[index].text = newText;
    }

    saveTasks();
    renderTasks();
  });

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderTasks();
    });
  });

  renderTasks();
});
