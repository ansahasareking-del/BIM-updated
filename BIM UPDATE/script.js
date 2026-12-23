// BIM 1.0 - one script shared by every page.
// Each part first checks that its element exists, so one page can never break another.

// ---------- Helpers ----------
// localStorage = a small notebook inside YOUR browser. Other people cannot see it.
function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch (error) { return fallback; }
}
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function byId(id) { return document.getElementById(id); }
function make(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;   // textContent keeps typed text from running as code
    if (className) element.className = className;
    return element;
}
function onSubmit(id, action) {
    const form = byId(id);
    if (form) form.addEventListener("submit", function (event) {
        event.preventDefault();             // stop the page from reloading
        action(form);
    });
}
// Show only the cards that contain the typed words
function filterCards(inputId, selector) {
    const words = byId(inputId).value.toLowerCase();
    document.querySelectorAll(selector).forEach(function (card) {
        card.style.display = card.textContent.toLowerCase().includes(words) ? "" : "none";
    });
}

// ---------- Search boxes ----------
function searchWebsite()   { filterCards("searchInput", ".resource"); }
function searchResources() { filterCards("resourceSearch", ".resource-card"); }
function searchGroups()    { filterCards("groupSearch", ".group-card"); }
[["searchInput", ".resource"], ["resourceSearch", ".resource-card"],
 ["groupSearch", ".group-card"], ["courseSearch", ".course-card"]].forEach(function (pair) {
    const input = byId(pair[0]);
    if (input) input.addEventListener("input", () => filterCards(pair[0], pair[1]));
});

// ---------- Name, login, register, contact ----------
const studentName = load("studentName", "Student");
document.querySelectorAll(".student-name").forEach(el => el.textContent = studentName);
document.querySelectorAll(".profile-icon").forEach(el => el.textContent = studentName.charAt(0).toUpperCase());

// Demonstration only: a real login needs a server. Passwords are never saved here.
onSubmit("loginForm", () => window.location.href = "dashboard.html");
onSubmit("registerForm", function () {
    if (byId("regPassword").value !== byId("regConfirm").value) {
        alert("The two passwords do not match.");
        return;
    }
    save("studentName", byId("regName").value.trim().split(" ")[0] || "Student");
    alert("Demo registration complete. No real account was created.");
    window.location.href = "dashboard.html";
});
onSubmit("contactForm", function (form) {
    alert("Demo only: your message was not sent. Sending needs a form service or a server.");
    form.reset();
});

// ---------- Study groups ----------
const groupsBox = byId("groupsContainer");
function showGroups() {
    groupsBox.querySelectorAll("[data-saved]").forEach(card => card.remove());
    load("studyGroups", []).forEach(function (group, index) {
        const card = make("div", "", "group-card");
        card.dataset.saved = "yes";
        card.append(make("h3", group.name), make("p", group.description),
                    make("span", "Course: " + group.course), make("button", "Join Group", "join-btn"),
                    deleteButton("studyGroups", index, showGroups));
        groupsBox.appendChild(card);
    });
    const joined = load("joinedGroups", []);
    groupsBox.querySelectorAll(".group-card").forEach(function (card) {
        const name = card.querySelector("h3").textContent;
        const button = card.querySelector(".join-btn");
        button.textContent = joined.includes(name) ? "Joined ✓ (click to leave)" : "Join Group";
        button.onclick = function () {
            const list = load("joinedGroups", []);
            save("joinedGroups", list.includes(name) ? list.filter(n => n !== name) : [...list, name]);
            showGroups();
        };
    });
}
function deleteButton(key, index, refresh) {
    const button = make("button", "Delete", "delete-btn");
    button.type = "button";
    button.onclick = function () {
        const list = load(key, []);
        const removed = list.splice(index, 1)[0];
        save(key, list);
        if (key === "studyGroups") save("joinedGroups", load("joinedGroups", []).filter(n => n !== removed.name));
        refresh();
    };
    return button;
}
if (groupsBox) showGroups();
onSubmit("groupForm", function (form) {
    save("studyGroups", [...load("studyGroups", []), {
        name: byId("groupName").value.trim(),
        course: byId("groupCourse").value,
        description: byId("groupDescription").value.trim()
    }]);
    form.reset();
    showGroups();
});

// ---------- Projects ----------
const projectsBox = byId("projectsContainer");
function showProjects() {
    projectsBox.querySelectorAll("[data-saved]").forEach(card => card.remove());
    load("bimProjects", []).forEach(function (project, index) {
        const card = make("div", "", "project-card");
        card.dataset.saved = "yes";
        card.append(make("h3", project.title), make("p", project.description),
                    make("span", "Category: " + project.course), make("button", "", "project-btn"),
                    deleteButton("bimProjects", index, showProjects));
        projectsBox.appendChild(card);
    });
    projectsBox.querySelectorAll(".project-card").forEach(function (card) {
        const title = card.querySelector("h3").textContent;
        const button = card.querySelector(".project-btn");
        const liked = load("likedProjects", []);
        button.textContent = liked.includes(title) ? "Interested ✓" : "I'm interested";
        button.onclick = function () {
            const list = load("likedProjects", []);
            save("likedProjects", list.includes(title) ? list.filter(t => t !== title) : [...list, title]);
            showProjects();
        };
    });
}
if (projectsBox) showProjects();
onSubmit("projectForm", function (form) {
    save("bimProjects", [...load("bimProjects", []), {
        title: byId("projectTitle").value.trim(),
        course: byId("projectCourse").value,
        description: byId("projectDescription").value.trim()
    }]);
    form.reset();
    showProjects();
});

// ---------- Discussion forum ----------
const postsBox = byId("discussionPosts");
function showPosts() {
    postsBox.querySelectorAll("[data-saved]").forEach(card => card.remove());
    load("discussions", []).forEach(function (post, index) {
        const card = make("div", "", "discussion-card");
        card.dataset.saved = "yes";
        const footer = make("div", "", "discussion-footer");
        const actions = make("div");
        actions.append(make("button", "Reply", "reply-btn"), deleteButton("discussions", index, showPosts));
        footer.append(make("span", "Posted by: " + studentName), actions);
        card.append(make("h3", post.title), make("p", post.message), make("span", "Course: " + post.course), footer);
        postsBox.prepend(card);
    });
    const replies = load("replies", {});
    postsBox.querySelectorAll(".discussion-card").forEach(function (card) {
        const title = card.querySelector("h3").textContent;
        card.querySelectorAll(".reply-text, .reply-box").forEach(el => el.remove());
        (replies[title] || []).forEach(text => card.append(make("p", "↳ " + text, "reply-text")));
        card.querySelector(".reply-btn").onclick = function () {
            if (card.querySelector(".reply-box")) return;
            const box = make("form", "", "reply-box");
            const input = make("input");
            input.placeholder = "Write a reply...";
            input.required = true;
            box.append(input, make("button", "Send"));
            box.onsubmit = function (event) {
                event.preventDefault();
                const all = load("replies", {});
                all[title] = [...(all[title] || []), input.value.trim()];
                save("replies", all);
                showPosts();
            };
            card.append(box);
            input.focus();
        };
    });
}
if (postsBox) showPosts();
onSubmit("discussionForm", function (form) {
    save("discussions", [...load("discussions", []), {
        title: byId("discussionTitle").value.trim(),
        course: byId("discussionCourse").value,
        message: byId("discussionMessage").value.trim()
    }]);
    form.reset();
    showPosts();
});

// ---------- Notifications ----------
const markButton = byId("markAllRead");
function showReadState() {
    const read = load("readNotes", []);
    document.querySelectorAll(".notification-card").forEach(function (card) {
        if (read.includes(card.dataset.id)) card.classList.remove("unread");
    });
}
if (markButton) {
    showReadState();
    markButton.onclick = function () {
        save("readNotes", [...document.querySelectorAll(".notification-card")].map(c => c.dataset.id));
        showReadState();
    };
}

// ---------- Dashboard numbers ----------
if (byId("countCourses")) {
    byId("countCourses").textContent = 7;       // courses listed in courses.html
    byId("countResources").textContent = 6;     // cards listed in resources.html
    byId("countGroups").textContent = load("joinedGroups", []).length;
    byId("countUnread").textContent = Math.max(0, 3 - load("readNotes", []).length);
}

// ---------- Study planner ----------
const taskList = byId("taskList");
function showTasks() {
    const tasks = load("tasks", []).sort((a, b) => a.date.localeCompare(b.date));
    save("tasks", tasks);
    taskList.replaceChildren();
    const now = new Date();
    const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, "0")).join("-");
    tasks.forEach(function (task, index) {
        const item = make("li", "", task.done ? "done" : task.date < today ? "late" : "");
        const tick = make("input");
        tick.type = "checkbox";
        tick.checked = task.done;
        tick.onchange = function () { task.done = tick.checked; save("tasks", tasks); showTasks(); };
        item.append(tick, make("span", task.name + " (due " + task.date + ")"), deleteButton("tasks", index, showTasks));
        taskList.appendChild(item);
    });
    if (!tasks.length) taskList.append(make("li", "No tasks yet."));
}
if (taskList) showTasks();
onSubmit("taskForm", function (form) {
    save("tasks", [...load("tasks", []), { name: byId("taskName").value.trim(), date: byId("taskDate").value, done: false }]);
    form.reset();
    showTasks();
});

// ---------- CWA calculator ----------
const cwaRows = byId("cwaRows");
function calculateCWA() {
    let points = 0, credits = 0;
    const rows = [];
    cwaRows.querySelectorAll(".cwa-row").forEach(function (row) {
        const [name, credit, score] = row.querySelectorAll("input");
        rows.push({ name: name.value, credit: credit.value, score: score.value });
        const c = Number(credit.value), s = Number(score.value);
        if (credit.value !== "" && score.value !== "" && c > 0 && s >= 0 && s <= 100) {
            points += c * s;
            credits += c;
        }
    });
    save("cwaRows", rows);
    let text = "Your CWA: -";
    if (credits) {
        const cwa = Number((points / credits).toFixed(2));
        const band = cwa >= 70 ? "First Class" : cwa >= 60 ? "Second Class Upper"
                   : cwa >= 50 ? "Second Class Lower" : cwa >= 40 ? "Pass" : "Below pass mark";
        text = "Your CWA: " + cwa.toFixed(2) + " (" + band + ")";
    }
    byId("cwaResult").textContent = text;
}
function addCourseRow(data = {}) {
    const row = make("div", "", "cwa-row");
    [["text", "Course", data.name], ["number", "Credits", data.credit], ["number", "Score (0-100)", data.score]]
        .forEach(function ([type, hint, value], i) {
            const input = make("input");
            input.type = type;
            input.placeholder = hint;
            input.value = value || "";
            if (type === "number") { input.min = 0; if (i === 2) input.max = 100; }
            input.oninput = calculateCWA;
            row.append(input);
        });
    const remove = make("button", "Remove", "delete-btn");
    remove.type = "button";
    remove.onclick = function () { row.remove(); calculateCWA(); };
    row.append(remove);
    cwaRows.append(row);
}
if (cwaRows) {
    const saved = load("cwaRows", []);
    (saved.length ? saved : [{}, {}, {}]).forEach(addCourseRow);
    byId("addCourse").onclick = () => addCourseRow();
    calculateCWA();
}
// ---------- Dark mode ----------
const themeButton = make("button", "Dark / Light", "theme-btn");
document.body.append(themeButton);
document.body.classList.toggle("dark", load("darkMode", false));

themeButton.onclick = function () {
    const isDark = document.body.classList.toggle("dark");   // switch on or off
    save("darkMode", isDark);                                // remember the choice
};
// ---------- Study timer ----------
const timerDisplay = byId("timerDisplay");

if (timerDisplay) {
    let secondsLeft = 25 * 60;   // 25 minutes, counted in seconds
    let studying = true;
    let clock = null;            // empty means the timer is not running

    function showTime() {
        const minutes = Math.floor(secondsLeft / 60);
        const seconds = String(secondsLeft % 60).padStart(2, "0");
        timerDisplay.textContent = minutes + ":" + seconds;
        byId("timerLabel").textContent = studying ? "Study time" : "Break time";
    }

    function stopClock() {
        clearInterval(clock);
        clock = null;
    }

    function tick() {
        secondsLeft = secondsLeft - 1;
        if (secondsLeft === 0) {
            stopClock();
            studying = !studying;                  // swap study and break
            secondsLeft = (studying ? 25 : 5) * 60;
            showTime();
            alert(studying ? "Break over. Press Start to study." : "Well done! Press Start for your break.");
        }
        showTime();
    }

    byId("timerStart").onclick = function () {
        if (clock) stopClock();
        else clock = setInterval(tick, 1000);      // run tick every 1000 ms = 1 second
    };

    byId("timerReset").onclick = function () {
        stopClock();
        studying = true;
        secondsLeft = 25 * 60;
        showTime();
    };
}
// ---------- Mobile menu ----------
document.querySelectorAll("nav").forEach(function (nav) {
    const button = make("button", "Menu", "menu-toggle");
    button.type = "button";
    button.setAttribute("aria-expanded", "false");
    nav.classList.add("collapsible");
    nav.before(button);
    button.addEventListener("click", function () {
        button.setAttribute("aria-expanded", nav.classList.toggle("open"));
    });
});
