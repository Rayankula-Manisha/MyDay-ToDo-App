
// MyDay - Your Personal Task Companion

let tasks = JSON.parse(localStorage.getItem("myDayTasks")) || [];

let currentFilter = "all";

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const searchTask = document.getElementById("searchTask");

// Show today's date
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Show friendly notifications
let toastTimer;

function showToast(message, type = "success") {
    const toast = document.getElementById("toast");

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.className = "toast show " + type;

    toastTimer = setTimeout(function() {
        toast.classList.remove("show");
    }, 3000);
}


// Save tasks in browser
function saveTasks() {
    localStorage.setItem("myDayTasks", JSON.stringify(tasks));
}

// Add a new task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {
        alert("Please enter a task name!");
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        description: taskDescription.value.trim(),
        date: taskDate.value,
        priority: taskPriority.value,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    displayTasks();
    updateStatistics();

    taskForm.reset();
    taskPriority.value = "Medium";

    alert("Your task has been added. One step closer! 💙");
});

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    const searchValue = searchTask.value.toLowerCase().trim();

    let filteredTasks = tasks.filter(function(task) {
        const matchesSearch =
            task.title.toLowerCase().includes(searchValue) ||
            task.description.toLowerCase().includes(searchValue);

        let matchesFilter = true;
        if (currentFilter === "pending") {
    matchesFilter = !task.completed;

} else if (currentFilter === "completed") {
    matchesFilter = task.completed;

} else if (currentFilter === "overdue") {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = task.date
        ? new Date(task.date + "T00:00:00")
        : null;

    matchesFilter =
        !task.completed &&
        dueDate !== null &&
        dueDate < today;
}

        return matchesSearch && matchesFilter;
    });

    // Show empty message
    if (filteredTasks.length === 0) {
        emptyState.classList.remove("hidden");

        if (searchValue) {
            emptyState.querySelector("h3").textContent =
                "No matching tasks found";
            emptyState.querySelector("p").textContent =
                "Try another search. Your tasks are still here!";
        } else if (currentFilter === "completed") {
            emptyState.querySelector("h3").textContent =
                "Nothing completed yet!";
            emptyState.querySelector("p").textContent =
                "Complete a task and celebrate your progress.";
        } else if (currentFilter === "pending") {
            emptyState.querySelector("h3").textContent =
                "You're all caught up!";
            emptyState.querySelector("p").textContent =
                "No pending tasks. Enjoy your free time!";
        } else {
            emptyState.querySelector("h3").textContent =
                "Nothing on your list just yet!";
            emptyState.querySelector("p").textContent =
                "Add your first task and make today a little more productive.";
        }
    } else {
        emptyState.classList.add("hidden");
    }

    filteredTasks.forEach(function(task) {
        const card = document.createElement("div");

        card.className = "task-card" +
            (task.completed ? " completed" : "");

        const taskInfo = document.createElement("div");
        taskInfo.className = "task-info";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task as completed");

        checkbox.addEventListener("change", function() {
            toggleTask(task.id);
        });

        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description;

        details.appendChild(title);

        if (task.description) {
            details.appendChild(description);
        }

        const meta = document.createElement("div");
        meta.className = "task-meta";

        const priority = document.createElement("span");
        priority.className =
            "priority " + task.priority.toLowerCase();
        priority.textContent = task.priority + " Priority";

        meta.appendChild(priority);
        if (task.date) {
    const date = document.createElement("span");
    date.className = "due-date";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(task.date + "T00:00:00");

    if (!task.completed && dueDate < today) {
        date.classList.add("overdue");
        date.textContent = "Overdue!";
    } else if (!task.completed && dueDate.getTime() === today.getTime()) {
        date.classList.add("due-today");
        date.textContent = "Due today";
    } else {
        date.textContent = "Due: " + task.date;
    }

    meta.appendChild(date);
}

       

        details.appendChild(meta);

        taskInfo.appendChild(checkbox);
        taskInfo.appendChild(details);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", function() {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteTask(task.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        card.appendChild(taskInfo);
        card.appendChild(actions);

        taskList.appendChild(card);
    });
}

// Complete or undo a task
function toggleTask(id) {
    tasks = tasks.map(function(task) {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    displayTasks();
    updateStatistics();
}

// Edit a task
function editTask(id) {
    const task = tasks.find(function(item) {
        return item.id === id;
    });

    if (!task) return;

    const newTitle = prompt("Update your task name:", task.title);

    if (newTitle === null) return;

    if (newTitle.trim() === "") {
        alert("Task name cannot be empty.");
        return;
    }

    const newDescription = prompt(
        "Update your task details:",
        task.description
    );

    if (newDescription === null) return;

    tasks = tasks.map(function(item) {
        if (item.id === id) {
            return {
                ...item,
                title: newTitle.trim(),
                description: newDescription.trim()
            };
        }

        return item;
    });

    saveTasks();
    displayTasks();

    alert("Your task has been updated! ✨");
}

// Delete a task
function deleteTask(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();
    displayTasks();
    updateStatistics();
}

// Update dashboard statistics
function updateStatistics() {
    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("progressText").textContent =
        progress + "% completed";

    document.getElementById("progressBar").style.width =
        progress + "%";
}

// Filter tasks
document.querySelectorAll(".nav-item").forEach(function(button) {
    button.addEventListener("click", function() {
        document.querySelectorAll(".nav-item").forEach(function(item) {
            item.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        const headings = {
            all: "Your Tasks",
            pending: "My Pending Tasks",
            overdue: "Overdue Tasks",
            completed: "Completed Tasks"
        };

        document.getElementById("taskListHeading").textContent =
            headings[currentFilter];

        displayTasks();
    });
});

// Search tasks
searchTask.addEventListener("input", function() {
    displayTasks();
});

// Initial display
displayTasks();
updateStatistics();
