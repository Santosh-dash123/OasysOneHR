$(function () {

    loadDepartments();
    loadGrades();
    attachValidationHandlers();
    loadStatuses();

    // Add Designation
    $("#addDesignationForm").submit(function (e) {
        e.preventDefault();
        if (!validateForm("addDesignationForm")) return;
        saveDesignation();
    });

    // Edit Designation
    $("#editDesignationForm").submit(function (e) {
        e.preventDefault();
        if (!validateForm("editDesignationForm")) return;
        updateDesignation();
    });

    // Delete Designation
    $(document).on("click", ".delete-btn", function () {
        let id = $(this).data("id");
        deleteDesignation(id);
    });

    // Edit button click
    $(document).on("click", ".edit-btn", function () {
        openEditModal(
            $(this).data("id"),
            $(this).data("name"),
            $(this).data("dept"),    
            $(this).data("grade"),   
            $(this).data("status")   
        );
    });


    // View button click
    $(document).on("click", ".view-btn", function () {
        let id = $(this).data("id");
        viewDesignation(id);
    });

    // Reset form errors on modal close
    $('#addDesignationModal, #editDesignationModal').on('hidden.bs.modal', function () {
        let $form = $(this).find('form');
        $form[0].reset();
        clearFormErrors($form);
    }); 
});


// Reusable dropdown binding
function bindDropdown(elementId, data, valueField, textField) {
    let $dropdown = $("#" + elementId);
    $dropdown.empty().append('<option value="">-- Select --</option>');
    $.each(data, function (_, item) {
        $dropdown.append(`<option value="${item[valueField]}">${item[textField]}</option>`);
    });
}

// Load Department dropdown
function loadDepartments() {
    $.get('/Master/GetDepartment', function (data) {
        bindDropdown("DepartmentDropdown", data, "id", "departmentName");
        bindDropdown("DepartmentEditDropdown", data, "id", "departmentName");
    });
}

// Load Grade dropdown
function loadGrades() {
    $.get('/Master/GetGradeList', function (data) {
        bindDropdown("GradeDropdown", data, "id", "gradeType");
        bindDropdown("GradeEditDropdown", data, "id", "gradeType");
    });
}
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

// Save (Add) Designation
function saveDesignation() {
    let formData = new FormData($("#addDesignationForm")[0]);
    formData.append("Action", "INSERT");

    $.ajax({
        url: '/Designation/SaveDesignation',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res.success) {
                $("#addDesignationModal").modal("hide");
                $('#addDesignationModal').one('hidden.bs.modal', () => {
                    Swal.fire("Success", res.message, "success").then(() => location.reload());
                });
            } else {
                Swal.fire("Error", res.message, "error");
            }
        },
        error: () => Swal.fire("Error", "Something went wrong", "error")
    });
}

// Update Designation
function updateDesignation() {
    Swal.fire({
        title: 'Are you sure?',
        text: "Update this designation?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, update it!',
        cancelButtonText: 'Cancel'
    }).then(result => {
        if (result.isConfirmed) {
            let formData = new FormData($("#editDesignationForm")[0]);
            formData.append("Action", "UPDATE");

            $.ajax({
                url: '/Designation/SaveDesignation',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: res => {
                    if (res.success) {
                        $("#editDesignationModal").modal("hide");
                        $('#editDesignationModal').one('hidden.bs.modal', () => {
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

// Delete Designation
function deleteDesignation(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "This designation will be deleted!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
    }).then(result => {
        if (result.isConfirmed) {
            $.post('/Designation/SaveDesignation', { Id: id, Action: "DELETE" }, res => {
                if (res.success) {
                    Swal.fire("Deleted!", res.message, "success").then(() => location.reload());
                } else {
                    Swal.fire("Error", res.message, "error");
                }
            });
        }
    });
}

// Open Edit Modal
function openEditModal(id, name, deptId, gradeId, statusId) {
    $("#editDesignationId").val(id);
    $("#editDesignationName").val(name);

    $("#DepartmentEditDropdown").val(deptId);
    $("#GradeEditDropdown").val(gradeId);
    $("#editStatus").val(statusId);

    $("#editDesignationModal").modal("show");
}

// Validation
function validateForm(formId) {
    let isValid = true;
    let selectors = formId === "addDesignationForm"
        ? ["#addDesignationName", "#DepartmentDropdown", "#GradeDropdown", "#addStatus"]
        : ["#editDesignationName", "#DepartmentEditDropdown", "#GradeEditDropdown", "#editStatus"];

    selectors.forEach(id => {
        let $el = $(id);
        if (!$el.val() || !$el.val().trim()) {
            showError($el, "This field is required");
            isValid = false;
        } else clearError($el);
    });

    return isValid;
}

// Validation handlers
function attachValidationHandlers() {
    $("#addDesignationName, #DepartmentDropdown, #GradeDropdown, #addStatus, #editDesignationName, #DepartmentEditDropdown, #GradeEditDropdown, #editStatus")
        .on("input change blur", function () {
            if ($(this).val() && $(this).val().trim() !== "") clearError($(this));
        });
}

// Show error
function showError($el, msg) {
    clearError($el);
    $el.addClass("is-invalid").after(`<span class='text-danger error-msg'>${msg}</span>`);
}

// Clear error
function clearError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}

// Clear form errors
function clearFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
}


//Code For Export File To Excel Or Pdf
var ExportUtils = {
    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        let doc = new jsPDF();
        let table = document.getElementById(tableId);

        // Get headers except last
        let headers = Array.from(table.querySelectorAll("thead th"))
            .slice(0, -1)
            .map(th => th.innerText);

        // Get rows except last column
        let data = Array.from(table.querySelectorAll("tbody tr")).map(tr =>
            Array.from(tr.querySelectorAll("td"))
                .slice(0, -1)
                .map(td => td.innerText)
        );

        // ✅ Add today's date
        let today = new Date();
        let dateStr = today.toLocaleDateString();  
        doc.setFontSize(10);
        doc.text("Date: " + dateStr, 180, 10);  

        // Add table
        doc.autoTable({
            head: [headers],
            body: data,
            startY: 20  
        });

        doc.save(tableId + ".pdf");
    },


    exportTableToExcel: function (tableId) {
        var table = document.getElementById(tableId).cloneNode(true);

        for (var i = 0; i < table.rows.length; i++) {
            table.rows[i].deleteCell(-1);
        }

        var html = table.outerHTML;
        var a = document.createElement("a");
        a.href = 'data:application/vnd.ms-excel,' + encodeURIComponent(html);
        a.download = tableId + ".xls";
        a.click();
    }

};

// Status filter
$(document).on("click", ".filter-status", function (e) {
    e.preventDefault();

    // Get selected filter value (string)
    let filterStatus = $(this).data("status").toString();

    // Loop through table rows
    $("#designationTable tbody tr").each(function () {
        let rowStatus = $(this).find("td.status").data("status").toString();

        // Show row if 'All' is selected or the status matches
        if (filterStatus === "" || rowStatus === filterStatus) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
});

