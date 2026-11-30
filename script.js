/* SELECT HTML ELEMENTS */
//TASK FORM
console.log("Smart To-Do Javascript connected!");
/* DARK MODE / LIGHT MODE */
const themeToggle=document.getElementById("themeToggle");
//Apply selected theme
function setTheme(theme) {
    document.documentElement.dataset.theme=theme;
    themeToggle.textContent=theme==="dark" ? "☀️" : "🌙";
    //Save selected theme
    localStorage.setItem("smartTodoTheme", theme);
}
//Get previously saved theme
const savedTheme=localStorage.getItem("smartTodoTheme") || "dark";
//Apply saved theme when dashboard opens
setTheme(savedTheme);
//Toggle between themes
themeToggle.addEventListener("click", function() {
    const currentTheme=document.documentElement.dataset.theme;
    const newTheme=currentTheme==="dark" ? "light" : "dark";
    setTheme(newTheme);
});
const taskForm=document.getElementById("taskForm");
const taskTitle=document.getElementById("taskTitle");
const taskPriority=document.getElementById("taskPriority");
const taskDueDate=document.getElementById("taskDueDate");
const taskDueTime = document.getElementById("taskDueTime");
const taskDescription = document.getElementById("taskDescription");
// REMINDER ELEMENTS
const taskReminderEnabled = document.getElementById("taskReminderEnabled");
const browserReminderEnabled = document.getElementById("browserReminderEnabled");
const reminderType = document.getElementById("reminderType");
const customReminderContainer = document.getElementById("customReminderContainer");
const customReminderDate = document.getElementById("customReminderDate");
const customReminderTime = document.getElementById("customReminderTime");
const reminderChannel = document.getElementById("reminderChannel");
// SHOW / HIDE REMINDER SETTINGS

function updateReminderSettings() {

    const enabled = taskReminderEnabled.checked;

    reminderType.disabled = !enabled;
    reminderChannel.disabled = !enabled || browserReminderEnabled.checked;
    browserReminderEnabled.disabled = !enabled;

    if (!enabled) {
        customReminderContainer.hidden = true;
        return;
    }

    customReminderContainer.hidden = reminderType.value !== "custom";
}

// Enable or disable reminder
taskReminderEnabled.addEventListener("change", updateReminderSettings);

// Change reminder timing
reminderType.addEventListener("change", updateReminderSettings);
// BROWSER NOTIFICATION PERMISSION

browserReminderEnabled.addEventListener("change", async function () {

    if (!this.checked) {
        return;
    }

    // Check browser notification support
    if (!("Notification" in window)) {
        alert("Your browser does not support notifications.");
        this.checked = false;
        return;
    }

    // Request notification permission
    if (Notification.permission === "default") {

        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
            alert("Notification permission was not granted.");
            this.checked = false;
        }

    } else if (Notification.permission === "denied") {

        alert("Notifications are blocked. Please allow them in your browser settings.");
        this.checked = false;

    }

});
// Update delivery options when browser toggle changes
browserReminderEnabled.addEventListener("change", updateReminderSettings);

// Set initial reminder visibility
updateReminderSettings();
//TASK LIST
const taskList=document.getElementById("taskList");
const searchInput=document.getElementById("searchInput");
const filterButtons=document.querySelectorAll(".filter-btn");
let currentFilter="all";
//Statistics
const totalTasks=document.getElementById("totalTasks");
const pendingTasks=document.getElementById("pendingTasks");
const completedTasks=document.getElementById("completedTasks");
const highPriorityTasks=document.getElementById("highPriorityTasks");
/* TASK ARRAY */
//store all tasks
let tasks=JSON.parse(localStorage.getItem("smartTodoTasks")) || [];
/* SAVE TASKS TO LOCAL STORAGE */
function saveTasks() {
    localStorage.setItem("smartTodoTasks",JSON.stringify(tasks));
}
/* ============================= */
/* REMINDER TIME CALCULATION */
/* ============================= */

function getTaskReminderTime(task) {

    if (!task.reminderEnabled || !task.browserNotification) {
        return null;
    }

    // Custom reminder
    if (task.reminderType === "custom") {
        return task.reminderAt
            ? new Date(task.reminderAt)
            : null;
    }

    // Preset reminder
    const dueDateTime = new Date(
        `${task.dueDate}T${task.dueTime || "23:59"}`
    );

    const minutesBefore = Number(task.reminderType);

    return new Date(
        dueDateTime.getTime() - minutesBefore * 60 * 1000
    );
}
/* ============================= */
/* CHECK TASK REMINDERS */
/* ============================= */

function checkTaskReminders() {

    // Check browser notification permission
    if (!("Notification" in window) ||
        Notification.permission !== "granted") {
        return;
    }

    const now = new Date();

    tasks.forEach(function(task) {

        // Skip completed or disabled reminders
        if (
            task.completed ||
            !task.reminderEnabled ||
            !task.browserNotification ||
            task.reminderSent
        ) {
            return;
        }

        const reminderTime = getTaskReminderTime(task);

        if (!reminderTime || isNaN(reminderTime.getTime())) {
            return;
        }

        const taskDeadline = new Date(
            `${task.dueDate}T${task.dueTime || "23:59"}`
        );

        // Check whether reminder time has arrived
        if (now >= reminderTime && now < taskDeadline) {

            new Notification("Smart To-Do Reminder 🔔", {
                body: `Your task "${task.title}" is approaching its deadline!`
            });

            // Prevent duplicate notifications
            task.reminderSent = true;

            saveTasks();
        }

    });
}
/* ============================= */
/* START REMINDER SCHEDULER */
/* ============================= */

// Check reminders immediately when dashboard opens
checkTaskReminders();

// Check again every 15 seconds
setInterval(checkTaskReminders, 15000);
/* ADD TASK FUNCTIONALITY */
taskForm.addEventListener("submit", function(event){
    //prevents page refresh
    event.preventDefault();
    //get input values
    const title = taskTitle.value.trim();
const priority = taskPriority.value;
const dueDate = taskDueDate.value;
const dueTime = taskDueTime.value;
const description = taskDescription.value.trim();

// Get reminder details
const reminderEnabled = taskReminderEnabled.checked;
const selectedReminderType = reminderType.value;

let customReminderAt = null;

// Validate custom reminder
if (reminderEnabled && selectedReminderType === "custom") {

    if (!customReminderDate.value || !customReminderTime.value) {
        alert("Please select custom reminder date and time.");
        return;
    }

    customReminderAt = `${customReminderDate.value}T${customReminderTime.value}`;

    const reminderDate = new Date(customReminderAt);
    const taskDate = new Date(`${dueDate}T${dueTime}`);

    if (reminderDate >= taskDate) {
        alert("Reminder must be before the task deadline.");
        return;
    }
}
    //Create new task object
    const newTask = {
    id: Date.now(),
    title: title,
    description: description,
    priority: priority,
    dueDate: dueDate,
    dueTime: dueTime,

    // Reminder information
reminderEnabled: reminderEnabled,
reminderType: selectedReminderType,
reminderAt: customReminderAt,

browserNotification: reminderEnabled
    ? browserReminderEnabled.checked
    : false,

reminderChannel: reminderEnabled && !browserReminderEnabled.checked
    ? reminderChannel.value
    : null,

completed: false
};
    //add task to array
    tasks.push(newTask);
    saveTasks();
    //Display task on dashboard
    renderTasks();
    window.refreshCalendar();
    //Display tasks in console
    console.log(tasks);
    //Clear form
    taskForm.reset();
    updateReminderSettings();


});
/* SEARCH FUNCTIONALITY */
searchInput.addEventListener("input",function() {
    renderTasks();

});
/* FILTER FUNCTIONALITY */
filterButtons.forEach(function(button) {
    button.addEventListener("click",function() {
        //Get selected filter
        currentFilter=button.dataset.filter;
        console.log("Selected Filter:", currentFilter);
        //Remove active class from all buttons
        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });
        //Add active class to selected button
        button.classList.add("active");
        //Refresh task List
        renderTasks();
    });
});
/* DISPLAY TASKS ON DASHBOARD */
function renderTasks() {

    // Clear task list
    taskList.innerHTML = "";

    // Get search text
    const searchText = searchInput.value.toLowerCase().trim();

    // Filter tasks
    const filteredTasks = tasks.filter(function(task) {

        // Search by task title
        const matchesSearch = task.title.toLowerCase().includes(searchText);

        // Check selected filter
        let matchesFilter = true;

        if (currentFilter === "pending") {
            matchesFilter = !task.completed;
        }
        else if (currentFilter === "completed") {
            matchesFilter = task.completed;
        }
        else if (currentFilter === "high") {
            matchesFilter = task.priority === "High";
        }

        return matchesSearch && matchesFilter;

    });

    // Display filtered tasks
    filteredTasks.forEach(function(task) {

        const taskCard = document.createElement("div");
        taskCard.classList.add("task-card");
        // Check whether the task is overdue
        // Check whether the task is overdue
const today = new Date();
today.setHours(0, 0, 0, 0);

const taskDueDateValue = task.dueDate
    ? new Date(task.dueDate + "T00:00:00")
    : null;

const isOverdue = taskDueDateValue !== null &&
                  taskDueDateValue < today &&
                  !task.completed;

// Apply overdue styling
if (isOverdue) {
    taskCard.classList.add("overdue-task");
}

        if (task.completed) {
            taskCard.classList.add("completed");
        }

        const taskInfo = document.createElement("div");
        taskInfo.classList.add("task-info");

        const title = document.createElement("h3");
        title.classList.add("task-title");
        title.textContent = task.title;

        const details = document.createElement("div");
        details.classList.add("task-meta");

        const priority = document.createElement("span");
        priority.classList.add(
            "task-priority",
            "priority-" + task.priority.toLowerCase()
        );
        priority.textContent = task.priority;

        const dueDate = document.createElement("span");

let formattedTime = "No time set";

if (task.dueTime) {
    const [hours, minutes] = task.dueTime.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    formattedTime = date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true
    });
}

dueDate.textContent = "Due: " + task.dueDate +
    " at " + formattedTime;

        

        details.appendChild(priority);
        details.appendChild(dueDate);

        taskInfo.appendChild(title);
        // Display task description
if (task.description) {
    const descriptionElement = document.createElement("p");

    descriptionElement.textContent = task.description;
    descriptionElement.classList.add("task-description");

    taskInfo.appendChild(descriptionElement);
}
        taskInfo.appendChild(details);
        // Display overdue label
if (isOverdue) {
    const overdueLabel = document.createElement("p");

    overdueLabel.textContent = "⚠️ OVERDUE";

    overdueLabel.classList.add("overdue-label");

    taskInfo.appendChild(overdueLabel);
}

        const actions = document.createElement("div");
        actions.classList.add("task-actions");

        // Complete button
        const completeBtn = document.createElement("button");
        completeBtn.classList.add("task-action-btn", "complete-btn");
        completeBtn.textContent = task.completed ? "Undo" : "Complete";

        completeBtn.addEventListener("click", function() {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
            window.refreshCalendar();
        });

        // Edit button
        const editBtn = document.createElement("button");
        editBtn.classList.add("task-action-btn", "edit-btn");
        editBtn.textContent = "Edit";

       editBtn.addEventListener("click", function() {

    // Update task title
    const updatedTitle = prompt(
        "Enter updated task title:",
        task.title
    );

    if (updatedTitle === null || updatedTitle.trim() === "") {
        return;
    }

    // Update task priority
    const updatedPriority = prompt(
        "Enter priority (Low, Medium, High):",
        task.priority
    );

    if (updatedPriority === null) {
        return;
    }

    // Validate priority
    const validPriorities = ["Low", "Medium", "High"];

    if (!validPriorities.includes(updatedPriority.trim().toLowerCase().replace(/^./, char => char.toUpperCase()))) {
        alert("Please enter Low, Medium, or High.");
        return;
    }

    // Update due date
    const updatedDueDate = prompt(
        "Enter due date (YYYY-MM-DD):",
        task.dueDate
    );

    if (updatedDueDate === null) {
        return;
    }

    // Update task details
    task.title = updatedTitle.trim();
    task.priority = updatedPriority.trim().toLowerCase().replace(/^./, char => char.toUpperCase());
    task.dueDate = updatedDueDate.trim();

    // Save updated task
    saveTasks();

    // Refresh dashboard
    renderTasks();
    window.refreshCalendar();

});

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.classList.add("task-action-btn", "delete-btn");
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", function() {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (confirmDelete) {
        tasks = tasks.filter(function(item) {
            return item.id !== task.id;
        });

        saveTasks();
        renderTasks();
        window.refreshCalendar();
    }

});

        actions.appendChild(completeBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        taskCard.appendChild(taskInfo);
        taskCard.appendChild(actions);

        taskList.appendChild(taskCard);

    });

    // Update statistics
    updateStatistics();
}

function updateStatistics() {
    //Calculate total tasks
    totalTasks.textContent=tasks.length;
    //Calculate completed tasks
    const completedCount=tasks.filter(function(task) {
        return task.completed==true;
    }).length;
    //Calculate pending tasks
    const pendingCount=tasks.length-completedCount;
    //Calculate high priority tasks
    const highPriorityCount =tasks.filter(function(task) {
        return task.priority=="High";
    }).length;
    //Display updated statistics
    completedTasks.textContent=completedCount;
    pendingTasks.textContent=pendingCount;
    highPriorityTasks.textContent=highPriorityCount;

}
//Load saved tasks when dashboard opens
renderTasks();

/* SIDEBAR FUNCTIONALITY */

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const closeSidebar = document.getElementById("closeSidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");

// Open sidebar
menuToggle.addEventListener("click", function() {
    sidebar.classList.add("open");
    sidebarOverlay.classList.add("show");
    document.body.classList.add("sidebar-open");
});

// Close sidebar function
function hideSidebar() {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("show");
    document.body.classList.remove("sidebar-open");
}

// Close using X button
closeSidebar.addEventListener("click", hideSidebar);

// Close by clicking outside sidebar
sidebarOverlay.addEventListener("click", hideSidebar);

// Close after selecting a navigation item
document.querySelectorAll(".nav-item").forEach(function(item) {
    item.addEventListener("click", function() {
        hideSidebar();
    });
});

/* PROFILE DROPDOWN */

// Select profile elements
const profileToggle = document.getElementById("profileToggle");
const profileDropdown = document.getElementById("profileDropdown");

const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

const profileImage = document.getElementById("profileImage");
const defaultProfileAvatar = document.getElementById("defaultProfileAvatar");

const changePhotoBtn = document.getElementById("changePhotoBtn");
const removePhotoBtn = document.getElementById("removePhotoBtn");
const profileImageInput = document.getElementById("profileImageInput");
const profileButtonImage = document.getElementById("profileButtonImage");

// Open and close profile dropdown
profileToggle.addEventListener("click", function (event) {
    event.stopPropagation();
    profileDropdown.classList.toggle("show");
});

// Close dropdown when clicking outside
document.addEventListener("click", function (event) {
    if (
        !profileDropdown.contains(event.target) &&
        !profileToggle.contains(event.target)
    ) {
        profileDropdown.classList.remove("show");
    }
});

// Display logged-in user's information
const savedUser = JSON.parse(
    localStorage.getItem("smartTodoUser")
);

if (savedUser) {
    profileName.textContent = savedUser.name || "Your Name";
    profileEmail.textContent = savedUser.email || "your@email.com";
}

// Open device gallery
changePhotoBtn.addEventListener("click", function () {
    profileImageInput.click();
});

// Upload and save profile picture
profileImageInput.addEventListener("change", function () {
    const file = this.files[0];

    if (!file) return;

    // Allow images up to 1 MB
    if (file.size > 1024 * 1024) {
        alert("Please select an image smaller than 1 MB.");
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {
        const imageData = event.target.result;

        localStorage.setItem("smartTodoProfileImage", imageData);

        showProfileImage(imageData);
    };

    reader.readAsDataURL(file);
});

// Display profile picture
function showProfileImage(imageData) {
    // Show the same image in the header and dropdown
    profileImage.src = imageData;
    profileButtonImage.src = imageData;

    profileImage.hidden = false;
    profileButtonImage.hidden = false;

    // Hide both default avatars
    defaultProfileAvatar.hidden = true;
    document.getElementById("profileAvatar").hidden = true;
}

// Load previously saved profile picture
const savedProfileImage = localStorage.getItem("smartTodoProfileImage");

if (savedProfileImage) {
    showProfileImage(savedProfileImage);
}

// Remove profile picture
removePhotoBtn.addEventListener("click", function () {
    localStorage.removeItem("smartTodoProfileImage");

    // Clear uploaded images
    profileImage.src = "";
    profileButtonImage.src = "";

    profileImage.hidden = true;
    profileButtonImage.hidden = true;

    // Show default avatars again
    defaultProfileAvatar.hidden = false;
    document.getElementById("profileAvatar").hidden = false;

    profileImageInput.value = "";
});

/* PROFILE IMAGE VIEW MODE */

const imageViewModal = document.getElementById("imageViewModal");
const expandedProfileImage = document.getElementById("expandedProfileImage");
const closeImageView = document.getElementById("closeImageView");

// Open full image only when clicking the dropdown picture
profileImage.addEventListener("click", function (event) {
    event.stopPropagation();

    if (profileImage.hidden || !profileImage.src) return;

    expandedProfileImage.src = profileImage.src;
    imageViewModal.classList.add("show");
});

// Close using X
closeImageView.addEventListener("click", function () {
    imageViewModal.classList.remove("show");
});

// Close by clicking outside the image
imageViewModal.addEventListener("click", function (event) {
    if (event.target === imageViewModal) {
        imageViewModal.classList.remove("show");
    }
});

// Close sidebar and image modal using Escape key
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        hideSidebar();
        imageViewModal.classList.remove("show");
        profileDropdown.classList.remove("show");
    }
});

// ===============================
// CALENDAR FUNCTIONALITY
// ===============================

(function () {
    const calendarDays = document.getElementById("calendarDays");
    const currentMonth = document.getElementById("currentMonth");
    const prevMonth = document.getElementById("prevMonth");
    const nextMonth = document.getElementById("nextMonth");
    const selectedDateInfo = document.getElementById("selectedDateInfo");

    if (!calendarDays || !currentMonth || !prevMonth || !nextMonth || !selectedDateInfo) {
        return;
    }

    const today = new Date();

    let displayedYear = today.getFullYear();
    let displayedMonth = today.getMonth();
    let selectedDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
    );

    function renderCalendar() {
        calendarDays.innerHTML = "";

        const firstDay = new Date(displayedYear, displayedMonth, 1).getDay();
        const totalDays = new Date(displayedYear, displayedMonth + 1, 0).getDate();

        currentMonth.textContent = new Date(
            displayedYear,
            displayedMonth
        ).toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

        // Empty spaces before the first day
        for (let i = 0; i < firstDay; i++) {
            const emptyDay = document.createElement("div");
            calendarDays.appendChild(emptyDay);
        }

        // Display all dates
        for (let day = 1; day <= totalDays; day++) {
            const dateButton = document.createElement("button");
            dateButton.type = "button";
            dateButton.className = "calendar-day";
            dateButton.textContent = day;
            // Check whether tasks are scheduled for this date
const calendarDate = [
    displayedYear,
    String(displayedMonth + 1).padStart(2, "0"),
    String(day).padStart(2, "0")
].join("-");

const hasTasks = tasks.some(function(task) {
    return task.dueDate === calendarDate;
});

if (hasTasks) {
    dateButton.classList.add("has-tasks");
}

            const isToday =
                day === today.getDate() &&
                displayedMonth === today.getMonth() &&
                displayedYear === today.getFullYear();

            const isSelected =
                day === selectedDate.getDate() &&
                displayedMonth === selectedDate.getMonth() &&
                displayedYear === selectedDate.getFullYear();

            if (isToday) {
                dateButton.classList.add("today");
            }

            if (isSelected) {
                dateButton.classList.add("selected");
            }

            dateButton.addEventListener("click", function () {
                selectedDate = new Date(
                    displayedYear,
                    displayedMonth,
                    day
                );

                renderCalendar();
                showSelectedDate();
            });

            calendarDays.appendChild(dateButton);
        }
    }

function showSelectedDate() {
    const dateKey = [
        selectedDate.getFullYear(),
        String(selectedDate.getMonth() + 1).padStart(2, "0"),
        String(selectedDate.getDate()).padStart(2, "0")
    ].join("-");

    const dateTasks = tasks.filter(function(task) {
        return task.dueDate === dateKey;
    });

    const formattedDate = selectedDate.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    selectedDateInfo.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = formattedDate;
    selectedDateInfo.appendChild(heading);

    if (dateTasks.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No tasks scheduled.";
        selectedDateInfo.appendChild(message);
        return;
    }

    dateTasks.forEach(function(task) {
        const taskItem = document.createElement("div");
        taskItem.classList.add("calendar-task-item");

        const taskTitle = document.createElement("span");
        taskTitle.classList.add("calendar-task-title");

        taskTitle.textContent =
            (task.completed ? "✅ " : "📌 ") + task.title;

        const priority = document.createElement("span");
        priority.classList.add("calendar-task-priority");
        priority.textContent = task.priority;

        taskItem.appendChild(taskTitle);
        taskItem.appendChild(priority);

        selectedDateInfo.appendChild(taskItem);
    });
}
    // Previous month
    prevMonth.addEventListener("click", function() {
        displayedMonth--;

        if (displayedMonth < 0) {
            displayedMonth = 11;
            displayedYear--;
        }

        renderCalendar();
        showSelectedDate();
    });

    // Next month
    nextMonth.addEventListener("click", function() {
        displayedMonth++;

        if (displayedMonth > 11) {
            displayedMonth = 0;
            displayedYear++;
        }

        renderCalendar();
        showSelectedDate();
    });
// Display calendar when dashboard opens
renderCalendar();
showSelectedDate();

// Make calendar refresh available to other functions
window.refreshCalendar = function() {
    renderCalendar();
    showSelectedDate();
};

})();
