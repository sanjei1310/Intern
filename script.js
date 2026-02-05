// Array of assignment objects with their details
let assignments = [
    {
        id: 1,
        program: "JavaScript Fundamentals",
        batch: "3",
        stageName: "Module 2",
        topic: "DOM Manipulation",
        dueOn: "18/Jun/2025",
        status: "Not Yet Submitted"
    },
    {
        id: 2,
        program: "Web Development Basics",
        batch: "3",
        stageName: "Module 1",
        topic: "HTML & CSS",
        dueOn: "01/Jul/2025",
        status: "Not Yet Submitted"
    },
    {
        id: 3,
        program: "React Fundamentals",
        batch: "3",
        stageName: "Module 3",
        topic: "Components & Props",
        dueOn: "20/Jul/2025",
        status: "Not Yet Submitted"
    },
    {
        id: 4,
        program: "Database Design",
        batch: "3",
        stageName: "Module 4",
        topic: "SQL Basics",
        dueOn: "16/Jun/2025",
        status: "Not Yet Submitted"
    }
    // ... other assignments
];

// Converts a due date string into a JavaScript Date object (with time set to 23:59:59)
function formatDate(dateString) {
    const [day, month, year] = dateString.split('/');
    return new Date(`${month} ${day}, ${year} 23:59:59`);
}

// Adds a leading zero to numbers less than 10 (for formatting)
function padNumber(num) {
    return num < 10 ? '0' + num : num;
}

// Calculates time remaining until the due date
function getTimeRemaining(dueDate) {
    const due = formatDate(dueDate);
    const now = new Date();
    const diff = due - now;

    const formatDiff = (ms) => {
        const days = Math.floor(ms / (1000 * 60 * 60 * 24));
        const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
        return { days, hours, minutes };
    };

    const { days, hours, minutes } = formatDiff(Math.abs(diff));

    // Handle overdue case
    if (diff < 0) {
        if (days > 0) return `Past Due (${days}d ${padNumber(hours)}h ${padNumber(minutes)}m ago)`;
        if (hours > 0) return `Past Due (${hours}h ${padNumber(minutes)}m ago)`;
        if (minutes > 0) return `Past Due (${minutes}m ago)`;
        return `Past Due (Just now)`;
    }

    // Display time left
    if (days > 0) return `${days}d ${padNumber(hours)}h ${padNumber(minutes)}m`;
    if (hours > 0) return `${hours}h ${padNumber(minutes)}m`;
    if (minutes > 0) return `${minutes}m`;
    return `Less than 1m`;
}

// Calculates delay time between due date and submission time
function getDelayTime(dueDate, submittedAt) {
    const due = formatDate(dueDate);
    const submitted = new Date(submittedAt);
    const diff = submitted - due;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return { days, hours, minutes };
}

// Returns a status string with delay or on-time submission info
function getStatusText(assignment) {
    if (assignment.status === "Submitted" && assignment.submittedAt) {
        const due = formatDate(assignment.dueOn);
        const submitted = new Date(assignment.submittedAt);
        const delay = submitted - due;

        if (delay > 0) {
            const { days, hours, minutes } = getDelayTime(assignment.dueOn, assignment.submittedAt);
            return `Submitted (Delayed by ${days > 0 ? `${days}d ` : ''}${padNumber(hours)}h ${padNumber(minutes)}m)`;
        } else {
            return "Submitted (On Time)";
        }
    }
    return assignment.status;
}

// Applies CSS classes based on assignment status and due date
function getStatusClass(status, dueDate) {
    const timeLeft = getTimeRemaining(dueDate);
    if (timeLeft.includes('Past Due') && status === "Not Yet Submitted") {
        return "status-past-due";
    }
    return status === "Submitted" ? "status-submitted" : "status-pending";
}

// Renders the entire assignment table based on the assignments array
function renderTable() {
    const tbody = document.querySelector('#assignmentTable tbody');
    tbody.innerHTML = assignments.map(assignment => {
        const isSubmitted = assignment.status === "Submitted";
        const timeLeftDisplay = isSubmitted ? "--" : getTimeRemaining(assignment.dueOn);
        const timeLeftClass = isSubmitted ? '' : (timeLeftDisplay.includes('Past Due') ? 'past-due' : '');

        return `
        <tr id="row-${assignment.id}">
            <td>${assignment.id}</td>
            <td>${assignment.program}</td>
            <td>${assignment.batch}</td>
            <td>${assignment.stageName}</td>
            <td>${assignment.topic}</td>
            <td>${assignment.dueOn}</td>
            <td class="time-left ${timeLeftClass}">${timeLeftDisplay}</td>
            <td><span class="status-badge ${getStatusClass(assignment.status, assignment.dueOn)}">${getStatusText(assignment)}</span></td>
            <td class="action-cell">
                ${!isSubmitted ? `
                    <div class="action-container">
                        <button class="action-btn" onclick="toggleSubmissionForm(${assignment.id})">
                            <i class="fas fa-upload"></i>
                        </button>
                        <div id="submission-form-${assignment.id}" class="submission-form" style="display: none;">
                            <div class="assignment-details">
                                <h3>Submit Assignment</h3>
                                <div><strong>Program:</strong> ${assignment.program}</div>
                                <div><strong>Topic:</strong> ${assignment.topic}</div>
                                <div><strong>Due Date:</strong> ${assignment.dueOn}</div>
                            </div>
                            <form onsubmit="submitAssignment(event, ${assignment.id})" class="upload-form">
                                <div class="form-group">
                                    <label>Upload File (PDF, Word, Excel)</label>
                                    <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx" required>
                                    <div class="file-requirements"><i class="fas fa-info-circle"></i> Max size: 25MB</div>
                                </div>
                                <div class="error-message"></div>
                                <div class="form-actions">
                                    <button type="button" class="btn btn-secondary" onclick="toggleSubmissionForm(${assignment.id})">Cancel</button>
                                    <button type="submit" class="btn btn-primary">Submit</button>
                                </div>
                            </form>
                        </div>
                    </div>
                ` : '<i class="fas fa-check-circle" style="color: #28a745;"></i>'}
            </td>
        </tr>
        `;
    }).join('');
}

// Periodically updates time-left and status for each assignment row
function updateTimeCells() {
    const timeLeftCells = document.querySelectorAll('#assignmentTable tbody tr td.time-left');
    timeLeftCells.forEach(cell => {
        const row = cell.closest('tr');
        const assignmentId = parseInt(row.id.split('-')[1]);
        const assignment = assignments.find(a => a.id === assignmentId);

        if (assignment && assignment.status !== "Submitted") {
            const timeRemaining = getTimeRemaining(assignment.dueOn);
            cell.textContent = timeRemaining;
            cell.className = `time-left ${timeRemaining.includes('Past Due') ? 'past-due' : ''}`;
        } else if (assignment && assignment.status === "Submitted") {
            cell.textContent = "--";
            cell.className = "time-left";
        }

        const badge = row.querySelector('.status-badge');
        badge.textContent = getStatusText(assignment);
        badge.className = `status-badge ${getStatusClass(assignment.status, assignment.dueOn)}`;
    });

    updateStatusCounts();
}

// Updates the dashboard count cards based on current assignment statuses
function updateStatusCounts() {
    document.getElementById('count-pending').textContent = assignments.filter(a => a.status === "Not Yet Submitted").length;
    document.getElementById('count-submitted').textContent = assignments.filter(a => a.status === "Submitted").length;
    document.getElementById('count-sentback').textContent = assignments.filter(a => a.status === "Sentback").length;
    document.getElementById('count-completed').textContent = assignments.filter(a => a.status === "Completed").length;
}

// Toggles visibility of a submission form for a given assignment
function toggleSubmissionForm(assignmentId) {
    const formElement = document.getElementById(`submission-form-${assignmentId}`);
    // Hide all other forms
    document.querySelectorAll('.submission-form').forEach(form => {
        if (form !== formElement) form.style.display = 'none';
    });
    // Toggle current form
    formElement.style.display = formElement.style.display === 'none' ? 'block' : 'none';
}

// Displays a temporary success message using toast
function showToast(message) {
    const toast = document.getElementById("successToast");
    document.getElementById("toastMessage").textContent = message;
    toast.style.display = "block";
    setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}

// Displays error message under form input
function showError(element, msg) {
    element.textContent = msg;
    element.style.color = 'red';
}

// Handles form submission, validates file, updates status, and rerenders table
function submitAssignment(event, assignmentId) {
    event.preventDefault(); // Prevent default form submission
    const form = event.target;
    const fileInput = form.querySelector('input[type="file"]');
    const errorMessage = form.querySelector('.error-message');
    const file = fileInput.files[0];

    errorMessage.textContent = "";
    errorMessage.style.display = "none";

    // File validation
    if (!file) {
        errorMessage.textContent = "Please select a file.";
        errorMessage.style.display = "block";
        return;
    }

    const validTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (!validTypes.includes(file.type)) {
        errorMessage.textContent = "Invalid file type. Please upload a PDF, Word, or Excel document.";
        errorMessage.style.display = "block";
        return;
    }

    if (file.size > 25 * 1024 * 1024) { // 25MB size limit
        errorMessage.textContent = "File too large. Please submit a file below 25MB.";
        errorMessage.style.display = "block";
        return;
    }

    // Update assignment status and refresh table
    const assignment = assignments.find(a => a.id === assignmentId);
    if (assignment) {
        assignment.status = "Submitted";
        assignment.submittedAt = new Date(); // Track submission time
        renderTable(); // Re-render table
        updateTimeCells(); // Update status and time
        showToast("Assignment submitted successfully!"); // Show toast
    }
}

// When page loads, render table and set periodic time update every 10 seconds
document.addEventListener('DOMContentLoaded', () => {
    renderTable();
    setInterval(updateTimeCells, 10000); // Refresh every 10 seconds
});
