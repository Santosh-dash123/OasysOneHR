$(function () {

    attachValidationHandlers();
    loadStatuses();
    // Add Department
    $("#addDepartmentForm").submit(function (e) {
        e.preventDefault();
        if (!validateForm("addDepartmentForm")) return;
        saveDepartment();
    });

    // Edit Department
    $("#editDepartmentForm").submit(function (e) {
        e.preventDefault();
        if (!validateForm("editDepartmentForm")) return;
        updateDepartment();
    });

    // Delete Department
    $(document).on("click", ".delete-btn", function () {
        let id = $(this).data("id");
        deleteDepartment(id);
    });

    // Edit button click
    $(document).on("click", ".edit-btn", function () {
        openEditModal(
            $(this).data("id"),
            $(this).data("name"),
            $(this).data("status")
        );
    });

    // Reset form errors on modal close
    $('#addDepartmentModal, #editDepartmentModal').on('hidden.bs.modal', function () {
        let $form = $(this).find('form');
        $form[0].reset();
        clearFormErrors($form);
    });
});

// Generic dropdown binder
function bindDropdown(elementId, data, valueField, textField) {
    let $dropdown = $("#" + elementId);
    $dropdown.empty().append('<option value="">-- Select --</option>');
    $.each(data, function (_, item) {
        $dropdown.append(`<option value="${item[valueField]}">${item[textField]}</option>`);
    });
}

// Load Status from backend
// Load Status from backend (only Active & Inactive)
function loadStatuses() {
    $.get('/Master/GetStatus', function (data) {
        if (!data || data.length === 0) return;

        // Filter only Active & Inactive
        let filtered = data.filter(s =>
            s.statusName.toLowerCase() === "active" ||
            s.statusName.toLowerCase() === "inactive"
        );

        bindDropdown("addStatus", filtered, "statusId", "statusName");
        bindDropdown("editStatus", filtered, "statusId", "statusName");
    });
}

// ================================
// Save (Add) Department
// ================================
function saveDepartment() {
    let formData = new FormData($("#addDepartmentForm")[0]);
    formData.append("Action", "INSERT");

    $.ajax({
        url: '/Department/SaveDepartment',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res.success) {
                $("#addDepartmentModal").modal("hide");
                $('#addDepartmentModal').one('hidden.bs.modal', () => {
                    Swal.fire("Success", res.message, "success").then(() => location.reload());
                });
            } else {
                Swal.fire("Error", res.message, "error");
            }
        },
        error: () => Swal.fire("Error", "Something went wrong", "error")
    });
}


// ================================
// Update Department
// ================================
function updateDepartment() {
    Swal.fire({
        title: 'Are you sure?',
        text: "Update this department?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, update it!',
        cancelButtonText: 'Cancel'
    }).then(result => {
        if (result.isConfirmed) {
            let formData = new FormData($("#editDepartmentForm")[0]);
            formData.append("Action", "UPDATE");

            $.ajax({
                url: '/Department/SaveDepartment',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: res => {
                    if (res.success) {
                        $("#editDepartmentModal").modal("hide");
                        $('#editDepartmentModal').one('hidden.bs.modal', () => {
                            Swal.fire("Updated", res.message, "success").then(() => location.reload());
                        });
                    } else {
                        Swal.fire("Error", res.message, "error");
                    }
                },
                error: () => Swal.fire("Error", "Something went wrong", "error")
            });
        }
    });
}


// ================================
// Delete Department
// ================================
function deleteDepartment(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "This department will be deleted!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
    }).then(result => {
        if (result.isConfirmed) {
            $.post('/Department/SaveDepartment', { Id: id, Action: "DELETE" }, res => {
                if (res.success) {
                    Swal.fire("Deleted!", res.message, "success").then(() => location.reload());
                } else {
                    Swal.fire("Error", res.message, "error");
                }
            });
        }
    });
}


// ================================
// Open Edit Modal
// ================================
function openEditModal(id, name, status) {
    $("#editDepartmentId").val(id);
    $("#editDepartmentName").val(name);
    $("#editStatus").val(status);
    $("#editDepartmentModal").modal("show");
}


// ================================
// Validation
// ================================
function validateForm(formId) {
    let isValid = true;
    let selectors = formId === "addDepartmentForm"
        ? ["#addDepartmentName", "#addStatus"]
        : ["#editDepartmentName", "#editStatus"];

    selectors.forEach(id => {
        let $el = $(id);
        if (!$el.val() || !$el.val().trim()) {
            showError($el, "This field is required");
            isValid = false;
        } else clearError($el);
    });

    return isValid;
}

function attachValidationHandlers() {
    $("#addDepartmentName, #addStatus, #editDepartmentName, #editStatus")
        .on("input change blur", function () {
            if ($(this).val() && $(this).val().trim() !== "") clearError($(this));
        });
}

function showError($el, msg) {
    clearError($el);
    $el.addClass("is-invalid").after(`<span class='text-danger error-msg'>${msg}</span>`);
}

function clearError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}

function clearFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
}


var ExportUtils = {
    // Get today's date in YYYY-MM-DD format
    getTodayDate: function () {
        var today = new Date();
        var yyyy = today.getFullYear();
        var mm = String(today.getMonth() + 1).padStart(2, '0'); // Months start at 0
        var dd = String(today.getDate()).padStart(2, '0');
        return dd + '/ ' + mm + '/ ' + yyyy;
    },

    // Export table to PDF
    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        var doc = new jsPDF();
        var table = document.getElementById(tableId);

        // Add title and date at the top
        doc.setFontSize(16);
        doc.text("Report: " + tableId, 14, 20); // Title
        doc.setFontSize(10);
        doc.text("Date: " + this.getTodayDate(), 14, 28); // Date

        // Get headers (exclude last column if it contains actions)
        var headers = Array.from(table.querySelectorAll("thead th"))
            .slice(0, -1)
            .map(function (th) { return th.innerText; });

        // Get table rows (exclude last column)
        var data = Array.from(table.querySelectorAll("tbody tr")).map(function (tr) {
            return Array.from(tr.querySelectorAll("td"))
                .slice(0, -1)
                .map(function (td) { return td.innerText; });
        });

        // Add table to PDF starting a bit lower to leave space for title/date
        doc.autoTable({
            startY: 35,
            head: [headers],
            body: data
        });

        // Save with today's date in filename
        var fileName = tableId + "_" + this.getTodayDate() + ".pdf";
        doc.save(fileName);
    },

    // Export table to Excel
    exportTableToExcel: function (tableId) {
        var table = document.getElementById(tableId).cloneNode(true);

        // Remove last column (usually actions)
        for (var i = 0; i < table.rows.length; i++) {
            table.rows[i].deleteCell(-1);
        }

        var html = table.outerHTML;

        // Create download link
        var a = document.createElement("a");
        a.href = 'data:application/vnd.ms-excel,' + encodeURIComponent(html);

        // Include today's date in filename
        a.download = tableId + "_" + this.getTodayDate() + ".xls";
        a.click();
    }
};


// Status filter
$(document).on("click", ".filter-status", function (e) {
    e.preventDefault();

    // Get selected filter value (string)
    let filterStatus = $(this).data("status").toString();

    // Loop through table rows
    $("#departmentTable tbody tr").each(function () {
        let rowStatus = $(this).find("td.status").data("status").toString();

        // Show row if 'All' is selected or the status matches
        if (filterStatus === "" || rowStatus === filterStatus) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
});


