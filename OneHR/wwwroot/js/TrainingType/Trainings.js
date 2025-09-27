$(function () {
    loadTrainingTypes();
    loadTrainers();
    loadEmployees();
    attachTrainingValidationHandlers();
    //saveTraining();
    // Initialize DataTable
    if ($.fn.DataTable.isDataTable('#TrainingsTable')) {
        $('#TrainingsTable').DataTable().destroy();
    }

    $('#TrainingsTable').DataTable({
        paging: true,
        ordering: true,
        order: [],
        language: {
            lengthMenu: "Row Per Page _MENU_ Entries",
            search: "",
            searchPlaceholder: "Search..."
        }
    });

    // Add Training
    $("#addTrainingForm").submit(function (e) {
        e.preventDefault();
        if (!validateTrainingForm("addTrainingForm")) return;
        saveTraining("INSERT");
    });

    // Edit Training
    $("#editTrainingForm").submit(function (e) {
        e.preventDefault();
        if (!validateTrainingForm("editTrainingForm")) return;
        saveTraining("UPDATE");
    });

    // Delete Training
    $(document).on("click", ".delete-training-btn", function () {
        let id = $(this).data("id");
        deleteTraining(id);
    });

    // Edit button click
    $(document).on("click", ".edit-training-btn", function () {
        let id = $(this).data("id");
        openEditTrainingModal(id);
    });

    // Reset forms on modal close
    $('#add_training, #edit_training').on('hidden.bs.modal', function () {
        let $form = $(this).find('form');
        $form[0].reset();
        clearTrainingFormErrors($form);
    });
});


// Hide grid view by default (table visible)

$('#trainerGridViewContainer').hide();

// List View Button

$('#listViewBtn').click(function () {

    $('#TrainingsTable').closest('.custom-datatable-filter.table-responsive').show();
    $('#trainingsGridViewContainer').hide();
    $(this).addClass('bg-primary text-white');
    $('#gridViewBtn').removeClass('bg-primary text-white');

});

// Grid View Button

$('#gridViewBtn').click(function () { 
    $('#TrainingsTable').closest('.custom-datatable-filter.table-responsive').hide();  
    $('#trainingsGridViewContainer').show(); 
    $(this).addClass('bg-primary text-white'); 
    $('#listViewBtn').removeClass('bg-primary text-white');

});




// ================== Dropdown Loaders ================== //
function loadTrainingTypes() {
    $.get('/Master/GetTrainingType', function (data) {
        bindDropdown("TrainingTypeAddDropdown", data, "id", "trainingTypeName");
        bindDropdown("TrainingTypeEditDropdown", data, "id", "trainingTypeName");
    });
}

function loadTrainers() {
    $.get('/Master/GetTrainerIdName', function (data) {
        bindDropdown("TrainerAddDropdown", data, "id", "name");
        bindDropdown("TrainerEditDropdown", data, "id", "name");
    });
}

function loadEmployees() {
    $.get('/Master/GetEmployeeIdName', function (data) {
        bindDropdown("EmployeeAddDropdown", data, "id", "name");
        bindDropdown("EmployeeEditDropdown", data, "id", "name");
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

// ================== Save Training ================== //
function saveTraining(action) {
    let formId = action === "INSERT" ? "#addTrainingForm" : "#editTrainingForm";
    let formData = $(formId).serializeArray();
    formData.push({ name: "Action", value: action });

    $.ajax({
        url: '/Training/SaveTraining',
        type: 'POST',
        data: formData,
        success: function (res) {
            if (res.success) {
                $(action === "INSERT" ? "#add_training" : "#edit_training").modal("hide");
                $(action === "INSERT" ? "#add_training" : "#edit_training").one('hidden.bs.modal', function () {
                    Swal.fire("Success", res.message, "success").then(() => location.reload());
                });
            } else {
                Swal.fire("Error", res.message, "error");
            }
        },
        error: function () {
            Swal.fire("Error", "Something went wrong", "error");
        }
    });
}


function openEditTrainingModal(id) {
    let $form = $("#editTrainingForm");
    $form[0].reset();

    $.get('/Training/GetTraining', { id: id }, function (training) {
        if (!training) return;

        // Load dropdowns and set selected values AFTER they are bound
        $.when(
            $.get('/Master/GetTrainingType', function (data) {
                bindDropdown("TrainingTypeEditDropdown", data, "id", "trainingTypeName");
                $("#TrainingTypeEditDropdown").val(training.trainingTypeId);
            }),
            $.get('/Master/GetTrainerIdName', function (data) {
                bindDropdown("TrainerEditDropdown", data, "id", "name");
                $("#TrainerEditDropdown").val(training.trainerId);
            }),
            $.get('/Master/GetEmployeeIdName', function (data) {
                bindDropdown("EmployeeEditDropdown", data, "id", "name");
                $("#EmployeeEditDropdown").val(training.employeeId);
            })
        ).then(function () {
            // Fill rest of the form
            $form.find("#TrainingIdEdit").val(training.id);
            $form.find("#TrainingCostEdit").val(training.trainingCost);
            $form.find("#StartDateEdit").val(training.startDate ? training.startDate.split('T')[0] : "");
            $form.find("#EndDateEdit").val(training.endDate ? training.endDate.split('T')[0] : "");
            $form.find("#DescriptionEdit").val(training.description);
            $form.find("#StatusEdit").val(training.status);

            $("#edit_training").modal("show");
        });
    });
}


// ================== Delete Training ================== //
function deleteTraining(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "This training will be marked as Inactive.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
        if (result.isConfirmed) {
            $.post('/Training/SaveTraining', { id: id, Action: "DELETE" }, function (res) {
                if (res.success) {
                    // Find row in DataTable
                    let row = $('#TrainingsTable').find(`input[value="${id}"]`).closest('tr');

                    // Update status badge
                    row.find('td:eq(8) span')
                        .removeClass('badge-success')
                        .addClass('badge-danger')
                        .text('Inactive');

                    // Optional: mark row text as red
                    row.css('color', 'red');

                    Swal.fire("Deleted", res.message, "success");
                } else {
                    Swal.fire("Error", res.message, "error");
                }
            });
        }
    });
}



// ================== Validation ================== //
function validateTrainingForm(formId) {
    let isValid = true;
    let selectors = formId === "addTrainingForm"
        ? ["#TrainingTypeAddDropdown", "#TrainerAddDropdown", "#EmployeeAddDropdown", "#TrainingCostAdd", "#StartDateAdd", "#EndDateAdd", "#StatusAdd"]
        : ["#TrainingTypeEditDropdown", "#TrainerEditDropdown", "#EmployeeEditDropdown", "#TrainingCostEdit", "#StartDateEdit", "#EndDateEdit", "#StatusEdit"];

    selectors.forEach(function (id) {
        let $el = $(id);
        if (!$el.val() || !$el.val().trim()) {
            showTrainingError($el, "This field is required");
            isValid = false;
        } else clearTrainingError($el);
    });

    return isValid;
}

function attachTrainingValidationHandlers() {
    $("#TrainingTypeAddDropdown,#TrainerAddDropdown,#EmployeeAddDropdown,#TrainingCostAdd,#StartDateAdd,#EndDateAdd,#StatusAdd," +
        "#TrainingTypeEditDropdown,#TrainerEditDropdown,#EmployeeEditDropdown,#TrainingCostEdit,#StartDateEdit,#EndDateEdit,#StatusEdit")
        .on("input change blur", function () {
            if ($(this).val() && $(this).val().trim() !== "") clearTrainingError($(this));
        });
}


function showTrainingError($el, msg) {
    clearTrainingError($el);
    $el.addClass("is-invalid");
    $el.after(`<span class="text-danger error-msg">${msg}</span>`);
}

function clearTrainingError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}

function clearTrainingFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
}


// FILTER BY STATUS
$(document).on("click", ".filter-status", function (e) {
    e.preventDefault();

    // Update dropdown text
    let selectedText = $(this).text();
    $("#statusdrp").text(selectedText);

    // Get selected status
    let status = $(this).data("status")?.toString() ?? "";

    // Handle Trainings Table
    $("#TrainingsTable tbody tr").each(function () {
        let rowStatus = $(this).find("td.status").data("status");
        rowStatus = rowStatus !== undefined ? rowStatus.toString() : "";

        if (status === "" || rowStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
    $("#trainingsGridViewContainer .training-card").each(function () {
        let cardStatus = $(this).find(".status-badge").data("status");
        if (status === "" || cardStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
});


// Sort Trainings by name, date, or custom options
$(document).on("click", ".filter-sort", function (e) {
    e.preventDefault();

    var sortBy = $(this).data("filter");
    var selectedText = $(this).text();
    $("#sortdrp").text("Sort By: " + selectedText);

    // Convert simple filters to your SP expected format
    if (sortBy === "asc") sortBy = "ASCENDING";
    else if (sortBy === "desc") sortBy = "DESCENDING";
    else if (sortBy === "recent") sortBy = "RECENTLYADDED";
    else if (sortBy === "last7") sortBy = "LAST7DAYS";
    else if (sortBy === "lastmonth") sortBy = "LASTMONTH";

    sortBy = sortBy.toUpperCase();

    // Fetch sorted data from controller
    $.getJSON('/Training/TraningsSorting', { sortBy: sortBy }, function (data) {
        table.clear(); // Clear existing DataTable rows
        $.each(data, function (i, item) {
            let duration = "";
            if (item.startDate && item.endDate) {
                duration = new Date(item.startDate).toLocaleDateString('en-GB') + " - " + new Date(item.endDate).toLocaleDateString('en-GB');
            }

            table.row.add([
                i + 1,
                `<div class="form-check form-check-md"><input class="form-check-input" type="checkbox" value="${item.id}"></div>`,
                item.trainingTypeName,
                item.trainerName,
                item.employeeName,
                duration,
                item.description,
                "$" + (item.trainingCost ?? 0),
                `<span class="badge ${item.status === "Active" ? "badge-success" : "badge-danger"}">${item.status}</span>`,
                `<div class="action-icon d-inline-flex">
                    <a href="javascript:void(0);" class="edit-training-btn me-2" data-id="${item.id}"><i class="ti ti-edit"></i></a>
                    <a href="javascript:void(0);" class="delete-training-btn" data-id="${item.id}"><i class="ti ti-trash"></i></a>
                 </div>`
            ]);
        });
        table.draw(false);
    });
}); 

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
        doc.text("Training Report", 15, 15);   // Title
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
            margin: { left: 10, right: 10 }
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