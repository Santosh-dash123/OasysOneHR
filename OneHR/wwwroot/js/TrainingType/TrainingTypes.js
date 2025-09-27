$(function () {
    // Initialize DataTable
    if ($.fn.DataTable.isDataTable('#trainingTypeTable')) {
        $('#trainingTypeTable').DataTable().destroy();
    }
    table = $('#trainingTypeTable').DataTable({
        paging: true,
        ordering: true,
        order: [],
        language: {
            lengthMenu: "Row Per Page _MENU_ Entries",
            search: "",
            searchPlaceholder: "Search..."
        }
    });

    // Add Training Type
    $("#addTrainingTypeForm").submit(function (e) {
        e.preventDefault();
        if (!validateTrainingForm("addTrainingTypeForm")) return;
        saveTrainingType();
    });

    // Edit Training Type
    $("#editTrainingTypeForm").submit(function (e) {
        e.preventDefault();
        if (!validateTrainingForm("editTrainingTypeForm")) return;
        updateTrainingType();
    });

    // Delete Training Type
    $(document).on("click", ".delete-btn", function () {
        let id = $(this).data("id");
        deleteTrainingType(id);
    });

    // Open Edit Modal
    $(document).on("click", ".edit-btn", function () {
        let id = $(this).data("id");
        openEditModal(id);
    });

    // Reset forms on modal close
    $('#add_training_type, #edit_training_type').on('hidden.bs.modal', function () {
        $(this).find('form')[0].reset();
        $('#TrainingTypeNameError').text('');
        clearTrainingFormErrors($(this).find('form'));
    });
});

//   Validate form
function validateTrainingForm(formId) {
    let isValid = true;
    let $form = $("#" + formId);

    $form.find("input, textarea, select").each(function () {
        let val = $(this).val()?.trim();
        if (!val || val === "" || val === "Select") {
            showTrainingError($(this), "This field is required");
            isValid = false;
        } else {
            clearTrainingError($(this));
        }
    });

    return isValid;
}

function showTrainingError($el, msg) {
    clearTrainingError($el);
    $el.addClass("is-invalid");
    $el.after(`<span class='text-danger error-msg'>${msg}</span>`);
}

function clearTrainingError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}

function clearTrainingFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
}

//   Insert
function saveTrainingType() {
    let name = $('#TrainingTypeName').val().trim();
    let $error = $('#TrainingTypeNameError');
    $error.text('');

    if (!name) {
        $error.text("Enter training type name.");
        return;
    }

    // Check duplicates in table
    let exists = false;
    $('#trainingTypeTable tbody tr td:nth-child(2)').each(function () {
        if ($(this).text().trim().toLowerCase() === name.toLowerCase()) {
            exists = true;
            return false;
        }
    });
    if (exists) {
        $error.text("Training type already exists.");
        return;
    }

    let formData = new FormData($("#addTrainingTypeForm")[0]);
    formData.append("Action", "INSERT");

    $.ajax({
        url: '/Training/SaveTrainingType',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res.success) {
                $("#add_training_type").modal("hide");
                $('#add_training_type').one('hidden.bs.modal', function () {
                    Swal.fire("Success", res.message, "success")
                        .then(() => location.reload());
                });
            } else {
                Swal.fire("Error", res.message, "error");
            }
        },
        error: function () { Swal.fire("Error", "Something went wrong", "error"); }
    });
}

//   Update
function updateTrainingType() {
    Swal.fire({
        title: 'Are you sure?',
        text: "Do you really want to update this training type?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, update it!',
        cancelButtonText: 'No, cancel',
        reverseButtons: true
    }).then((result) => {
        if (result.isConfirmed) {
            let formData = new FormData($("#editTrainingTypeForm")[0]);
            formData.append("Action", "UPDATE");

            $.ajax({
                url: '/Training/SaveTrainingType',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (res) {
                    if (res.success) {
                        $("#edit_training_type").modal("hide");
                        $('#edit_training_type').one('hidden.bs.modal', function () {
                            Swal.fire("Updated", res.message, "success")
                                .then(() => location.reload());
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
    });
}


//   Open Edit Modal
function openEditModal(id) {
    $.get('/Training/ViewTrainingType', { id: id }, function (res) {
        if (res) {
            let $form = $("#editTrainingTypeForm");
            $form.find("#edit_trainingid").val(res.id);
            $form.find("input[name='TrainingTypeName']").val(res.trainingTypeName);
            $form.find("textarea[name='TDescription']").val(res.tDescription);
            $form.find("select[name='Status']").val(res.status);
            $("#edit_training_type").modal("show");
        }
    });
}

//   Delete
function deleteTrainingType(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: '/Training/SaveTrainingType',
                type: 'POST',
                data: { id: id, Action: 'DELETE' },
                success: function (res) {
                    if (res.success) Swal.fire("Deleted", res.message, "success").then(() => location.reload());
                    else Swal.fire("Error", res.message, "error");
                },
                error: function () { Swal.fire("Error", "Something went wrong", "error"); }
            });
        }
    });
}

//   Sorting by date or name
$(document).on("click", ".filter-sort", function (e) {
    e.preventDefault();
    var selectedText = $(this).text();
    $("#sortdrp").text("Sort By: " + selectedText);

    var sortBy = $(this).data("filter");
    if (sortBy === "asc") sortBy = "ASCENDING";
    else if (sortBy === "desc") sortBy = "DESCENDING";
    sortBy = sortBy.toUpperCase();

    $.getJSON('/Training/Traninging_TypeSorting', { sortBy: sortBy }, function (data) {
        table.clear();
        $.each(data, function (i, item) {
            table.row.add([
                i + 1,
                item.trainingTypeName,
                item.tDescription,
                `<td class="status" data-status="${item.status === "Active" ? 1 : 0}">
                    <span class="badge ${item.status === "Active" ? "bg-success" : "bg-danger"}">${item.status}</span>
                 </td>`,
                `<div class="action-icon d-inline-flex gap-3">
                    <button class="btn btn-lg p-0 edit-btn" data-id="${item.id}"><i class="ti ti-edit"></i></button>
                    <button class="btn btn-lg p-0 delete-btn" data-id="${item.id}"><i class="ti ti-trash"></i></button>
                 </div>`
            ]);
        });
        table.draw(false);
    });
});

//  Filter by status
$(document).on("click", ".filter-status", function (e) {
    e.preventDefault();
    let status = $(this).data("status").toString();
    $("#trainingTypeTable tbody tr").each(function () {
        let rowStatus = $(this).find("td.status").data("status");
        if (status === "" || rowStatus?.toString() === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
});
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
            startY: 35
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


