// =====================================
// CAREERTRACK - JAVASCRIPT
// =====================================

// LOAD SAVED DATA

function loadData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

let jobs = loadData("careerJobs");
let interviews = loadData("careerInterviews");


// =====================================
// SAVE DATA
// =====================================

function saveData() {
    localStorage.setItem("careerJobs", JSON.stringify(jobs));
    localStorage.setItem("careerInterviews", JSON.stringify(interviews));
}


// =====================================
// PAGE NAVIGATION
// =====================================

function showPage(page) {
    document.querySelectorAll("body > section, body > main")
        .forEach(element => {
            element.classList.add("hidden");
        });

    const selectedPage = document.getElementById(page);

    if (selectedPage) {
        selectedPage.classList.remove("hidden");
    }

    if (page === "dashboard") updateDashboard();
    if (page === "applications") renderJobs();
    if (page === "interviews") renderInterviews();
}


// =====================================
// DATE AND TIME HELPERS
// =====================================

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(date) {
    if (!date) return "";

    const [year, month, day] = date.split("-");

    return `${day}/${month}/${year}`;
}

function formatTime(time) {
    if (!time) return "";

    const [hourValue, minute] = time.split(":");
    const hour = Number(hourValue);

    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;

    return `${displayHour}:${minute} ${period}`;
}

function getInterviewDateTime(item) {
    return new Date(`${item.date}T${item.time}:00`);
}


// =====================================
// DASHBOARD
// =====================================

function updateDashboard() {
    document.getElementById("total").textContent = jobs.length;

    const now = new Date();

    const upcomingInterviews = interviews.filter(item => {
        return getInterviewDateTime(item) >= now;
    });

    document.getElementById("totalInterviews").textContent =
        upcomingInterviews.length;
}


// =====================================
// ADD JOB APPLICATION
// =====================================

document.getElementById("jobForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const company = document.getElementById("company").value.trim();
    const role = document.getElementById("role").value.trim();
    const date = document.getElementById("appDate").value;
    const status = document.getElementById("status").value;

    if (!company || !role || !date) {
        alert("Please fill all required details.");
        return;
    }

    jobs.push({
        id: Date.now(),
        company: company,
        role: role,
        date: date,
        status: status
    });

    saveData();
    this.reset();

    alert("Application saved successfully!");
    showPage("dashboard");
});


// =====================================
// DISPLAY JOB APPLICATIONS
// =====================================

function renderJobs() {
    const list = document.getElementById("jobList");

    if (jobs.length === 0) {
        list.innerHTML = "<p>No applications added yet.</p>";
        return;
    }

    list.innerHTML = jobs.map(job => `
        <div class="job-item">
            <h3>${escapeHTML(job.company)}</h3>
            <p>Job Role: ${escapeHTML(job.role)}</p>
            <p>Application Date: ${formatDate(job.date)}</p>
            <p>Status: ${escapeHTML(job.status)}</p>

            <button class="delete" onclick="deleteJob(${Number(job.id)})">
                Delete
            </button>
        </div>
    `).join("");
}


// =====================================
// DELETE JOB APPLICATION
// =====================================

function deleteJob(id) {
    if (!confirm("Are you sure you want to delete this application?")) {
        return;
    }

    jobs = jobs.filter(job => job.id !== id);

    saveData();
    renderJobs();
    updateDashboard();
}


// =====================================
// SCHEDULE INTERVIEW
// =====================================

document.getElementById("interviewForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const company = document.getElementById("interviewCompany").value.trim();
    const role = document.getElementById("interviewRole").value.trim();
    const date = document.getElementById("interviewDate").value;

    const hour = document.getElementById("interviewHour").value;
    const minute = document.getElementById("interviewMinute").value;
    const period = document.getElementById("interviewPeriod").value;

    const type = document.getElementById("interviewType").value;

    if (!company || !role || !date || !hour || !minute || !period) {
        alert("Please fill all interview details.");
        return;
    }

    // Convert 12-hour time to 24-hour time
    let hours = Number(hour);

    if (period === "PM" && hours !== 12) {
        hours += 12;
    }

    if (period === "AM" && hours === 12) {
        hours = 0;
    }

    const time = String(hours).padStart(2, "0") + ":" + minute;

    const newInterview = {
        id: Date.now(),
        company: company,
        role: role,
        date: date,
        time: time,
        type: type
    };

    if (getInterviewDateTime(newInterview) < new Date()) {
        alert("Please select a future date and time.");
        return;
    }

    interviews.push(newInterview);

    saveData();
    this.reset();

    alert("Interview scheduled successfully!");
    showPage("dashboard");
});


// =====================================
// DISPLAY INTERVIEWS
// =====================================

function renderInterviews() {
    const list = document.getElementById("interviewList");
    const alertBox = document.getElementById("todayAlert");

    const todayDate = getToday();

    // Find today's interviews
    const todaysInterviews = interviews.filter(item => {
        return item.date === todayDate;
    });

    // Show red alert when an interview is today
    if (todaysInterviews.length > 0) {
        alertBox.classList.remove("hidden");

        alertBox.innerHTML = `
            <h3>⚠️ Today's Interview Alert!</h3>

            ${todaysInterviews.map(item => `
                <p>
                    ${escapeHTML(item.company)} -
                    ${escapeHTML(item.role)}
                    at ${formatTime(item.time)}
                </p>
            `).join("")}
        `;
    } else {
        alertBox.classList.add("hidden");
        alertBox.innerHTML = "";
    }

    // Empty interview list
    if (interviews.length === 0) {
        list.innerHTML = "<p>No interviews scheduled yet.</p>";
        return;
    }

    // Sort interviews by date and time
    const sortedInterviews = [...interviews].sort((a, b) => {
        return getInterviewDateTime(a) - getInterviewDateTime(b);
    });

    list.innerHTML = sortedInterviews.map(item => `
        <div class="interview-item">
            <h3>${escapeHTML(item.company)}</h3>

            <p>Job Role: ${escapeHTML(item.role)}</p>
            <p>Date: ${formatDate(item.date)}</p>
            <p>Time: ${formatTime(item.time)}</p>
            <p>Type: ${escapeHTML(item.type)}</p>

            <button class="delete" onclick="deleteInterview(${Number(item.id)})">
                Delete
            </button>
        </div>
    `).join("");
}


// =====================================
// DELETE INTERVIEW
// =====================================

function deleteInterview(id) {
    if (!confirm("Delete this interview?")) {
        return;
    }

    interviews = interviews.filter(item => item.id !== id);

    saveData();
    renderInterviews();
    updateDashboard();
}


// =====================================
// HTML SECURITY
// =====================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// =====================================
// INITIAL PAGE LOAD
// =====================================

updateDashboard();
showPage("welcome");