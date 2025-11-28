let lists = {
    "Default": []
};
let currentList = "Default";

if ("Notification" in window) Notification.requestPermission();

function saveData() {
    localStorage.setItem("todoLists", JSON.stringify(lists));
}

function loadData() {
    let data = localStorage.getItem("todoLists");
    if (data) lists = JSON.parse(data);

    updateListDropdown();
    renderTasks();
}
loadData();

function updateListDropdown() {
    let select = document.getElementById("listSelect");
    select.innerHTML = "";

    for (let name in lists) {
        let option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        select.appendChild(option);
    }
    select.value = currentList;
}

function createNewList() {
    let name = prompt("Enter new list name:");
    if (!name) return;

    if (!lists[name]) {
        lists[name] = [];
        currentList = name;
        updateListDropdown();
        renderTasks();
        saveData();
    }
}

function switchList() {
    currentList = document.getElementById("listSelect").value;
    renderTasks();
}

function addTask() {
    let text = document.getElementById("taskInput").value;
    let date = document.getElementById("taskDate").value;

    if (!text.trim()) {
        alert("Enter a task!");
        return;
    }

    let task = { text, date, completed: false };

    lists[currentList].push(task);
    saveData();
    renderTasks();

    if (date) scheduleNotification(text, date);

    document.getElementById("taskInput").value = "";
    document.getElementById("taskDate").value = "";
}

function renderTasks() {
    let ul = document.getElementById("taskList");
    ul.innerHTML = "";

    lists[currentList].forEach((t, i) => {
        let li = document.createElement("li");
        li.className = "task";
        if (t.completed) li.classList.add("completed");

        li.innerHTML = `
            <div>
                <strong>${t.text}</strong><br>
                <small>${t.date ? new Date(t.date).toLocaleString() : ""}</small>
            </div>

            <div class="buttons">
                <button class="done-btn" onclick="toggleDone(${i})">✔</button>
                <button class="edit-btn" onclick="editTask(${i})">✎</button>
                <button class="del-btn" onclick="deleteTask(${i})">✖</button>
            </div>
        `;
        ul.appendChild(li);
    });
}

function toggleDone(index) {
    lists[currentList][index].completed =
        !lists[currentList][index].completed;

    saveData();
    renderTasks();
}

function deleteTask(index) {
    lists[currentList].splice(index, 1);
    saveData();
    renderTasks();
}

function editTask(index) {
    let newText = prompt("Edit task:", lists[currentList][index].text);
    if (newText && newText.trim()) {
        lists[currentList][index].text = newText;
        saveData();
        renderTasks();
    }
}

function scheduleNotification(text, dateTime) {
    let target = new Date(dateTime).getTime();
    let now = Date.now();
    let diff = target - now;

    if (diff > 0 && Notification.permission === "granted") {
        setTimeout(() => {
            new Notification("Task Reminder", {
                body: text,
                icon: "https://cdn-icons-png.flaticon.com/512/992/992700.png"
            });
        }, diff);
    }
}
