
// ===================================
// STUDYMATE - SMART STUDY PLANNER
// ===================================

// ELEMENTS

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const subjectInput = document.getElementById("subjectInput");
const priorityInput = document.getElementById("priorityInput");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    if (!Array.isArray(tasks)) tasks = [];
} catch {
    tasks = [];
}

// Support tasks created in earlier versions
tasks = tasks.map((task, index) => ({
    ...task,
    id: task.id || Date.now() + index,
    subject: task.subject || "Other",
    priority: task.priority || "Medium",
    completed: Boolean(task.completed)
}));

let currentFilter = "all";
let editingId = null;
let calendarDate = new Date();
let selectedDate = null;


// ===================================
// DATE
// ===================================

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });


// ===================================
// SAVE DATA
// ===================================

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// ===================================
// ADD AND EDIT TASKS
// ===================================

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = taskInput.value.trim();
    const subject = subjectInput.value;
    const priority = priorityInput.value;
    const date = taskDate.value;

    if (!name) {
        alert("Please enter a task!");
        return;
    }

    if (!subject) {
        alert("Please select a subject!");
        return;
    }

    if (editingId !== null) {

        const task = tasks.find(t => t.id === editingId);

        if (task) {
            task.name = name;
            task.subject = subject;
            task.priority = priority;
            task.date = date;
        }

        editingId = null;
        document.getElementById("submitBtn").textContent = "+ Add Task";
        document.getElementById("cancelEdit").classList.add("hidden");

    } else {

        tasks.push({
            id: Date.now(),
            name,
            subject,
            priority,
            date,
            completed: false
        });
    }

    saveTasks();

    taskForm.reset();
    priorityInput.value = "Medium";

    currentFilter = "all";
    searchInput.value = "";

    updateApp();
});


function editTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    editingId = id;

    taskInput.value = task.name;
    subjectInput.value = task.subject;
    priorityInput.value = task.priority;
    taskDate.value = task.date || "";

    document.getElementById("submitBtn").textContent = "Save Changes";

    document.getElementById("cancelEdit").classList.remove("hidden");

    document.getElementById("tasks").scrollIntoView({
        behavior: "smooth"
    });

    taskInput.focus();
}


// CANCEL EDIT

document.getElementById("cancelEdit").addEventListener("click", () => {

    editingId = null;

    taskForm.reset();

    document.getElementById("submitBtn").textContent = "+ Add Task";

    document.getElementById("cancelEdit").classList.add("hidden");

});


// ===================================
// COMPLETE AND DELETE TASKS
// ===================================

function toggleTask(id) {

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    task.completed = !task.completed;

    saveTasks();
    updateApp();
}


function deleteTask(id) {

    const confirmed = confirm("Are you sure you want to delete this task?");

    if (!confirmed) return;

    tasks = tasks.filter(t => t.id !== id);

    if (editingId === id) {
        editingId = null;
        taskForm.reset();
        document.getElementById("submitBtn").textContent = "+ Add Task";
        document.getElementById("cancelEdit").classList.add("hidden");
    }

    saveTasks();
    updateApp();
}


// ===================================
// FILTER TASKS
// ===================================

function filterTasks(filter) {

    currentFilter = filter;

    document.querySelectorAll(".filter-btn").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === filter
        );

    });

    renderTasks();
}


// FILTER BUTTON EVENTS

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", () => {
        filterTasks(button.dataset.filter);
    });

});


// ===================================
// SEARCH TASKS
// ===================================

searchInput.addEventListener("input", renderTasks);


// ===================================
// DISPLAY TASKS
// ===================================

function renderTasks() {

    taskList.innerHTML = "";

    const search = searchInput.value.toLowerCase().trim();

    const filteredTasks = tasks.filter(task => {

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        const matchesSearch =
            task.name.toLowerCase().includes(search) ||
            task.subject.toLowerCase().includes(search) ||
            task.priority.toLowerCase().includes(search);

        return matchesFilter && matchesSearch;
    });

    if (filteredTasks.length === 0) {

        const message = document.createElement("li");

        message.className = "empty-message";
        message.textContent = "No tasks found. Add a new study task!";

        taskList.appendChild(message);

        return;
    }

    filteredTasks.forEach(task => {

        const li = document.createElement("li");
        li.className = "task-item";

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("strong");
        title.textContent = task.name;

        if (task.completed) {
            title.classList.add("completed-text");
        }

        const details = document.createElement("small");

        details.textContent =
            `${task.subject} • ${task.date || "No deadline"}`;

        info.append(title, details);

        const priority = document.createElement("span");

        priority.className = `priority ${task.priority}`;
        priority.textContent = task.priority;

        const completeBtn = document.createElement("button");

        completeBtn.textContent = task.completed ? "Undo" : "Complete";

        completeBtn.addEventListener("click", () => {
            toggleTask(task.id);
        });

        const editBtn = document.createElement("button");

        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteBtn = document.createElement("button");

        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            deleteTask(task.id);
        });

        li.append(
            info,
            priority,
            completeBtn,
            editBtn,
            deleteBtn
        );

        taskList.appendChild(li);

    });

}


// ===================================
// DASHBOARD STATISTICS
// ===================================

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(t => t.completed).length;

    const pending = total - completed;

    const percentage = total
        ? Math.round((completed / total) * 100)
        : 0;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("progressNumber").textContent =
        percentage + "%";

    document.getElementById("progressBar").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "% completed";
}


// ===================================
// CALENDAR
// ===================================

function renderCalendar() {

    const calendar = document.getElementById("calendar");

    const year = calendarDate.getFullYear();

    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();

    const totalDays = new Date(year, month + 1, 0).getDate();

    document.getElementById("monthYear").textContent =
        calendarDate.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });

    calendar.innerHTML = "";

    const weekdays = [
        "Sun", "Mon", "Tue", "Wed",
        "Thu", "Fri", "Sat"
    ];

    weekdays.forEach(day => {

        const div = document.createElement("div");

        div.className = "weekday";
        div.textContent = day;

        calendar.appendChild(div);

    });

    // EMPTY DAYS

    for (let i = 0; i < firstDay; i++) {

        const empty = document.createElement("div");

        empty.className = "calendar-day empty";

        calendar.appendChild(empty);

    }

    // ACTUAL DATES

    for (let day = 1; day <= totalDays; day++) {

        const div = document.createElement("div");

        div.className = "calendar-day";
        div.textContent = day;

        const dateString = formatDate(
            new Date(year, month, day)
        );

        const hasTask = tasks.some(task =>
            task.date === dateString
        );

        if (hasTask) {
            div.classList.add("has-task");
            div.title = "Tasks scheduled";
        }

        if (dateString === formatDate(new Date())) {
            div.classList.add("today");
        }

        if (dateString === selectedDate) {
            div.classList.add("selected");
        }

        div.addEventListener("click", () => {

            selectedDate = dateString;

            renderCalendar();

            showDateTasks(dateString);

        });

        calendar.appendChild(div);

    }

}


// CALENDAR NAVIGATION

document.getElementById("prevMonth").addEventListener("click", () => {

    calendarDate.setDate(1);
    calendarDate.setMonth(calendarDate.getMonth() - 1);

    renderCalendar();

});

document.getElementById("nextMonth").addEventListener("click", () => {

    calendarDate.setDate(1);
    calendarDate.setMonth(calendarDate.getMonth() + 1);

    renderCalendar();

});


// ===================================
// SELECTED DATE TASKS
// ===================================

function showDateTasks(date) {

    const list = document.getElementById("dateTasks");

    list.innerHTML = "";

    document.getElementById("selectedDateTitle").textContent =
        "Tasks for " + date;

    const selectedTasks = tasks.filter(task =>
        task.date === date
    );

    if (selectedTasks.length === 0) {

        const li = document.createElement("li");

        li.className = "empty-message";
        li.textContent = "No tasks scheduled for this date.";

        list.appendChild(li);

        return;
    }

    selectedTasks.forEach(task => {

        const li = document.createElement("li");

        li.textContent =
            `${task.name} • ${task.subject} • ${task.completed ? "Completed" : "Pending"}`;

        list.appendChild(li);

    });

}


// ===================================
// UPCOMING DEADLINES
// ===================================

function renderUpcomingTasks() {

    const list = document.getElementById("upcomingTasks");

    list.innerHTML = "";

    const today = formatDate(new Date());

    const upcoming = tasks
        .filter(task =>
            task.date &&
            !task.completed &&
            task.date >= today
        )
        .sort((a, b) => a.date.localeCompare(b.date));

    if (upcoming.length === 0) {

        const li = document.createElement("li");

        li.textContent = "No upcoming deadlines!";

        list.appendChild(li);

        return;
    }

    upcoming.forEach(task => {

        const li = document.createElement("li");

        li.textContent =
            `${task.name} • ${task.subject} • ${task.date} • ${task.priority} Priority`;

        list.appendChild(li);

    });

}


// ===================================
// SUBJECT STATISTICS
// ===================================

function renderSubjectStats() {

    const container = document.getElementById("subjectStats");

    container.innerHTML = "";

    const subjects = {};

    tasks.forEach(task => {

        const subject = task.subject || "Other";

        if (!subjects[subject]) {

            subjects[subject] = {
                total: 0,
                completed: 0
            };

        }

        subjects[subject].total++;

        if (task.completed) {
            subjects[subject].completed++;
        }

    });

    const entries = Object.entries(subjects);

    if (entries.length === 0) {

        container.textContent =
            "Add study tasks to see subject statistics.";

        return;
    }

    entries.forEach(([name, data]) => {

        const percentage = Math.round(
            (data.completed / data.total) * 100
        );

        const wrapper = document.createElement("div");

        wrapper.className = "subject-stat";

        const label = document.createElement("p");

        label.textContent =
            `${name}: ${data.completed}/${data.total} completed (${percentage}%)`;

        const track = document.createElement("div");

        track.className = "subject-track";

        const fill = document.createElement("div");

        fill.className = "subject-fill";
        fill.style.width = percentage + "%";

        track.appendChild(fill);

        wrapper.append(label, track);

        container.appendChild(wrapper);

    });

}


// ===================================
// DARK MODE
// ===================================

const themeBtn = document.getElementById("themeBtn");

function setTheme(dark) {

    document.body.classList.toggle("dark", dark);

    themeBtn.textContent = dark ? "☀️" : "🌙";

    localStorage.setItem("darkMode", dark ? "true" : "false");

}

setTheme(localStorage.getItem("darkMode") === "true");

themeBtn.addEventListener("click", () => {

    const dark = !document.body.classList.contains("dark");

    setTheme(dark);

});


// ===================================
// UPDATE EVERYTHING
// ===================================

function updateApp() {

    renderTasks();

    updateDashboard();

    renderCalendar();

    renderUpcomingTasks();

    renderSubjectStats();

    if (selectedDate) {
        showDateTasks(selectedDate);
    }

}


// ===================================
// INITIALIZE APPLICATION
// ===================================

saveTasks();

updateApp();
