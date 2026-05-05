let tasks = [];

// ---------- LOAD ----------
function loadTasks() {

  const stored = localStorage.getItem("taskflow_tasks");

  if (stored) {
    tasks = JSON.parse(stored);
  } else {

    tasks = [];

    saveTasks();
  }

  renderAll();
}

// ---------- SAVE ----------
function saveTasks() {
  localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
}

// ---------- STATS ----------
function getStats() {

  const total = tasks.length;

  const completed = tasks.filter(task => task.completed).length;

  const pending = total - completed;

  const important = tasks.filter(task => task.important && !task.completed).length;

  return { total, completed, pending, important };
}

// ---------- FILTER ----------
let currentFilter = "all";

// ---------- RENDER ----------
function renderAll() {

  const stats = getStats();

  document.getElementById("totalTasks").innerText = stats.total;
  document.getElementById("completedTasks").innerText = stats.completed;
  document.getElementById("pendingTasks").innerText = stats.pending;
  document.getElementById("importantTasks").innerText = stats.important;

  let percent = stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);

  document.getElementById("sidebarPercent").innerText = percent + "%";
  document.getElementById("sidebarFill").style.width = percent + "%";

  const msgBox = document.getElementById("motiveMsg");

  if (percent === 100) msgBox.innerHTML = "🏆 You're a champion! All tasks done! 🎉";
  else if (percent >= 70) msgBox.innerHTML = "🔥 Almost there! Keep crushing it!";
  else if (percent >= 40) msgBox.innerHTML = "💪 Good pace, you're doing great!";
  else msgBox.innerHTML = "✨ Start small, every task counts! You've got this.";

  let filteredTasks = tasks;

  if (currentFilter === "pending") {
    filteredTasks = tasks.filter(t => !t.completed);
  }

  if (currentFilter === "completed") {
    filteredTasks = tasks.filter(t => t.completed);
  }

  taskList(filteredTasks);
  displayUpcomingTasks();
}

// ---------- DATE ----------
function setDate() {
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  };

  document.getElementById("currentDate").innerText =
    new Date().toLocaleDateString(undefined, options);
}

// ---------- ADD TASK ----------
function addNewTask() {

  const input = document.getElementById("taskInput");
  const title = input.value.trim();
  const time = document.getElementById("taskTime").value;

  if (!title) {
    alert("Please enter a task!");
    return;
  }

  tasks.push({
    id: Date.now(),
    title:title,
    time: formatTime(time),
    completed: false,
    important: false,
    date: new Date().toISOString().split("T")[0]
  });

  saveTasks();
  input.value = "";
  renderAll();
}

// ---------- TASK LIST ----------
function taskList(taskArray) {

  const container = document.getElementById("taskListContainer");

  if (taskArray.length === 0) {
    container.innerHTML = `<div style="padding:40px;text-align:center;color:#7e8b9c;">✨ No tasks here. Add a new task! ✨</div>`;
    return;
  }

  container.innerHTML = "";

  taskArray.forEach(task => {

    const div = document.createElement("div");

    
    div.className = task.completed ? "task-item completed-task" : "task-item";

    div.innerHTML = `
      <button class="important-btn ${task.important ? 'active' : ''}" data-id="${task.id}">
        ⭐
      </button>

      <div class="user-task">
        <input type="checkbox"
          ${task.completed ? "checked" : ""}
          data-id="${task.id}"
          class="task-checkbox">

        <span class="task-title">${escapeHtml(task.title)}</span>
        <span class="task-time">${task.time}</span>
      </div>

      <button class="delete-btn" data-id="${task.id}">🗑️</button>
    `;

    container.appendChild(div);
  });
}

// ---- important 

document.addEventListener("click", function (e) {

  // ⭐ IMPORTANT TOGGLE
  if (e.target.classList.contains("important-btn")) {

    const id = parseInt(e.target.dataset.id);

    const task = tasks.find(t => t.id === id);

    if (task) {
      task.important = !task.important;
      saveTasks();
      renderAll();
    }
  }

  //  DELETE
  if (e.target.classList.contains("delete-btn")) {

    const id = parseInt(e.target.dataset.id);

    tasks = tasks.filter(t => t.id !== id);

    saveTasks();
    renderAll();
  }

  //  CHECKBOX
  if (e.target.classList.contains("task-checkbox")) {

    const id = parseInt(e.target.dataset.id);

    const task = tasks.find(t => t.id === id);

    if (task) {
      task.completed = e.target.checked;
      saveTasks();
      renderAll();
    }
  }

});

// ---------- ESCAPE ----------
function escapeHtml(str) {
  return str.replace(/[&<>]/g, m =>
    m === "&" ? "&amp;" :
    m === "<" ? "&lt;" : "&gt;"
  );
}

// ---------- FILTER BUTTONS ----------
document.querySelectorAll(".filter-button").forEach(btn => {
  btn.addEventListener("click", function () {

    document.querySelectorAll(".filter-button").forEach(b =>
      b.classList.remove("active")
    );

    btn.classList.add("active");

    currentFilter = btn.dataset.filter;

    renderAll();
  });
});

// ---------- ADD BUTTON EVENT ----------
document.getElementById("addTaskBtn")
.addEventListener("click", addNewTask);

document.getElementById("taskInput")
.addEventListener("keypress", function(e){
  if(e.key === "Enter"){
    addNewTask();
  }
});



// ---- time ----

function formatTime(time24) {

  let [hour, minute] = time24.split(":");

  let period = "AM";

  hour = parseInt(hour);

  if (hour >= 12) {
    period = "PM";
    if (hour > 12) hour = hour - 12;
  }

  if (hour === 0) hour = 12;

  return hour + ":" + minute + " " + period;
}



// ========================================
// UPCOMING TASKS - Next 2 pending tasks
// ========================================

function getUpcomingTasks() {
    // Get only pending tasks (not completed)
    const pendingTasks = tasks.filter(task => !task.completed);
    
    // Sort by time (earlier first)
    pendingTasks.sort((a, b) => {
        function timeToMinutes(timeStr) {
            let [time, modifier] = timeStr.split(' ');
            let [hours, minutes] = time.split(':');
            hours = parseInt(hours);
            minutes = parseInt(minutes);
            
            if (modifier === 'PM' && hours !== 12) hours += 12;
            if (modifier === 'AM' && hours === 12) hours = 0;
            
            return (hours * 60) + minutes;
        }
        
        return timeToMinutes(a.time) - timeToMinutes(b.time);
    });
    
    // Return first 2 tasks
    return pendingTasks.slice(0, 2);
}

function displayUpcomingTasks() {
    const container = document.getElementById("upcomingList");
    if (!container) return;
    
    const upcoming = getUpcomingTasks();
    
    if (upcoming.length === 0) {
        container.innerHTML = `<div class="no-upcoming">🎉 All done! No pending tasks</div>`;
        return;
    }
    
    let html = '';
    upcoming.forEach(task => {
        html += `
            <div class="upcoming-item">
                <span class="upcoming-time">⏰ ${task.time}</span>
                <span class="upcoming-title">📌 ${escapeHtml(task.title)}</span>
            </div>
        `;
    });
    
    container.innerHTML = html;
}



// ============================================
// SIMPLE CALENDAR (No API - Static)
// ============================================

function renderSimpleCalendar() {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    document.getElementById("calendarMonthYear").innerText = `${monthNames[month]} ${year}`;
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    let html = "";
    for (let i = 0; i < firstDay; i++) html += `<div class="calendar-date"></div>`;
    for (let i = 1; i <= daysInMonth; i++) {
        const isToday = (i === today.getDate());
        html += `<div class="calendar-date ${isToday ? 'today' : ''}">${i}</div>`;
    }
    document.getElementById("calendarDates").innerHTML = html;
}

renderSimpleCalendar();

// ============================================
// FUTURE API CODE (Commented - Not Active)
// ============================================

async function fetchHolidays() {
    const apiUrl = "https://calendarific.com/api/v2/holidays?api_key=YOUR_KEY&country=US&year=2026";
    try {
        const response = await fetch(apiUrl);
        const data = await response.json();
        console.log("Holidays:", data);
    } catch(error) {
        console.log("API Error:", error);
    }
}
 //fetchHolidays();  // Uncomment to enable API call


// ---------- START ----------
setDate();
loadTasks();