$(document).ready(function () {
    $(".datatable").DataTable();
    loadGoalTypes();
    attachGoalValidationHandlers();

    $("#addGoalTypeForm, #editGoalTypeForm").on("submit", function (e) {
        e.preventDefault();
        if (validateGoalTypeForm(this.id)) {
            let action = this.id === "addGoalTypeForm" ? "INSERT" : "UPDATE";
            saveGoalType(action); // your existing save function
        }
    });
    // Open Edit Modal
    $(document).on('click', '.edit-goal', function () {
        openEditGoalModal($(this).data('id'));
    });

    // Delete Goal Type
    $(document).on('click', '.delete-goal', function () {
        deleteGoalType($(this).data('id'));
    });

    // Reset forms on modal close
    $('#add_goal_type, #edit_goal_type').on('hidden.bs.modal', function () {
        let $form = $(this).find('form');
        $form[0].reset();
        clearGoalFormErrors($form);
    });
});


// ====== Status Filter ======
$(".status-dropdown .filter-status").on("click", function () {
    let statusVal = $(this).data("status"); // "" / 1 / 0
    let status = statusVal === "" ? null : parseInt(statusVal);

    $(".status-dropdown .dropdown-toggle")
        .text($(this).text())
        .data("status", status);

    let sortBy = $(".sort-dropdown .dropdown-toggle").data("value") || "ASCENDING";
    loadGoalTypes(sortBy, status);
});

// ====== Sort Filter ======
$(".sort-dropdown .dropdown-item").on("click", function () {
    let selectedSort = $(this).data("value");
    $(".sort-dropdown .dropdown-toggle")
        .text("Sort By : " + $(this).text())
        .data("value", selectedSort);

    let status = $(".status-dropdown .dropdown-toggle").data("status") || null;
    loadGoalTypes(selectedSort, status);
});

// ===== View toggle =====

$("#listViewBtn").click(function () {
    $("#goaltypeListView").show();
    $("#goaltypeGridView").hide();
    $(this).addClass("bg-primary text-white");
    $("#gridViewBtn").removeClass("bg-primary text-white");
});

$("#gridViewBtn").click(function () {
    $("#goaltypeListView").hide();
    $("#goaltypeGridView").show();
    $(this).addClass("bg-primary text-white");
    $("#listViewBtn").removeClass("bg-primary text-white");
});



let allGoalTypes = [];

function loadGoalTypes(sortBy = "ASCENDING", statusFilter = null) {
    $.getJSON('/Apprisal/FetchGoalTypes', { sortBy }, function (goalTypes) {
        allGoalTypes = goalTypes || [];

        let table = $(".datatable").DataTable();
        table.clear();

        // Apply status filter if provided (match boolean)
        let filteredGoals = statusFilter === null
            ? allGoalTypes
            : allGoalTypes.filter(g => g.isActive === (statusFilter === 1));

        if (filteredGoals.length) {
            let count = 1; // serial number outside loop
            filteredGoals.forEach(goal => {
                let statusBadge = goal.isActive
                    ? `<span class="badge badge-success d-inline-flex align-items-center badge-xs">
                        <i class="ti ti-point-filled me-1"></i>Active
                      </span>`
                    : `<span class="badge badge-danger d-inline-flex align-items-center badge-xs">
                        <i class="ti ti-alert-circle me-1"></i>Inactive
                      </span>`;

                table.row.add([
                    count++,              // Serial number
                    goal.goalName || "",
                    goal.goalDesc || "",
                    statusBadge,
                    `<div class="action-icon d-inline-flex">
                        <a href="javascript:void(0);" class="me-2 edit-goal" data-id="${goal.id}" data-bs-toggle="modal" data-bs-target="#edit_goal_type">
                            <i class="ti ti-edit"></i>
                        </a>
                        <a href="javascript:void(0);" class="delete-goal" data-id="${goal.id}" data-bs-toggle="modal" data-bs-target="#delete_modal">
                            <i class="ti ti-trash"></i>
                        </a>
                     </div>`
                ]);
            });
        } else {
            // Add empty row with same number of columns
            table.row.add(['', 'No records found', '', '', '']);
        }

        table.draw();

        // ======= GRID VIEW =======
        let gridContainer = $("#goaltypeGridView");
        gridContainer.empty(); // Clear existing grid

        if (filteredGoals.length) {
            let row = $('<div class="row g-4"></div>'); // Bootstrap row with spacing

            filteredGoals.forEach(goal => {
                let statusBadge = goal.isActive
                    ? `<span class="badge bg-success fw-semibold">Active</span>`
                    : `<span class="badge bg-danger fw-semibold">Inactive</span>`;

                let card = `
            <div class="col-sm-6 col-md-4 col-lg-3">
                <div class="card h-100 shadow-sm border-0 rounded-3 hover-shadow">
                    <div class="card-body d-flex flex-column justify-content-between">
                        <div>
                            <h5 class="card-title fw-bold mb-2 text-truncate">${goal.goalName}</h5>
                            <p class="card-text text-muted" style="white-space: pre-wrap; overflow: hidden; text-overflow: ellipsis; max-height: 4.5em;">
                                ${goal.goalDesc || ""}
                            </p>
                        </div>
                        <div class="d-flex justify-content-between align-items-center mt-3">
                            ${statusBadge}
                            <div>
                                <a href="javascript:void(0);" class="text-primary me-2 edit-goal" data-id="${goal.id}" data-bs-toggle="modal" data-bs-target="#edit_goal_type" title="Edit">
                                    <i class="ti ti-edit"></i>
                                </a>
                                <a href="javascript:void(0);" class="text-danger delete-goal" data-id="${goal.id}" data-bs-toggle="modal" data-bs-target="#delete_modal" title="Delete">
                                    <i class="ti ti-trash"></i>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
                row.append(card);
            });

            gridContainer.append(row);

        } else {
            gridContainer.append('<div class="col-12 text-center py-5 text-muted">No records found</div>');
        }



    });
}


// Save Goal Type (Add / Edit)
function saveGoalType(action) {
    let formId = action === "INSERT" ? "#addGoalTypeForm" : "#editGoalTypeForm";
    let formData = $(formId).serializeArray();
    formData.push({ name: "Action", value: action });

    $.post('/Apprisal/SaveGoalType', formData, function (res) {
        if (res.success) {
            $(action === "INSERT" ? "#add_goal_type" : "#edit_goal_type").modal("hide").one('hidden.bs.modal', function () {
                Swal.fire("Success", res.message, "success");
                loadGoalTypes(); // Reload table
            });
        } else {
            Swal.fire("Error", res.message, "error");
        }
    });
}

// Open Edit Modal
function openEditGoalModal(id) {
    $.getJSON('/Apprisal/FetchGoalTypes', { id: id }, function (data) {
        if (!data || data.length === 0) return;
        let goal = data[0];
        let $form = $("#editGoalTypeForm")[0];
        $form.reset();

        $("#GoalIdEdit").val(goal.id);
        $("#GoalNameEdit").val(goal.goalName);
        $("#GoalDescEdit").val(goal.goalDesc);
        $("#StatusEdit").val(goal.status);

        $("#edit_goal_type").modal("show");
    });
}

// Delete Goal Type
function deleteGoalType(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "This goal type will be marked as Inactive.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
        if (result.isConfirmed) {
            $.post('/Apprisal/SaveGoalType', { Id: id, Action: "DELETE" }, function (res) {
                if (res.success) {
                    Swal.fire("Deleted", res.message, "success");
                    loadGoalTypes(); // Reload table
                } else {
                    Swal.fire("Error", res.message, "error");
                }
            });
        }
    });
}

// ================== Validation ================== //
function validateGoalTypeForm(formId) {
    let isValid = true;

    let selectors = formId === "addGoalTypeForm"
        ? ["#GoalNameAdd", "#GoalDescAdd", "#StatusAdd"]
        : ["#GoalNameEdit", "#GoalDescEdit", "#StatusEdit"];

    selectors.forEach(function (id) {
        let $el = $(id);
        if (!$el.val() || !$el.val().trim()) {
            showGoalError($el, "This field is required");
            isValid = false;
        } else clearGoalError($el);
    });

    return isValid;
}

// Attach input/change handlers to clear errors dynamically
function attachGoalValidationHandlers() {
    $("#GoalNameAdd,#GoalDescAdd,#StatusAdd," +
        "#GoalNameEdit,#GoalDescEdit,#StatusEdit")
        .on("input change blur", function () {
            if ($(this).val() && $(this).val().trim() !== "") {
                clearGoalError($(this));
            }
        });
}

// Show error for a single element
function showGoalError($el, msg) {
    clearGoalError($el);
    $el.addClass("is-invalid");
    $el.after(`<span class="text-danger error-msg">${msg}</span>`);
}

// Clear error for a single element
function clearGoalError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}

// Clear all errors in a form
function clearGoalFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
}

//Pdf and Excel
var ExportUtils = {
    today: function () {
        let d = new Date();
        let day = String(d.getDate()).padStart(2, '0');
        let month = String(d.getMonth() + 1).padStart(2, '0');
        let year = d.getFullYear();
        return day + "-" + month + "-" + year;
    },

    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        let doc = new jsPDF();
        let table = document.getElementById(tableId);

        // --- Report Header ---
        doc.setFontSize(14);
        doc.text("GoalType Report", 15, 15);   // Title
        doc.setFontSize(11);
        doc.text("Date: " + this.today(), 15, 25); // Date below title

        // --- Get Table Headers (skip last column) ---
        let headerCells = table.querySelectorAll("thead th");
        let headers = [];
        for (let i = 0; i < headerCells.length - 1; i++) {
            headers.push(headerCells[i].innerText);
        }

        // --- Get Table Data (skip last column) ---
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

        // --- Draw Table ---
        doc.autoTable({
            head: [headers],
            body: data,
            startY: 35,
            theme: "grid",
            styles: { fontSize: 9, cellPadding: 2 },   // smaller text
            margin: { left: 10, right: 10 },
        });

        // --- Save PDF ---
        doc.save(tableId + "_" + this.today() + ".pdf");
    },

    exportTableToExcel: function (tableId) {
        let table = document.getElementById(tableId).cloneNode(true);

        // Remove last column from all rows
        for (let i = 0; i < table.rows.length; i++) {
            table.rows[i].deleteCell(-1);
        }

        // Export as Excel
        let html = table.outerHTML;
        let a = document.createElement("a");
        a.href = 'data:application/vnd.ms-excel,' + encodeURIComponent(html);
        a.download = tableId + "_" + this.today() + ".xls";
        a.click();
    }
};
