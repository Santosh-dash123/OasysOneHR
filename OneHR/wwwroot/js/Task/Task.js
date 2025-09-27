let selectedFiles = [];
let tagsWhitelist = [];
let teamsWhitelist = [];
let currentProjectId = null;
$(function () {
    loadProjectscard();
    loadStatus(null, "statusId");
    loadProjectsdropdown();
    loadPriorities();
});
$("#listViewBtn").on("click", function () {
    $("#listViewContainer").removeClass("d-none");
    $("#gridViewContainer").addClass("d-none");

    $(this).addClass("bg-primary text-white");
    $("#gridViewBtn").removeClass("bg-primary text-white");
});

$("#gridViewBtn").on("click", function () {
    $("#gridViewContainer").removeClass("d-none");
    $("#listViewContainer").addClass("d-none");

    $(this).addClass("bg-primary text-white");
    $("#listViewBtn").removeClass("bg-primary text-white");
});
// Trigger file input when clicking button div
$(".drag-upload-btn").on("click", function () {
    $("#fileInput").click();
});
// Handle file selection
$("#fileInput").on("change", function (e) {
    let files = Array.from(e.target.files);
    files.forEach(file => {
        // Avoid duplicates
        if (!selectedFiles.some(f => f.name === file.name && f.size === file.size)) {
            selectedFiles.push(file);
        }
    });
    renderFileList();
});
// Render file list
function renderFileList() {
    $("#fileList").empty();
    selectedFiles.forEach((file, index) => {
        let fileSize = (file.size / (1024 * 1024)).toFixed(2) + " MB";
        let fileRow = `
                <div class="d-flex align-items-center justify-content-between border-bottom mb-2 pb-2">
                    <div class="d-flex align-items-center">
                        <h6 class="fs-12 fw-medium me-1">${file.name}</h6>
                        <span class="badge badge-soft-info">${fileSize}</span>
                    </div>
                    <a href="#" class="btn btn-sm btn-icon text-danger remove-file" data-index="${index}">
                        <i class="ti ti-trash"></i>
                    </a>
                </div>
            `;
        $("#fileList").append(fileRow);
    });
}
// Remove file
$(document).on("click", ".remove-file", function (e) {
    e.preventDefault();
    let index = $(this).data("index");
    selectedFiles.splice(index, 1);
    renderFileList();
});
$("#addtask").on("hidden.bs.modal", function () {
    $("#addTaskForm")[0].reset();
    $(".error-msg").remove();
    $("#teams").val("");
    $("#tags").val("");
    $('#Priorityid').val('').trigger('change');
    $("#fileList").empty();
    selectedFiles = [];
});
$('#edit_task').on('hidden.bs.modal', function () {
    $('#projectId').val('').trigger('change');
    $('#statusId').val('').trigger('change');
    $('#Priorityid').val('').trigger('change');
    $(".error-msg").remove();
    $('#date').val('').trigger('change');
    $('#projectIdEdit').val('').trigger('change');
    $('#statusIdEdit').val('').trigger('change');
    $('#priorityIdEdit').val('').trigger('change');
});
$(document).on("change blur input", "#Priorityid", function () {
    console.log("Changed:", this.id, $(this).val());
    if ($(this).val().trim() !== "") {
        clearError(this);
    }
});

function loadProjectscard() {
    $.getJSON('/Task/GetProjects', function (projects) {
        $("#project-list").empty();
        projects.forEach(p => {
            let img = (p.projectImage && typeof p.projectImage === "string" && p.projectImage.trim() !== "")
                ? p.projectImage
                : "/uploads/06277d75-89ff-4d4c-bbf6-b07e261c9c52.jpg";
            let leadImg = (p.leadImg && p.leadImg.trim() !== "")
                ? p.leadImg
                : "../assets/img/profiles/avatar-01.jpg";
            let card = `
            <div class="col-12 mb-4"> <!-- full width card -->
                <div class="card h-100 project-card p-3" data-id="${p.projectId}"data-name="${p.projectName}" 
         data-total="${p.totalTasks}" 
         data-completed="${p.completedTasks}" 
         data-percent="${p.completionPercent}">
                    <div class="card-body">
                        <!-- Top Section -->
                        <div class="d-flex align-items-center pb-3 mb-3 border-bottom">
                            <a href="javascript:void(0)" class="flex-shrink-0 me-3">
                                <img src="${img}" alt="Img" width="60" class="rounded">
                            </a>
                            <div>
                                <h6 class="mb-1">
                                    <a href="javascript:void(0)">${p.projectName}</a>
                                </h6>
                                <div class="d-flex align-items-center text-muted">
                                    <span>${p.totalTasks} tasks</span>
                                    <span class="mx-2"><i class="ti ti-point-filled text-primary"></i></span>
                                    <span>${p.completedTasks} Completed</span>
                                </div>
                            </div>
                        </div>

                        <!-- Middle Info Section -->
                        <div class="row mb-3">
                            <div class="col-sm-4">
                                <span class="mb-1 d-block">Deadline</span>
                                <p class="text-dark">${p.endDate ? p.endDate.split("T")[0] : "-"}</p>
                            </div>
                            <div class="col-sm-4">
                                <span class="mb-1 d-block">Value</span>
                            <p class="text-dark">₹${(p.projectValue && !isNaN(p.projectValue)) ? p.projectValue : 0}</p>  
                            </div>
                            <div class="col-sm-4">
                                <span class="mb-1 d-block">Project Lead</span>
                                <h6 class="fw-normal d-flex align-items-center">
                                    <img class="avatar avatar-xs rounded-circle me-2" 
                                         src="${leadImg}" 
                                         alt="Img">
                                    ${p.leadName ? p.leadName : "No Lead Assigned"}
                                </h6>
                            </div>
                        </div>

                        <!-- Progress Section -->
                        <div class="bg-light p-3 rounded">
                            <div class="row align-items-center">
                                <div class="col-6">
                                    <span class="fw-medium d-flex align-items-center">
                                        <i class="ti ti-clock text-primary me-2"></i>Total ${p.totalHours} Hrs
                                    </span>
                                </div>
                                <div class="col-6 text-end">
                                    <small class="text-dark">${p.completionPercent}% Completed</small>
                                    <div class="progress progress-xs mt-1">
                                        <div class="progress-bar bg-info" role="progressbar" 
                                             style="width:${p.completionPercent}%"></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>`;

            $("#project-list").append(card);
        });
        // when page load its bind the top project details 
        if (projects.length > 0) {
            let first = projects[0];
            currentProjectId = first.projectId;
            updateProjectSummary(first.projectName, first.completedTasks, first.totalTasks, first.completionPercent);
            loadTasks(first.projectId);
        }
        // when user click on project bind the details as per projectid 
        $(".project-card").on("click", function () {
            let projectId = $(this).data("id");
            currentProjectId = projectId;
            let projectName = $(this).data("name");
            let total = $(this).data("total");
            let completed = $(this).data("completed");
            let percent = $(this).data("percent");
            updateProjectSummary(projectName, completed, total, percent);
            // load tasks
            loadTasks(projectId);
        });
    });
}

//filter list tab wise (all, high, medium,low)
$("#priority-filter button").on("click", function () {
    $("#priority-filter button").removeClass("active");
    $(this).addClass("active");

    let selectedPriority = $(this).data("priority"); // 0 = All

    if (selectedPriority === 0) {
        $("#task-list .task-item, #kanban-board .kanban-card").show();
    } else {
        $("#task-list .task-item, #kanban-board .kanban-card").hide();
        $(`#task-list .task-item[data-priority='${selectedPriority}'], 
       #kanban-board .kanban-card[data-priority='${selectedPriority}']`).show();
    }


    // Update Mark All button data-priority
    $(".mark-all-completed").attr("data-priority", selectedPriority);
});

function updateProjectSummary(projectName, completed, total, percent) {
    let summaryHtml = `
     <div class="card mb-3">
         <div class="card-body">
             <h5 class="mb-3">${projectName}</h5>
             <div class="bg-light p-2 rounded">
                 <span class="d-block mb-1">Tasks Done</span>
                 <h4 class="mb-2">${completed} / ${total}</h4>
                 <div class="progress progress-xs mb-2">
                     <div class="progress-bar bg-info" role="progressbar" 
                          style="width: ${percent}%;"></div>
                 </div>
                 <p>${percent}% Completed</p>
             </div>
         </div>
     </div>
    `;
    $("#project-summary").html(summaryHtml);
    $("#project-summary-all").html(summaryHtml);

}

$(".tags a").on("click", function () {
    let selected = $(this).text().trim();
    let date = $('#filterDate').val();
    if (date) {
        // Convert from dd-MM-yyyy → yyyy-MM-dd
        let parts = date.split("-");
        if (parts.length === 3) {
            date = `${parts[2]}-${parts[1]}-${parts[0]}`; // yyyy-MM-dd
        }
    }
    $(this).closest(".dropdown").find(".dropdown-toggle").text(selected);
    $(".tag-filter").text(selected).data("value", selected === "All Tags" ? null : selected);
    loadTasks(currentProjectId, selected === "All Tags" ? null : selected, date); // ✅ keep current project
});
$("#filterDate").on("blur", function () {
    let selectedDate = $(this).val();  // "20-09-2025"
    if (selectedDate) {
        // Convert from dd-MM-yyyy → yyyy-MM-dd
        let parts = selectedDate.split("-");
        if (parts.length === 3) {
            selectedDate = `${parts[2]}-${parts[1]}-${parts[0]}`; // yyyy-MM-dd
        }
    }
    loadTasks(currentProjectId, $(".tag-filter").data("value") || "", selectedDate);
});
$(".sort a").on("click", function () {
    let selected = $(this).text().trim();
    let tags = $('#tag').text().trim();
    let date = $('#filterDate').val();
    if (date) {
        // Convert from dd-MM-yyyy → yyyy-MM-dd
        let parts = date.split("-");
        if (parts.length === 3) {
            date = `${parts[2]}-${parts[1]}-${parts[0]}`; // yyyy-MM-dd
        }
    }
    // Update dropdown button text
    $(".sortby-filter").text(selected);
    // Store value in data-value
    let mappedValue = selected.replace(" ", ""); // "CreatedDate", "DueDate", "Priority"
    $(".sortby-filter").data("value", mappedValue);
    loadTasks(currentProjectId, tags, date);
});
// Event delegation (works for all "Mark All as Completed" buttons)
$(document).on("click", ".mark-all-completed", function () {
    // Get priority from button attribute (set by priority filter)
    let priority = $(this).data("priority") || 0;

    Swal.fire({
        title: "Are you sure?",
        text: priority === 0
            ? "This will mark all tasks as Completed."
            : `This will mark all ${priority === 1 ? "Low" : priority === 2 ? "Medium" : "High"} priority tasks as Completed.`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, complete all",
        cancelButtonText: "Cancel"
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: "/Task/MarkAllCompleted",
                type: "POST",
                data: { projectId: currentProjectId, priorityId: priority },
                success: function (res) {
                    if (res.success) {
                        Swal.fire("Done!", res.message, "success");
                        loadTasks(currentProjectId);   // refresh task list & kanban
                        loadProjectscard();            // refresh project cards progress
                    } else {
                        Swal.fire("Error", res.message, "error");
                    }
                },
                error: function () {
                    Swal.fire("Error", "Something went wrong!", "error");
                }
            });
        }
    });
});
function loadTasks(projectId, tagName, dueDate) {
    let sortBy = $("#sortby").text().trim() || "CreatedDate";
    $.getJSON(`/Task/GetTasksByProject?projectId=${projectId || currentProjectId || 0}&dueDate=${dueDate || ""}&tagName=${tagName || ""}&sortBy=${sortBy}`, function (tasks) {        // Clear all tab lists
        $("#task-list").empty();
        $("#kanban-board").empty();
        if (tasks.length > 0) {
            tasks.forEach(t => {
                let statusLabel = getStatusLabel(t.statusId);
                let priorityIcon = getPriorityIcon(t.priorityId);
                let taskHtml = `
                    <div class="list-group-item list-item-hover shadow-sm rounded mb-2 p-3 task-item" data-priority="${t.priorityId}">
                        <div class="row align-items-center row-gap-3">
                            <!-- Left Section -->
                            <div class="col-md-7">
                                <div class="todo-inbox-check d-flex align-items-center flex-wrap row-gap-3">
                                    <span class="me-2 d-flex align-items-center"><i class="ti ti-grid-dots text-dark"></i></span>
                                    <div class="form-check form-check-md me-2">
                                        <input class="form-check-input" type="checkbox" data-taskid="${t.taskId}"
                                        ${t.statusId === 2 ? "checked disabled" : ""}>
                                    </div>
                                    <span class="me-2 d-flex align-items-center rating-select">${priorityIcon}</span>
                                    <div class="strike-info">
                                        <h4 class="fs-14 text-truncate">${t.title}</h4>
                                    </div>
                                    <span class="badge bg-transparent-dark text-dark rounded-pill ms-2">
                                        <i class="ti ti-calendar me-1"></i> 
                                        ${t.dueDateFormat ? t.dueDateFormat.split("T")[0] : "-"}
                                    </span>
                                </div>
                            </div>
                            <!-- Right Section -->
                            <div class="col-md-5 d-flex align-items-center justify-content-end flex-wrap">
                                <span class="badge badge-skyblue me-2">Web Design</span>
                                <span class="badge ${statusLabel.color} d-inline-flex align-items-center me-2">
                                    <i class="fas fa-circle fs-6 me-1"></i>${statusLabel.text}
                                </span>
                             <div class="avatar-list-stacked avatar-group-sm me-2">
                            ${t.assignedTo ? t.assignedTo.split(',').map(fullName => {
                    // Split main part: [ "Harihara - Human Resources-HR Manager", "/uploads/profiles/harihara.jpg" ]
                    let [info, profile] = fullName.trim().split('|');
                    // Further split info
                    let parts = info.split(" - ");   // ["Harihara", "Human Resources-HR Manager"]
                    let deptDesig = parts[1] ? parts[1].split("-") : [];
                    // Tooltip content
                    let tooltipContent = `
                                <div><strong>${parts[0]}</strong></div>
                                ${deptDesig[0] ? `<div>- ${deptDesig[0].trim()}</div>` : ""}
                                ${deptDesig[1] ? `<div>- ${deptDesig[1].trim()}</div>` : ""}
                               `; return `
                              <span class="avatar avatar-rounded bg-light border border-white text-dark"
                                    data-bs-toggle="tooltip"
                                    data-bs-placement="top"
                                    data-bs-html="true"
                                    title="${tooltipContent}">
                                  ${profile
                            ? `<img src="${profile}" alt="${parts[0]}" class="avatar-img rounded-circle">`
                            : parts[0].charAt(0).toUpperCase()}
                              </span> `;
                }).join('') : ""} </div>
                                <div class="dropdown">
                                    <a href="javascript:void(0);" class="d-inline-flex align-items-center" data-bs-toggle="dropdown">
                                        <i class="ti ti-dots-vertical"></i>
                                    </a>
                                    <ul class="dropdown-menu dropdown-menu-end p-2">
                                        <li>
                                            <a href="javascript:void(0);" class="dropdown-item rounded-1 edit_task" data-id="${t.taskId}">
                                                <i class="ti ti-edit me-2"></i>Edit
                                            </a>
                                        </li>
                                        <li>
                                            <a href="javascript:void(0);" class="dropdown-item rounded-1 delete-task" data-id="${t.taskId}">
                                                <i class="ti ti-trash me-2"></i>Delete
                                            </a>
                                        </li>
                                        <li>
                                            <a href="javascript:void(0);" class="dropdown-item rounded-1 details-task" data-id="${t.taskId}">
                                                <i class="ti ti-eye me-2"></i>Details
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                `;
                // All tasks always go in "All"
                $("#task-list").append(taskHtml);

                $('[data-bs-toggle="tooltip"]').tooltip({
                    html: true
                });
            });
            // --- Kanban Status Columns ---
            let statuses = [
                { id: 1, name: "Inprogress", color: "text-secondary", dot: "bg-purple" },
                { id: 3, name: "Pending", color: "text-danger", dot: "bg-danger" },
                { id: 4, name: "Onhold", color: "text-info", dot: "bg-info" },
                { id: 2, name: "Completed", color: "text-success", dot: "bg-success" }
            ];

            statuses.forEach(s => {
                $("#kanban-board").append(`
            <div class="col-md-4">
            <div class="card shadow-sm border-0 h-100">
                <div class="card-header bg-white d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        <span class="bg-transparent-${s.dot.replace("bg-", "")} p-1 d-flex rounded-circle me-2">
                            <span class="${s.dot} rounded-circle d-block p-1"></span>
                        </span>
                        <h6 class="mb-0 me-2 fw-semibold">${s.name}</h6>
                        <span class="badge bg-light rounded-pill" id="kanban-count-${s.id}">0</span>
                    </div>                  
                </div>
                <div class="card-body p-2 kanban-col" id="kanban-${s.id}"></div>
            </div>
        </div>
           `);
            });


            // --- Add Tasks into Kanban ---
            tasks.forEach(t => {
                let avatarsHtml = t.assignedTo
                    ? t.assignedTo.split(',').map(fullName => {
                        // Split main part: [ "Harihara - Human Resources-HR Manager", "/uploads/profiles/harihara.jpg" ]
                        let [info, profile] = fullName.trim().split('|');
                        // Further split info
                        let parts = info.split(" - ");   // ["Harihara", "Human Resources-HR Manager"]
                        let deptDesig = parts[1] ? parts[1].split("-") : [];

                        // Tooltip content
                        let tooltipContent = `
                              <div><strong>${parts[0]}</strong></div>
                              ${deptDesig[0] ? `<div>- ${deptDesig[0].trim()}</div>` : ""}
                              ${deptDesig[1] ? `<div>- ${deptDesig[1].trim()}</div>` : ""} `;
                        return `
                        <span class="avatar avatar-rounded bg-light border border-white text-dark"
                          data-bs-toggle="tooltip"
                          data-bs-placement="top"
                          data-bs-html="true"
                          title="${tooltipContent}">
                            ${profile
                                ? `<img src="${profile}" alt="${parts[0]}" class="avatar-img rounded-circle">`
                                : parts[0].charAt(0).toUpperCase()}
                    </span>`;
                    }).join('')
                    : "";


                let priorityBadge = t.priorityId === 3
                    ? `<span class="badge bg-danger">High</span>`
                    : t.priorityId === 2
                        ? `<span class="badge bg-warning text-dark">Medium</span>`
                        : `<span class="badge bg-success">Low</span>`;

                // Pick progress color based on value
                let progress = t.progress || 0;
                let progressColor =
                    progress < 30 ? "bg-danger" :
                        progress < 60 ? "bg-violet" :
                            progress < 99 ? "bg-warning text-dark" :
                                progress === 100 ? "bg-success" :
                                    "bg-secondary"; // fallback

                let gridCard = `
                    <div class="card kanban-card mb-3 shadow-sm border" data-priority="${t.priorityId}">
                        <div class="card-body p-3">
                            <!-- Header -->
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <div>
                                    <span class="badge bg-light text-dark me-1">Web Layout</span>
                                    ${priorityBadge}
                                </div>
                                <div class="dropdown">
                                    <a href="javascript:void(0);" data-bs-toggle="dropdown"><i class="ti ti-dots-vertical"></i></a>
                                    <ul class="dropdown-menu dropdown-menu-end p-2">
                                        <li><a class="dropdown-item edit_task" data-id="${t.taskId}"><i class="ti ti-edit me-2"></i>Edit</a></li>
                                        <li><a class="dropdown-item delete-task" data-id="${t.taskId}"><i class="ti ti-trash me-2"></i>Delete</a></li>
                                        <li><a class="dropdown-item details-task" data-id="${t.taskId}"><i class="ti ti-eye me-2"></i>Details</a></li>
                                    </ul>
                                </div>
                            </div>

                            <!-- Title -->
                            <h6 class="fw-semibold mb-3">${t.title}</h6>

                            <!-- Progress Bar -->
                             <div class="d-flex align-items-center mb-2">
                                 <div class="progress flex-fill" style="height:6px;">
                                  <div class="progress-bar ${progressColor}"
                                           style="width:${progress}%"></div>
                                  </div>
                                  <span class="ms-2 fw-medium">${progress}%</span>
                              </div>

                            <!-- Due Date -->
                            <p class="fw-medium text-muted mb-3">
                                Due on : <span class="text-dark">${t.dueDateFormat ? t.dueDateFormat.split("T")[0] : "-"}</span>
                            </p>

                            <!-- Footer -->
                            <div class="d-flex justify-content-between align-items-center">
                                <div class="avatar-list-stacked avatar-group-sm">${avatarsHtml}</div>
                                <div class="d-flex align-items-center text-muted small">
                                  <!--  <span class="me-3"><i class="ti ti-message-dots me-1"></i>0</span> -->
                                    <span><i class="ti ti-paperclip me-1"></i>${t.filecount}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;

                $(`#kanban-${t.statusId}`).append(gridCard);
            });

            // --- Update Counts ---
            statuses.forEach(s => {
                $(`#kanban-count-${s.id}`).text($(`#kanban-${s.id} .kanban-card`).length);
            });

        } else {
            $("#task-list, #task-list-high, #task-list-medium, #task-list-low")
                .html(`<div class="text-muted p-3">No tasks available</div>`);
            $("#kanban-board").html(`<div class="text-muted p-3">No tasks available</div>`);
        }
        $('[data-bs-toggle="tooltip"]').tooltip({
            html: true
        });
    });
}

// Bind tabs click to reload tasks if needed
$(".todo-tabs button").on("shown.bs.tab", function () {
    let projectId = $(".project-card.active").data("id") || $("#project-list .project-card").first().data("id");
    loadTasks(projectId);
});
// helpers for mapping
function getStatusLabel(statusId) {
    switch (statusId) {
        case 1: return { text: "Inprogress", color: "bg-primary" }; // purple-ish/blue
        case 2: return { text: "Completed", color: "bg-success" };
        case 3: return { text: "Pending", color: "bg-info" };
        case 4: return { text: "Onhold", color: "bg-danger" }; // or bg-pink if exists
        default: return { text: "Unknown", color: "bg-secondary" };
    }
}
function getPriorityIcon(priorityId) {
    if (priorityId == 3) return `<i class="ti ti-star-filled filled text-warning"></i>`;
    if (priorityId == 2) return `<i class="ti ti-star text-secondary"></i>`;
    return `<i class="ti ti-star"></i>`;
}
$(document).on("click", ".details-task", function () {
    let taskId = $(this).data("id");
    $.ajax({
        url: '/Task/GetTaskDeatilsById',   // ✅ Your controller endpoint
        type: 'GET',
        data: { taskId: taskId },
        success: function (task) {
            if (task) {
                // Set task ID on trash icon for deletion
                $(".delete-task").data("id", task.taskId);
                // Title & description
                $("#taskTitle").text(task.title);
                $("#taskDescription").text(task.description);
                // Dates
                $("#taskCreatedDate").text(task.createdDate);
                $("#taskDueDate").text(task.dueDate);
                let priorityClass = "badge-soft-secondary";
                let priorityIcon = '<i class="ti ti-square me-1"></i>'; // default icon
                switch (task.priorityName) {
                    case "Low":
                        priorityClass = "badge-soft-primary";   // blue
                        break;
                    case "Medium":
                        priorityClass = "badge-soft-success";  // green 
                        break;
                    case "High":
                        priorityClass = "badge-soft-danger";   // red
                        break;
                    default:
                        priorityClass = "badge-soft-secondary"; // fallback grey
                }
                $("#taskPriority")
                    .removeClass()
                    .addClass("badge " + priorityClass + " d-inline-flex align-items-center")
                    .html(priorityIcon + task.priorityName);
                // Status (with badge color)
                let statusClass = "badge-soft-secondary";
                if (task.statusId === 1) statusClass = "badge-soft-warning";
                else if (task.statusId === 2) statusClass = "badge-soft-success";
                else if (task.statusId === 3) statusClass = "badge-soft-info";
                else if (task.statusId === 4) statusClass = "badge-soft-danger";
                $("#taskStatus")
                    .removeClass()
                    .addClass("badge " + statusClass + " d-inline-flex align-items-center")
                    .html('<i class="fas fa-circle fs-6 me-1"></i>' + task.statusName);
                // Tags (convert comma-separated into badges)
                $("#taskTags").empty();
                if (task.tags) {
                    task.tags.split(",").forEach(tag => {
                        $("#taskTags").append(`<span class="badge badge-info me-2">${tag.trim()}</span>`);
                    });
                }
                // Assignees (convert names into avatars or initials)
                $("#taskAssignedTo").empty();
                if (task.assignedTo) {
                    task.assignedTo.split(",").forEach(name => {
                        // Split into [ "Harihara - Human Resources-HR Manager", "/uploads/profiles/harihara.jpg" ]
                        let [info, profile] = name.trim().split('|');
                        let parts = info.split(" - ");   // ["Harihara", "Human Resources-HR Manager"]
                        let deptDesig = parts[1] ? parts[1].split("-") : [];
                        let tooltipContent = `
                         <div><strong>${parts[0]}</strong></div>
                         ${deptDesig[0] ? `<div>- ${deptDesig[0].trim()}</div>` : ""}
                         ${deptDesig[1] ? `<div>- ${deptDesig[1].trim()}</div>` : ""}
                          `;
                        $("#taskAssignedTo").append(`
                        <span class="avatar avatar-rounded bg-light border border-white text-dark"
                          data-bs-toggle="tooltip" data-bs-placement="top"
                         data-bs-html="true"
                          title="${tooltipContent}">
                           ${profile
                                ? `<img src="${profile}" alt="${parts[0]}" class="avatar-img rounded-circle">`
                                : parts[0].charAt(0).toUpperCase()}
                           </span>
                        `);
                    });
                }
                $('[data-bs-toggle="tooltip"]').tooltip({
                    html: true
                });
                // Show modal
                $("#taskDetailsModal").modal("show");
            }
        },
        error: function (err) {
            console.error("Error loading task details:", err);
        }
    });
});
//delete task inside details 
$(document).on("click", ".delete-task", function () {
    var taskId = $(this).data("id");
    $("#delete_modal").data("task-id", taskId).modal("show");
});
// Enable Bootstrap tooltips
$(function () {
    $('[data-bs-toggle="tooltip"]').tooltip({
        html: true
    });
});
//edit task modal Open 
$(document).on("click", ".edit_task", function () {
    let taskId = $(this).data("id");
    $.ajax({
        url: '/Task/GetTaskById',
        type: 'GET',
        data: { taskId: taskId },
        success: function (task) {
            if (task) {
                $("#editTaskId").val(task.taskId);
                $("#titleEdit").val(task.title);
                $("#dateEdit").val(task.dueDate);
                $("#descriptionEdit").val(task.description);
                loadStatus(task.statusId, "statusIdEdit");
                loadProjectsdropdown(task.projectId, "projectIdEdit");
                loadPriorities(task.priorityId, "priorityIdEdit");
                $(`#edit_task input[name=flexRadioDefaultEdit][value='${task.visibility}']`)
                    .prop("checked", true);

                //  Progress handling
                let progressVal = task.progress ?? 0; // fallback to 0 if null/undefined
                $("#progressEdit").val(progressVal);
                $("#progressEditValue").text(progressVal + "%");
                // Tags
                if (task.tags && task.tagId) {
                    let tagNames = task.tags.split(",");       // e.g. "UI, Backend"
                    let tagIds = task.tagId.split(",");       // e.g. "3,7"
                    let tagsArr = tagNames.map((name, i) => ({
                        value: name.trim(),
                        id: tagIds[i]?.trim()
                    }));
                    document.querySelector("#tagsEdit").tagify.removeAllTags();
                    bindTagify("#tagsEdit", tagsWhitelist, tagsArr);
                } else {
                    bindTagify("#tagsEdit", tagsWhitelist, []);
                }
                // ✅ Team Members by Project
                if (task.projectId) {
                    fetch(`/Master/GetTeamMember?projectId=${task.projectId}`)
                        .then(res => res.json())
                        .then(data => {
                            let projectTeams = data.map(t => ({ value: t.name, id: t.id }));

                            if (task.assignedTo && task.teamMemberId) {
                                let memberNames = task.assignedTo.split(",");
                                let memberIds = task.teamMemberId.split(",");
                                let membersArr = memberNames.map((name, i) => ({
                                    value: name.trim(),
                                    id: memberIds[i]?.trim()
                                }));

                                document.querySelector("#teamsEdit").tagify?.removeAllTags();
                                bindTagify("#teamsEdit", projectTeams, membersArr);
                            } else {
                                bindTagify("#teamsEdit", projectTeams, []);
                            }
                        });
                } else {
                    bindTagify("#teamsEdit", [], []);
                }

                // ✅ Finally show modal
                $("#edit_task").modal("show");
            }
        },
        error: function (xhr, status, error) {
            console.error("Error loading task details:", error);
        }
    });
});
function showError(input, message) {
    clearError(input);
    let $input = $(input);
    let $container = $input.closest(".form-group, .mb-3, .input-group, .form-floating");
    if ($container.length) {
        $container.append(`<div class="text-danger error-msg mt-1">${message}</div>`);
    } else {
        $input.after(`<div class="text-danger error-msg mt-1">${message}</div>`);
    }
}
// Clear error properly
function clearError(input) {
    let $input = $(input);
    let $container = $input.closest(".form-group, .mb-3, .input-group, .form-floating");
    if ($container.length) {
        $container.find(".error-msg").remove();
    } else {
        $input.siblings(".error-msg").remove();
    }
}

// Validate Add Form
function validateAddForm() {
    let isValid = true;
    $(".error-msg").remove();
    // Title
    if (!$("#title").val().trim()) {
        showError("#title", "Title is required");
        isValid = false;
    }
    // Description
    if (!$("#descriptionId").val().trim()) {
        showError("#descriptionId", "Description is required");
        isValid = false;
    }
    //due date
    let dueDate = $("#date").val();
    if (!dueDate) {
        showError("#date", "Due date is required");
        isValid = false;
    } else {
        let today = new Date();
        today.setHours(0, 0, 0, 0);
        let selected = parseDate(dueDate);
        if (!selected || isNaN(selected.getTime())) {
            showError("#date", "Invalid date format (dd-mm-yyyy)");
            isValid = false;
        } else {
            selected.setHours(0, 0, 0, 0);
            if (selected < today) {
                showError("#date", "Due date must be today or after today");
                isValid = false;
            }
        }
    }
    // Project
    if (!$("#projectId").val()) {
        showError("#projectId", "Project is required");
        isValid = false;
    }
    //// Project
    //if (!$("#projectId").val()) {
    //    showError("#projectId", "Project is required");
    //    isValid = false;
    //}
    // Team
    if (!getTagifyIds("#teams").length) {
        showError("#teams", "At least one team member is required");
        isValid = false;
    }
    // Tags
    if (!getTagifyIds("#tags").length) {
        showError("#tags", "At least one tag is required");
        isValid = false;
    }
    // Status
    if (!$("#statusId").val()) {
        showError("#statusId", "Status is required");
        isValid = false;
    }
    // Priority
    if (!$("#Priorityid").val()) {
        showError("#Priorityid", "Priority is required");
        isValid = false;
    }
    //visiability
    // Who Can See this Task? (radio)
    //if (!$("input[name='flexRadioDefault']:checked").length) {
    //    showError("#visibility-group", "Please select who can see this task");
    //    isValid = false;
    //}
    // Files
    if (!selectedFiles || selectedFiles.length === 0) {
        showError("#fileInput", "At least one file must be uploaded");
        isValid = false;
    }
    return isValid;
}
// Remove error instantly when user corrects input
$("#title, #descriptionId, #projectId, #statusId, #Priorityid")
    .on("input change blur", function () {
        console.log("Changed:", this.id, $(this).val());
        if ($(this).val().trim() !== "") {
            clearError(this);
        }
    });
function parseDate(input) {
    if (!input) return null;
    let parts = input.split("-");
    if (parts.length !== 3) return null;
    let day = parseInt(parts[0], 10);
    let month = parseInt(parts[1], 10) - 1; // month is 0-based
    let year = parseInt(parts[2], 10);
    return new Date(year, month, day);
}
// Live remove error when user corrects input
// Live validation for Due Date
$(document).on("change blur", "#date", function () {
    let dueDate = $(this).val();
    clearError(this);
    if (!dueDate) {
        showError(this, "Due date is required");
        return;
    }
    let today = new Date();
    today.setHours(0, 0, 0, 0); // remove time
    let selected = parseDate(dueDate);
    if (!selected || isNaN(selected.getTime())) {
        showError(this, "Invalid date format (dd-mm-yyyy)");
        return;
    }
    selected.setHours(0, 0, 0, 0);
    //  Validation
    if (selected < today) {
        showError(this, "Due date must be today or after today");
    }
});
// Files
$("#fileInput").on("change", function () {
    if (this.files && this.files.length > 0) {
        clearError(this);
    }
});
// Tagify (teams, tags)
$("#teams, #tags").on("change", function () {
    if (getTagifyIds("#" + this.id).length > 0) {
        clearError(this);
    }
});


// Add Task Progress
$("#progressAdd").on("input", function () {
    $("#progressAddValue").text($(this).val() + "%");
});

// Edit Task Progress
$("#progressEdit").on("input", function () {
    $("#progressEditValue").text($(this).val() + "%");
});

// When Add Modal opens, reset progress to 0
$(document).on("click","#addtaskbtn", function () {
    $("#progressAdd").val(0);
    $("#progressAddValue").text("0%");
});

$("#addTaskForm").on("submit", function (e) {
    e.preventDefault();
    if (!validateAddForm()) return;
    let formData = new FormData();
    formData.append("Title", $("#title").val());
    formData.append("DueDate", $("#date").val());
    formData.append("ProjectId", $("#projectId").val());
    formData.append("TeamMembers", getTagifyIds("#teams"));
    formData.append("Tags", getTagifyIds("#tags"));
    formData.append("StatusId", $("#statusId").val());
    formData.append("PriorityId", $("#Priorityid").val());
    //  Use value instead of label text
    formData.append("Visibility", $("input[name=flexRadioDefault]:checked").val());
    formData.append("Progress", $("#progressAdd").val());
    formData.append("Description", $("#descriptionId").val());
    // Append files
    selectedFiles.forEach((file) => {
        formData.append("Files", file);
    });
    $.ajax({
        url: '/Task/AddTask',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res.success) {
                alert("Task saved with ID: " + res.taskId);
                location.reload();
            } else {
                alert("Error saving task: " + res.error);
            }
        },
        error: function (xhr, status, error) {
            console.error("AJAX error:", error);
            alert("Something went wrong while saving the task.");
        }
    });
});
function validateEditForm() {
    let isValid = true;
    $(".error-msg").remove();
    // Title
    if (!$("#titleEdit").val().trim()) {
        showError("#titleEdit", "Title is required");
        isValid = false;
    }
    // Description
    if (!$("#descriptionEdit").val().trim()) {
        showError("#descriptionEdit", "Description is required");
        isValid = false;
    }
    // Due Date
    let dueDate = $("#dateEdit").val();
    if (!dueDate) {
        showError("#dateEdit", "Due date is required");
        isValid = false;
    } else {
        let today = new Date();
        today.setHours(0, 0, 0, 0);
        let selected = parseDate(dueDate);
        if (!selected || isNaN(selected.getTime())) {
            showError("#dateEdit", "Invalid date format (dd-mm-yyyy)");
            isValid = false;
        } else {
            selected.setHours(0, 0, 0, 0);
            if (selected < today) {
                showError("#dateEdit", "Due date must be today or after today");
                isValid = false;
            }
        }
    }
    // Project
    if (!$("#projectIdEdit").val()) {
        showError("#projectIdEdit", "Project is required");
        isValid = false;
    }
    // Team
    if (!getTagifyIds("#teamsEdit").length) {
        showError("#teamsEdit", "At least one team member is required");
        isValid = false;
    }
    // Tags
    if (!getTagifyIds("#tagsEdit").length) {
        showError("#tagsEdit", "At least one tag is required");
        isValid = false;
    }
    // Status
    if (!$("#statusIdEdit").val()) {
        showError("#statusIdEdit", "Status is required");
        isValid = false;
    }
    // Priority
    if (!$("#priorityIdEdit").val()) {
        showError("#priorityIdEdit", "Priority is required");
        isValid = false;
    }
    return isValid;
}
$("#titleEdit, #descriptionEdit, #projectIdEdit, #statusIdEdit, #priorityIdEdit")
    .on("input change blur", function () {
        if ($(this).val().trim() !== "") {
            clearError(this);
        }
    });
$(document).on("change blur", "#dateEdit", function () {
    let dueDate = $(this).val();
    clearError(this);
    if (!dueDate) {
        showError(this, "Due date is required");
        return;
    }
    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let selected = parseDate(dueDate);
    if (!selected || isNaN(selected.getTime())) {
        showError(this, "Invalid date format (dd-mm-yyyy)");
        return;
    }
    selected.setHours(0, 0, 0, 0);
    if (selected < today) {
        showError(this, "Due date must be today or after today");
    }
});
$("#tagsEdit, #teamsEdit").on("change", function () {
    if (getTagifyIds("#" + this.id).length > 0) {
        clearError(this);
    }
});
$("#editTaskForm").on("submit", function (e) {
    e.preventDefault();
    if (!validateEditForm()) return;
    let formData = new FormData();
    formData.append("TaskId", $("#editTaskId").val());
    formData.append("Title", $("#titleEdit").val());
    formData.append("DueDate", $("#dateEdit").val());
    formData.append("ProjectId", $("#projectIdEdit").val());
    formData.append("TeamMembers", getTagifyIds("#teamsEdit"));
    formData.append("Tags", getTagifyIds("#tagsEdit"));
    formData.append("StatusId", $("#statusIdEdit").val());
    formData.append("PriorityId", $("#priorityIdEdit").val());
    formData.append("Visibility", $("input[name=flexRadioDefaultEdit]:checked").val());
    formData.append("Progress", $("#progressEdit").val());
    formData.append("Description", $("#descriptionEdit").val());
    $.ajax({
        url: '/Task/UpdateTask',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res.success) {
                alert("Task updated successfully!");
                location.reload();
            } else {
                alert("Error: " + res.message);
            }
        }
    });
});

$(document).on("click", ".delete-task", function () {
    var taskId = $(this).data("id");
    $("#delete_modal").data("task-id", taskId).modal("show"); // store in modal
});

$(document).on("click", "#btnConfirmDelete", function () {
    var taskId = $("#delete_modal").data("task-id");
    $.ajax({
        url: '/Task/DeleteTask',
        type: 'POST',
        data: { taskId: taskId },
        success: function (res) {
            if (res.success) {
                $("#delete_modal").modal("hide");
                // refresh list / remove row from table
                $("#row_" + taskId).remove();
                location.reload();
            } else {
                alert("Failed to delete task!");
            }
        }
    });
});
function loadStatus(selectedValue = null, elementId = "statusId") {
    $.ajax({
        url: '/Master/GetStatus',
        type: 'GET',
        success: function (data) {
            let filteredData = data.slice(0, 4);
            bindDropdown(elementId, filteredData, "statusId", "statusName", selectedValue);
            if (selectedValue) {
                $("#" + elementId).val(selectedValue).trigger("change");
            }
        }

    });
}
function loadProjectsdropdown(selectedValue = null, elementId = "projectId") {
    $.ajax({
        url: '/Master/GetProjects',
        type: 'GET',
        success: function (data) {
            bindDropdown(elementId, data, "id", "name", selectedValue);
            //  only trigger after dropdown is filled
            if (selectedValue) {
                $("#" + elementId).val(selectedValue).trigger("change");
            }
        }

    });
}
function loadPriorities(selectedValue = null, elementId = "Priorityid") {
    $.ajax({
        url: '/Master/GetPriorities',
        type: 'GET',
        success: function (data) {
            bindDropdown(elementId, data, "id", "name", selectedValue);
            if (selectedValue) {
                $("#" + elementId).val(selectedValue).trigger("change");
            }

        }
    });
}
//bind Status
function bindDropdown(elementid, data, valueField, textField, selectedValue = null) {
    var dropdown = $("#" + elementid);
    dropdown.empty();
    dropdown.append('<option value="">Select</option>');
    $.each(data, function (i, item) {
        dropdown.append('<option value="' + item[valueField] + '">' + item[textField] + '</option>');
    });

    if (selectedValue) {
        dropdown.val(selectedValue);
    }
}

function bindTagify(selector, whitelist, prefill = []) {
    let input = document.querySelector(selector);
    if (!input) return;

    if (input.tagify) {
        input.tagify.destroy();
    }

    input.tagify = new Tagify(input, {
        whitelist: whitelist,
        enforceWhitelist: true,
        dropdown: {
            enabled: 1,
            maxItems: 50,
        }
    });

    if (prefill && prefill.length > 0) {
        input.tagify.addTags(prefill);
    }
}

function getTagifyIds(selector) {
    let val = $(selector).val(); // Tagify stores JSON here
    if (!val) return "";

    try {
        let arr = JSON.parse(val);
        return arr.map(x => x.id).join(","); // "4,1,2"
    } catch {
        return "";
    }
}
// Fetch Tags
document.addEventListener("DOMContentLoaded", function () {
    fetch("/Master/GetTags")
        .then(res => res.json())
        .then(data => {
            tagsWhitelist = data.map(t => ({ value: t.name, id: t.id })); // store globally
            bindTagify("#tags", tagsWhitelist);
            bindTagify("#tagsEdit", tagsWhitelist);
        });
});
//  Fetch Team Members
//document.addEventListener("DOMContentLoaded", function () {
//    fetch("/Master/GetTeamMember")
//        .then(res => res.json())
//        .then(data => {
//            teamsWhitelist = data.map(t => ({ value: t.name, id: t.id })); // store globally
//            bindTagify("#teams", teamsWhitelist);
//            bindTagify("#teamsEdit", teamsWhitelist);
//        });
//});
$(document).on("change", "#projectId", function () {
    let projectId = $(this).val();

    if (projectId) {
        fetch(`/Master/GetTeamMember?projectId=${projectId}`)
            .then(res => res.json())
            .then(data => {
                let teamsWhitelist = data.map(t => ({ value: t.name, id: t.id }));
                bindTagify("#teams", teamsWhitelist);
            });
    } else {
        // if project not selected, clear teams
        bindTagify("#teams", []);
    }
});

$(document).on("change", "#projectIdEdit", function () {
    let projectId = $(this).val();

    if (projectId) {
        fetch(`/Master/GetTeamMember?projectId=${projectId}`)
            .then(res => res.json())
            .then(data => {
                let projectTeams = data.map(t => ({ value: t.name, id: t.id }));
                bindTagify("#teamsEdit", projectTeams, []);
            });
    } else {
        bindTagify("#teamsEdit", [], []);
    }
});


