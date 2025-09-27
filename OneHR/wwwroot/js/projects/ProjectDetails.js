
$(document).ready(function () {

    let projectId = new URLSearchParams(window.location.search).get("ProjectId");
    // var projectId = 1; 
    if (projectId) {
        loadProjectDetails(projectId);
    }
    if (projectId) {
        loadTasksDetails(projectId)
    }
    $('#dateEdit').datetimepicker({
        format: 'DD-MM-YYYY',
        useCurrent: false,
        widgetPositioning: {
            horizontal: 'auto',
            vertical: 'bottom'
        },
        icons: {
            time: "ti ti-clock",
            date: "ti ti-calendar",
            up: "ti ti-chevron-up",
            down: "ti ti-chevron-down",
            previous: "ti ti-chevron-left",
            next: "ti ti-chevron-right",
            today: "ti ti-calendar-check",
            clear: "ti ti-trash",
            close: "ti ti-x"
        }
    });
    // Open Add Task Modal
    $("#addtask").on("show.bs.modal", function () {
        loadStatus();
        loadProjectsdropdown();
        loadPriorities();

        if ($(".datetimepicker").length && !$(".datetimepicker").hasClass("initialized")) {
            $(".datetimepicker")
                .addClass("initialized")
                .datetimepicker({
                    format: "DD-MM-YYYY",
                    useCurrent: false,
                    widgetPositioning: {
                        horizontal: "auto",
                        vertical: "bottom"   //  force it to open down
                    },
                    icons: {
                        time: "ti ti-clock",
                        date: "ti ti-calendar",
                        up: "ti ti-chevron-up",
                        down: "ti ti-chevron-down",
                        previous: "ti ti-chevron-left",
                        next: "ti ti-chevron-right",
                        today: "ti ti-calendar-check",
                        clear: "ti ti-trash",
                        close: "ti ti-x"
                    }
                });
        }
    });
    // Edit Project Button
    $("#editProjectBtn").on("click", function () {
        if (projectId) {
            editProjectt(projectId); // this comes from projects.js
        }
    });
});
function loadProjectDetails(projectId) {
    $.ajax({
        url: '/ProjectDetails/GetProjectDetails',
        type: 'GET',
        data: { id: projectId },
        success: function (project) {
            if (!project) {
                alert("Project not found!");
                return;
            }

            let totalTasks = project.totalTasks || 0;
            let completedTasks = project.completedTasks || 0;
            let completionPercent = project.completionPercent || 0;

            // Project Name + Task Board link
            $("#projectName").html(`
                ${project.projectName}
                <a href="../Task/TaskBoard?projectId=${project.projectId}"
                   class="ms-1 text-primary"
                   title="Go to Task Board">
                    <i class="ti ti-arrow-narrow-right"></i>
                </a>
            `);

            // Project ID & task stats
            $("#projectId").text(project.projectId);
            $("#ProjectIdshow").text(project.projectId ? `Project ID : PRO-${project.projectId}` : "");
            //for task count 
            $("#taskCount").text(`${completedTasks} / ${totalTasks}`);
            $("#taskProgressBar")
                .css("width", completionPercent + "%")
                .attr("aria-valuenow", completionPercent);
            $("#taskPercent").text(completionPercent + "% Completed");

            // Project image
            let imageSrc = project.projectImage && project.projectImage.trim() !== ""
                ? project.projectImage
                : "../template/assets/img/social/project-01.svg";
            $("#projectImage").attr("src", imageSrc);
            $("#projectImageLink").attr("href", "../Task/TaskBoard?projectId=" + project.projectId);

            // Meta info
            $("#clientName").text(project.clientName || "-");
            $("#projectCost").text(project.projectTotalCost || "-");
            $("#createdby").text(project.createdByName || "-");

            // Dates (formatted)
            function formatDate(d) {
                if (!d) return "";
                let date = new Date(d);

                let day = String(date.getDate()).padStart(2, "0");
                let month = String(date.getMonth() + 1).padStart(2, "0"); // months are 0-based
                let year = date.getFullYear();

                return `${day}-${month}-${year}`;
            }

            $("#createdDate").text(formatDate(project.createdDate));
            $("#startDate").text(formatDate(project.startDate));
            $("#dueDate").text(formatDate(project.dueDate));

            $("#Description").html(project.description || "-");

            // Priority & Status
            $("#priority").text(project.priorityName || "-");
            $("#projectstatus").html(`<i class="ti ti-point-filled me-1"></i>${project.status || "-"}`);

            // ---- Helper for people containers ----
            function renderPeople(containerId, list, defaultImg = "../template/assets/img/users/default.jpg") {
                let $container = $(containerId).empty();
                if (list) {
                    list.split(",").forEach(item => {
                        let [info, profile] = item.split("|");
                        let [name, department, designation] = (info || "").split(" - ");
                        let tooltip = `${name || ""}\n- ${department || ""}\n- ${designation || ""}`;
                        let imgSrc = profile && profile.trim() !== "" ? profile : defaultImg;

                        $container.append(`
                            <div class="bg-gray-100 p-1 rounded d-flex align-items-center me-2">
                                <a href="#" class="avatar avatar-sm avatar-rounded border border-white flex-shrink-0 me-2"
                                   title="${tooltip}">
                                    <img src="${imgSrc}" alt="${name}">
                                </a>
                                <h6 class="fs-12"><a href="#">${name || "-"}</a></h6>
                            </div>
                        `);
                    });
                }
                $container.append(`
                    <div>
                        <a href="#" class="d-flex align-items-center fs-12">
                            <i class="ti ti-circle-plus me-1"></i>Add New
                        </a>
                    </div>
                `);
            }

            // Render Teams, Leads, Managers
            renderPeople("#teamContainer", project.teamMembersDetails);
            renderPeople("#leadContainer", project.leadDetails);
            renderPeople("#managerContainer", project.managerDetails);
            // Render Tags
            // Render Tags
            // Render Tags directly from SP
            let $tagContainer = $("#tagContainer").empty();
            if (project.tagName && project.tagName.trim() !== "") {
                let tagList = project.tagName.split(",").map(x => x.trim());
                tagList.forEach(tag => {
                    $tagContainer.append(`
            <a href="#" class="badge task-tag bg-info rounded-pill me-2">${tag}</a>
        `);
                });
            } else {
                $tagContainer.append(`<span class="text-muted">No tags</span>`);
            }


        },
        error: function () {
            alert("Error fetching project details.");
        }
    });
}
function loadTasksDetails(projectId) {
    $.ajax({
        url: '/ProjectDetails/GetTasksByProject',
        type: 'GET',
        data: { projectId: projectId },
        success: function (data) {
            let container = $("#taskListContainer");
            container.empty();

            $.each(data, function (i, task) {
                let statusBadge = getStatusBadge(task.statusId);
                let assignedAvatars = getAssignedAvatars(task.assignedToTeams);

                let html = `
					<div class="list-group-item border rounded mb-2 p-2">
						<div class="row align-items-center row-gap-3">
							<div class="col-md-7">
								<div class="todo-inbox-check d-flex align-items-center flex-wrap row-gap-3">
									<span><i class="ti ti-grid-dots me-2"></i></span>
									<div class="form-check form-check-md me-2">
										<input class="form-check-input" type="checkbox">
									</div>
									<span class="me-2 d-flex align-items-center rating-select"><i class="ti ti-star"></i></span>
									<div class="strike-info">
										<h4 class="fs-14">${task.title}</h4>
									</div>
								</div>
							</div>
							<div class="col-md-5">
								<div class="d-flex align-items-center justify-content-md-end flex-wrap row-gap-3">
									${statusBadge}
									<div class="d-flex align-items-center">
										<div class="avatar-list-stacked avatar-group-sm">
											${assignedAvatars}
										</div>
										<div class="dropdown ms-2">
											<a href="javascript:void(0);" class="d-inline-flex align-items-center" data-bs-toggle="dropdown">
												<i class="ti ti-dots-vertical"></i>
											</a>
											<ul class="dropdown-menu dropdown-menu-end p-3">
												<li>
													<a href="javascript:void(0);" class="dropdown-item rounded-1 edit_task"   data-id="${task.taskId}">
														<i class="ti ti-edit me-2"></i>Edit
													</a>
												</li>
												<li>
													<a href="javascript:void(0);" class="dropdown-item rounded-1 delete-task"  data-id="${task.taskId}">
														<i class="ti ti-trash me-2"></i>Delete
													</a>
												</li>
												<li>
													<a href="javascript:void(0);" class="dropdown-item rounded-1 details-task"  data-id="${task.taskId}">
														<i class="ti ti-eye me-2"></i>View
													</a>
												</li>
											</ul>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>`;
                container.append(html);

                 $('[data-bs-toggle="tooltip"]').tooltip({
                html: true
                });

            });

            container.append(`
				<button class="btn bg-primary-transparent border-dashed border-primary w-100 text-start" data-bs-toggle="modal" data-bs-target="#addtask" id="addtaskbtn">
					<i class="ti ti-plus me-2"></i>New task
				</button>`);

            $('[data-bs-toggle="tooltip"]').tooltip({
                html: true
            });
        }

    });
}

function getStatusBadge(statusId) {
    switch (statusId) {
        case 1: // Inprogress
            return `<span class="badge bg-primary d-inline-flex align-items-center me-3">
                        <i class="fas fa-circle fs-6 me-1"></i>Inprogress
                    </span>`;
        case 2: // Completed
            return `<span class="badge bg-success d-inline-flex align-items-center me-3">
                        <i class="fas fa-circle fs-6 me-1"></i>Completed
                    </span>`;
        case 3: // Pending
            return `<span class="badge bg-info d-inline-flex align-items-center me-3">
                        <i class="fas fa-circle fs-6 me-1"></i>Pending
                    </span>`;
        case 4: // Onhold
            return `<span class="badge bg-danger d-inline-flex align-items-center me-3">
                        <i class="fas fa-circle fs-6 me-1"></i>Onhold
                    </span>`;
        default: // Unknown
            return `<span class="badge bg-secondary d-inline-flex align-items-center me-3">
                        <i class="fas fa-circle fs-6 me-1"></i>Unknown
                    </span>`;
    }
}


function getAssignedAvatars(assignedToTeams) {
    if (!assignedToTeams) return '';
    let members = assignedToTeams.split(',');
    let html = '';
    $.each(members, function (i, m) {
        let [info, profile] = m.trim().split('|');
        let parts = info.split(" - ");   // ["Harihara", "Human Resources-HR Manager"]
        let deptDesig = parts[1] ? parts[1].split("-") : [];

        let tooltipContent = `
<div><strong>${parts[0]}</strong></div>
${deptDesig[0] ? `<div>- ${deptDesig[0].trim()}</div>` : ""}
${deptDesig[1] ? `<div>- ${deptDesig[1].trim()}</div>` : ""}
`;

        html += `
<span class="avatar avatar-rounded bg-light border border-white text-dark"
	data-bs-toggle="tooltip"
	data-bs-placement="top"
	data-bs-html="true"
	title="${tooltipContent}">
	${profile
                ? `<img src="${profile}" alt="${parts[0]}" class="avatar-img rounded-circle">`
                : parts[0].charAt(0).toUpperCase()}
</span>`;
    });
    return html;

}

//$(document).on("click", ".details-task", function () {
//    let taskId = $(this).data("id");
//    $.ajax({
//        url: '/Task/GetTaskDeatilsById',   // ✅ Your controller endpoint
//        type: 'GET',
//        data: { taskId: taskId },
//        success: function (task) {
//            if (task) {
//                // Set task ID on trash icon for deletion
//                $(".delete-task").data("id", task.taskId);
//                // Title & description
//                $("#taskTitle").text(task.title);
//                $("#taskDescription").text(task.description);
//                // Dates
//                $("#taskCreatedDate").text(task.createdDate);
//                $("#taskDueDate").text(task.dueDate);
//                let priorityClass = "badge-soft-secondary";
//                let priorityIcon = '<i class="ti ti-square me-1"></i>'; // default icon
//                switch (task.priorityName) {
//                    case "Low":
//                        priorityClass = "badge-soft-primary";   // blue
//                        break;
//                    case "Medium":
//                        priorityClass = "badge-soft-success";  // green
//                        break;
//                    case "High":
//                        priorityClass = "badge-soft-danger";   // red
//                        break;
//                    default:
//                        priorityClass = "badge-soft-secondary"; // fallback grey
//                }
//                $("#taskPriority")
//                    .removeClass()
//                    .addClass("badge " + priorityClass + " d-inline-flex align-items-center")
//                    .html(priorityIcon + task.priorityName);
//                // Status (with badge color)
//                let statusClass = "badge-soft-secondary";
//                if (task.statusId === 1) statusClass = "badge-soft-warning";
//                else if (task.statusId === 2) statusClass = "badge-soft-success";
//                else if (task.statusId === 3) statusClass = "badge-soft-info";
//                else if (task.statusId === 4) statusClass = "badge-soft-danger";
//                $("#taskStatus")
//                    .removeClass()
//                    .addClass("badge " + statusClass + " d-inline-flex align-items-center")
//                    .html('<i class="fas fa-circle fs-6 me-1"></i>' + task.statusName);
//                // Tags (convert comma-separated into badges)
//                $("#taskTags").empty();
//                if (task.tags) {
//                    task.tags.split(",").forEach(tag => {
//                        $("#taskTags").append(`<span class="badge badge-info me-2">${tag.trim()}</span>`);
//                    });
//                }
//                // Assignees (convert names into avatars or initials)
//                $("#taskAssignedTo").empty();
//                if (task.assignedTo) {
//                    task.assignedTo.split(",").forEach(name => {
//                        // Split into [ "Harihara - Human Resources-HR Manager", "/uploads/profiles/harihara.jpg" ]
//                        let [info, profile] = name.trim().split('|');
//                        let parts = info.split(" - ");   // ["Harihara", "Human Resources-HR Manager"]
//                        let deptDesig = parts[1] ? parts[1].split("-") : [];
//                        let tooltipContent = `
//						 <div><strong>${parts[0]}</strong></div>
//						 ${deptDesig[0] ? `<div>- ${deptDesig[0].trim()}</div>` : ""}
//						 ${deptDesig[1] ? `<div>- ${deptDesig[1].trim()}</div>` : ""}
//						  `;
//                        $("#taskAssignedTo").append(`
//						<span class="avatar avatar-rounded bg-light border border-white text-dark"
//						  data-bs-toggle="tooltip" data-bs-placement="top"
//						 data-bs-html="true"
//						  title="${tooltipContent}">
//						   ${profile
//                                ? `<img src="${profile}" alt="${parts[0]}" class="avatar-img rounded-circle">`
//                                : parts[0].charAt(0).toUpperCase()}
//						   </span>
//						`);
//                    });
//                }
//                $('[data-bs-toggle="tooltip"]').tooltip({
//                    html: true
//                });
//                // Show modal
//                $("#taskDetailsModal").modal("show");
//            }
//        },
//        error: function (err) {
//            console.error("Error loading task details:", err);
//        }
//    });
//});



