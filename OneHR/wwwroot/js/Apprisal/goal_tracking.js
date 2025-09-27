
$(document).ready(function () {
 
    loadGoalTracking();
    loadgoal();

    attachGoalValidationHandlers();

    $("#addGoalForm, #editGoalForm").on("submit", function (e) {
        e.preventDefault();
        if (validateGoalForm(this.id)) {
            let action = this.id === "addGoalForm" ? "INSERT" : "UPDATE";
            saveGoalTracking(action);
        }
    });

    // Edit
    $(document).on("click", ".edit-goal", function () {
        openEditGoalModal($(this).data("id"));
    });

    // Delete
    $(document).on("click", ".delete-goal", function () {
        deleteGoalTracking($(this).data("id"));
    });

    // Reset Add/Edit modals on close
    $("#add_goal, #edit_goal").on("hidden.bs.modal", function () {
        let $form = $(this).find("form");
        $form[0].reset();
        clearGoalFormErrors($form);

        // Reset progress sliders when modal closes
        $("#progressAdd, #progressEdit").val(0);
        $("#progressAddValue, #progressEditValue").text("0%");
    });

    // Slider input events
    $("#progressAdd").on("input", function () {
        $("#progressAddValue").text($(this).val() + "%");
    });
    $("#progressEdit").on("input", function () {
        $("#progressEditValue").text($(this).val() + "%");
    });

  
});

function loadgoal() {
    $.get('/Master/GetGoalType', function (data) {
        bindDropdown("GoalTypeAddDropdown", data, "id", "goalName");
        bindDropdown("GoalTypeEditDropdown", data, "id", "goalName");
    });
}

function bindDropdown(elementId, data, valueField, textField) {
    let $dropdown = $("#" + elementId);
    $dropdown.empty();
    $dropdown.append($("<option />").val("").text("-- Select --"));
    $.each(data, function (i, item) {
        $dropdown.append($("<option />").val(item[valueField]).text(item[textField]));
    });
}


// ================== LOAD ================== //

let allGoalTrackings = [];
function loadGoalTracking(sortBy = "ASCENDING", statusFilter = null) {
    $.getJSON("/Apprisal/FetchGoalTracking", { sortBy }, function (response) {
        allGoalTrackings = response.data || [];

        let table = $("#goalTrackingTable").DataTable();
        table.clear();

        // Filter
        let filteredGoals = statusFilter === null
            ? allGoalTrackings
            : allGoalTrackings.filter((g) => g.isActive === (statusFilter === 1));

        if (filteredGoals.length) {
            let count = 1; // Move outside the loop
            filteredGoals.forEach((goal) => {
                let statusBadge = goal.isActive
                    ? `<span class="badge badge-success d-inline-flex align-items-center badge-xs">
                            <i class="ti ti-point-filled me-1"></i>Active
                       </span>`
                    : `<span class="badge badge-danger d-inline-flex align-items-center badge-xs">
                            <i class="ti ti-alert-circle me-1"></i>Inactive
                       </span>`;

                let progressPercent = goal.progress || 0;
                table.row.add([
                    count++,                  
                    goal.goalName || "",
                    goal.subject || "",
                    goal.targetAchievement || "",
                    goal.name || "",
                    goal.startDate ? moment(goal.startDate).format("DD MMM YYYY") : "",
                    goal.endDate ? moment(goal.endDate).format("DD MMM YYYY") : "",
                    goal.description || "",
                    statusBadge,
                    `<span class="fs-12 mb-1">Completed ${progressPercent}%</span>
                      <div class="progress" style="width:87px; height:5px;">
                         <div class="progress-bar bg-primary" style="width:${progressPercent}%"></div>
                      </div>`,
                    `<div class="action-icon d-inline-flex">
                        <a href="javascript:void(0);" class="me-2 edit-goal" data-id="${goal.id}" data-bs-toggle="modal" data-bs-target="#edit_goal">
                            <i class="ti ti-edit"></i>
                        </a>
                        <a href="javascript:void(0);" class="delete-goal" data-id="${goal.id}" data-bs-toggle="modal" data-bs-target="#delete_modal">
                            <i class="ti ti-trash"></i>
                        </a>
                    </div>`
                ]);
            });
        } else {
            table.row.add([
                'No records found', '', '', '', '', '', '', '', '', '', ''
            ]);
        }

        table.draw();


        // ===== GRID VIEW =====
        let gridContainer = $("#goalTrackingGridView");
        gridContainer.empty();

        if (filteredGoals.length) {
            let row = $('<div class="row g-4 p-3"></div>'); // Bootstrap row with spacing

            filteredGoals.forEach(goal => {
                let statusBadge = goal.isActive
                    ? `<span class="badge bg-success fw-semibold">Active</span>`
                    : `<span class="badge bg-danger fw-semibold">Inactive</span>`;

                let progressPercent = goal.progress || 0;

                let card = `
        <div class="col-12 col-sm-6 col-md-4 col-lg-3">
            <div class="card h-100 shadow-sm border-0 position-relative overflow-hidden">

                <!-- Top Right Dropdown -->
                <div class="position-absolute top-2 end-2 zindex-1">
                    <div class="dropdown">
                        <button class="btn btn-sm btn-light rounded-circle p-1" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                            <i class="ti ti-dots-vertical"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end p-2 shadow-sm">
                            <li>
                                <a href="javascript:void(0);" class="dropdown-item edit-goal" data-id="${goal.id}">
                                    <i class="ti ti-edit me-1"></i> Edit
                                </a>
                            </li>
                            <li>
                                <a href="javascript:void(0);" class="dropdown-item delete-goal" data-id="${goal.id}">
                                    <i class="ti ti-trash me-1"></i> Delete
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                <!-- Card Body -->
                <div class="card-body d-flex flex-column text-center pt-5">

                    <!-- Title -->
                    <h5 class="fw-semibold mb-1 text-truncate">${goal.goalName}</h5>
                    <span class="badge bg-pink-transparent fs-10 fw-medium">${goal.subject || "No Subject"}</span>

                    <!-- Details -->
                    <div class="text-start small text-muted mb-3">
                    <p class="mb-1"><strong>Created By:</strong> ${goal.name || "-"}</p> 
                        <p class="mb-1"><strong>Target:</strong> ${goal.targetAchievement || "-"}</p>
                        <p class="mb-1"><strong>Start:</strong> ${goal.startDate ? moment(goal.startDate).format("DD-MM-YYYY") : "-"}</p>
                        <p class="mb-1"><strong>End:</strong> ${goal.endDate ? moment(goal.endDate).format("DD-MM-YYYY") : "-"}</p>
                        <p class="mb-0"><strong>Description:</strong> ${goal.description || ""}</p>

                    </div>

                    <!-- Progress -->
                    <div class="mb-3">
                        <span class="fs-12">Completed ${progressPercent}%</span>
                        <div class="progress mt-1" style="height:5px;">
                            <div class="progress-bar bg-primary" style="width:${progressPercent}%"></div>
                        </div>
                    </div>

                    <!-- Status -->
                    <div class="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
                        ${statusBadge}
                       
                    </div>
                </div>
            </div>
        </div>`;

                row.append(card);
            });

            gridContainer.append(row);

        } else {
            gridContainer.append('<div class="col-12 text-center py-5 text-muted">No records found</div>');
        }

    });
}



// ================== SAVE ================== //
function saveGoalTracking(action) {
    let formId = action === "INSERT" ? "#addGoalForm" : "#editGoalForm";

    // without relying on 'name' for progress 
    let formData = $(formId).serializeArray();

    // Manually add Progress value
    let progressId = action === "INSERT" ? "#progressAdd" : "#progressEdit";
    let progressValue = $(progressId).val() || 0;
    formData.push({ name: "Progress", value: progressValue });

    // Add action
   // formData.push({ name: "Action", value: action });
    formData.push({ name: "Action", value: "INSERT" });
    $.post("/Apprisal/SaveGoalTracking", formData, function (res) {
        if (res.success) {
            $(action === "INSERT" ? "#add_goal" : "#edit_goal")
                .modal("hide")
                .one("hidden.bs.modal", function () {
                    Swal.fire("Success", res.message, "success");
                    loadGoalTracking(); 
                });
        } else {
            Swal.fire("Error", res.message, "error");
        }
    });
}



// ================== EDIT ================== //
function openEditGoalModal(id) {
    let goal = allGoalTrackings.find(g => g.id === id);
    if (!goal) return;

    $("#GoalIdEdit").val(goal.id);
    // Populate GoalType dropdown first
    $.get('/Master/GetGoalType', function (data) {
        bindDropdown("GoalTypeEditDropdown", data, "id", "goalName");

        // Now set the selected value
        $("#GoalTypeEditDropdown").val(goal.goalTypeId);
    });
    $("#SubjectEdit").val(goal.subject);
    $("#TargetAchievementEdit").val(goal.targetAchievement);
    $("#StartDateEdit").val(moment(goal.startDate).format("YYYY-MM-DD"));
    $("#EndDateEdit").val(moment(goal.endDate).format("YYYY-MM-DD"));
    $("#DescriptionEdit").val(goal.description);
    $("#StatusEdit").val(goal.status);

    let progressValue = goal.progress || 0;
    $("#ProgressEdit").val(progressValue);
    $("#progressEditValue").text(progressValue + "%"); // update display span

    $("#edit_goal").modal("show");
}


// ================== DELETE ================== //
function deleteGoalTracking(id) {
    Swal.fire({
        title: "Are you sure?",
        text: "This goal will be marked as Inactive.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete it!",
    }).then((result) => {
        if (result.isConfirmed) {
            $.post(
                "/Apprisal/SaveGoalTracking",
                { Id: id, Action: "DELETE" },
                function (res) {
                    if (res.success) {
                        Swal.fire("Deleted", res.message, "success");
                        loadGoalTracking();
                    } else {
                        Swal.fire("Error", res.message, "error");
                    }
                }
            );
        }
    });
}




// ===== View toggle =====
$("#listViewBtn").click(function () {
    $(".custom-datatable-filter").show();
    $("#goalTrackingGridView").hide();
    $(this).addClass("bg-primary text-white");
    $("#gridViewBtn").removeClass("bg-primary text-white");
});

$("#gridViewBtn").click(function () {
    $(".custom-datatable-filter").hide();
    $("#goalTrackingGridView").show();
    $(this).addClass("bg-primary text-white");
    $("#listViewBtn").removeClass("bg-primary text-white");
});

// ===== Status Filter =====

$(".status-dropdown .filter-status").on("click", function () {
    let statusVal = $(this).data("status"); // "" / 1 / 0
    let status = statusVal === "" ? null : parseInt(statusVal);

    $(".status-dropdown .dropdown-toggle")
        .text($(this).text())
        .data("status", status);

    let sortBy = $(".sort-dropdown .dropdown-toggle").data("value") || "ASCENDING";
    loadGoalTracking(sortBy, status);
});
// ===== Sort Filter =====
$(".sort-dropdown .dropdown-item").on("click", function () {
    let selectedSort = $(this).data("value");
    $(".sort-dropdown .dropdown-toggle")
        .text("Sort By : " + $(this).text())
        .data("value", selectedSort);

    let status = $(".status-dropdown .dropdown-toggle").data("status") || null;
    loadGoalTracking(selectedSort, status);
});
// ================== VALIDATION ================== //
function validateGoalForm(formId) {
    let isValid = true;

    let selectors =
        formId === "addGoalForm"
            ? ["#GoalTypeAddDropdown", "#SubjectAdd", "#TargetAchievementAdd", "#StartDateAdd", "#EndDateAdd", "#DescriptionAdd", "#StatusAdd"]
            : ["#GoalTypeEditDropdown", "#SubjectEdit", "#TargetAchievementEdit", "#StartDateEdit", "#EndDateEdit", "#DescriptionEdit", "#StatusEdit"];

    selectors.forEach(function (id) {
        let $el = $(id);
        if (!$el.val() || !$el.val().trim()) {
            showGoalError($el, "This field is required");
            isValid = false;
        } else clearGoalError($el);
    });

    return isValid;
}

function attachGoalValidationHandlers() {
    $("#addGoalForm input, #addGoalForm select, #addGoalForm textarea," +
        "#editGoalForm input, #editGoalForm select, #editGoalForm textarea")
        .on("input change blur", function () {
            if ($(this).val() && $(this).val().trim() !== "") {
                clearGoalError($(this));
            }
        });
}

function showGoalError($el, msg) {
    clearGoalError($el);
    $el.addClass("is-invalid");
    $el.after(`<span class="text-danger error-msg">${msg}</span>`);
}

function clearGoalError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}

function clearGoalFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
}

// ================== EXPORT ================== //
var ExportUtils = {
    today: function () {
        let d = new Date();
        return (
            String(d.getDate()).padStart(2, "0") +
            "-" +
            String(d.getMonth() + 1).padStart(2, "0") +
            "-" +
            d.getFullYear()
        );
    },

    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        let doc = new jsPDF();
        let table = document.getElementById(tableId);

        doc.setFontSize(14);
        doc.text("Goal Tracking Report", 15, 15);
        doc.setFontSize(11);
        doc.text("Date: " + this.today(), 15, 20);  


        let headerCells = table.querySelectorAll("thead th");
        let headers = [];
        for (let i = 0; i < headerCells.length - 1; i++) {
            headers.push(headerCells[i].innerText);
        }

        let rows = table.querySelectorAll("tbody tr");
        let data = [];
        for (let i = 0; i < rows.length; i++) {
            let rowData = [];
            let cells = rows[i].querySelectorAll("td");
            for (let j = 0; j < cells.length - 1; j++) {
                rowData.push(cells[j].innerText);
            }
            data.push(rowData);
        }

        doc.autoTable({
            head: [headers],
            body: data,
            startY: 35,
            theme: "grid",
            styles: { fontSize: 9, cellPadding: 2 },   // smaller text
            margin: { left: 10, right: 10 },
        });

        doc.save(tableId + "_" + this.today() + ".pdf");
    },

    exportTableToExcel: function (tableId) {
        let table = document.getElementById(tableId).cloneNode(true);

        for (let i = 0; i < table.rows.length; i++) {
            table.rows[i].deleteCell(-1);
        }

        let html = table.outerHTML;
        let a = document.createElement("a");
        a.href = "data:application/vnd.ms-excel," + encodeURIComponent(html);
        a.download = tableId + "_" + this.today() + ".xls";
        a.click();
    },
};
