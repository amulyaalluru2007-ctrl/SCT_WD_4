let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let editId = null; 

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "light") {
  document.body.classList.add("light");
}

function addTask() {
  if (!taskText.value) return;

  if (editId !== null) {
    // UPDATE EXISTING TASK
    tasks = tasks.map(t =>
      t.id === editId
        ? {
            ...t,
            text: taskText.value,
            date: taskDate.value,
            time: taskTime.value,
            priority: priority.value
          }
        : t
    );
    showPopup("✏ Task updated");
    editId = null;

    document.querySelector(".sidebar button").innerText = "+ Add Task";

  } else {
    // ADD NEW TASK
    tasks.push({
      id: Date.now(),
      text: taskText.value,
      date: taskDate.value,
      time: taskTime.value,
      priority: priority.value,
      done: false
    });
    showPopup("✅ Task added");
  }

  // RESET INPUTS
  taskText.value = "";
  taskDate.value = "";
  taskTime.value = "";
  priority.value = "low";

  save();
}

function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  render();
}

function toggle(id) {
  tasks = tasks.map(t =>
    t.id === id ? { ...t, done: !t.done } : t
  );

  showPopup("✅ Task completed");  // 👈 ADD HERE

  save();
}

function del(id) {
  tasks = tasks.filter(t => t.id !== id);

  showPopup("🗑 Task deleted");  // 👈 ADD HERE

  save();
}

function editTask(id) {
  const t = tasks.find(t => t.id === id);

  taskText.value = t.text;
  taskDate.value = t.date;
  taskTime.value = t.time;
  priority.value = t.priority;

  editId = id;

  document.querySelector(".sidebar button").innerText = "Update Task";
} 

function setFilter(type) {
  currentFilter = type;
  render();
} 

function showPopup(message) {
  const popup = document.getElementById("popup");
  popup.innerText = message;

  popup.classList.add("show");

  setTimeout(() => {
    popup.classList.remove("show");
  }, 2000);
}

function render() {
  const list = document.getElementById("list");
  list.innerHTML = "";
  const search = document
  .getElementById("searchTask")
  .value
  .toLowerCase();
  let doneCount = 0;

  tasks
  .filter(t => t.text.toLowerCase().includes(search))
  .filter(t => {
    if (currentFilter === "done") return t.done;
    if (currentFilter === "pending") return !t.done;
    return true;
  })
  .forEach(t => {
    if (t.done) doneCount++;

    const div = document.createElement("div");
    div.className = `task ${t.priority}`;

   const formattedDate = t.date
  ? new Date(t.date).toLocaleDateString("en-GB")
  : "Not Set";
  
  const formattedTime = t.time || "Not Set";


div.innerHTML = `
  <div class="task-info">
      <h3>${t.text}</h3>

      <p><strong>📅 Date :</strong> ${formattedDate}</p>

      <p><strong>⏰ Time :</strong> ${formattedTime}</p>

      <p><strong>🔥 Priority :</strong>
          <span class="${t.priority}">
              ${t.priority.toUpperCase()}
          </span>
      </p>
  </div>

  <div class="task-actions">
      <button onclick="toggle(${t.id})">✔Completed</button>
      <button onclick="del(${t.id})">🗑Delete</button>
       <button onclick="editTask(${t.id})">✏Edit</button>
  </div>
`;

    list.appendChild(div);
  });

  const totalDone = tasks.filter(t => t.done).length;
updateUI(totalDone);
}

function toggleTheme() {
  document.body.classList.toggle("light");

  const isLight = document.body.classList.contains("light");
  localStorage.setItem("theme", isLight ? "light" : "dark");
} 

function updateUI(doneCount) {
  document.getElementById("total").innerText = tasks.length;
  document.getElementById("done").innerText = doneCount;
  document.getElementById("pending").innerText = tasks.length - doneCount;

  let percent = tasks.length ? (doneCount / tasks.length) * 100 : 0;

  document.getElementById("percent").innerText = Math.round(percent) + "%";
  document.getElementById("summary").innerText =
    `${doneCount} of ${tasks.length} tasks completed`;

  // circular progress (UPDATED)
  const circle = document.getElementById("circleProgress");

  const radius = 90;
  const circumference = 2 * Math.PI * radius;

  circle.style.strokeDasharray = circumference;
  circle.style.strokeDashoffset =
    circumference - (percent / 100) * circumference;
}

render();