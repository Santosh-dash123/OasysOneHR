$(function () {
    loadRoles(); // Load role dropdowns
    attachTrainerValidationHandlers();
     
 
    if ($.fn.DataTable.isDataTable('#trainerTable')) {
        $('#trainerTable').DataTable().destroy(); // remove old instance
    }

    //   Initialize DataTable once on page load
    table = $('#trainerTable').DataTable({
        paging: true,
        ordering: true,
        order: [],
        language: {
            lengthMenu: "Row Per Page _MENU_ Entries",
            search: "",
            searchPlaceholder: "Search..."
        }
    });

    // Add Trainer
    $("#addTrainerForm").submit(function (e) {
        e.preventDefault();
        if (!validateTrainerForm("addTrainerForm")) return;
        saveTrainer("INSERT");
    });

    // Edit Trainer
    $("#editTrainerForm").submit(function (e) {
        e.preventDefault();
        if (!validateTrainerForm("editTrainerForm")) return;
        saveTrainer("UPDATE");
    });

    // Delete Trainer
    $(document).on("click", ".delete-trainer-btn", function () {
        let id = $(this).data("id");
        deleteTrainer(id);
    });

    // Edit button click
    $(document).on("click", ".edit-trainer-btn", function () {
        let id = $(this).data("id");
        openEditTrainerModal(id);
    });

    // Reset forms on modal close
    $('#add_trainer, #edit_trainer').on('hidden.bs.modal', function () {
        let $form = $(this).find('form');
        $form[0].reset();
        $form.find('img').attr('src', '/assets/img/profiles/avatar-30.jpg');
        clearTrainerFormErrors($form);
    });
});

// Image preview
window.previewImage = function (input, previewId) {
    let output = document.getElementById(previewId);
    if (input.files && input.files[0]) {
        output.src = URL.createObjectURL(input.files[0]);
    }
}

window.resetTrainerImage = function (previewId) {
    let $form = document.getElementById(previewId).closest('form');
    document.getElementById(previewId).src = "/assets/img/profiles/avatar-30.jpg";
    $form.querySelector('input[type=file]').value = '';
}

// Load Role Dropdown
function loadRoles() {
    $.get('/Master/GetRoleMasters', function (data) {
        bindDropdown("RoleDropdownAdd", data, "id", "roleMasterName");
        bindDropdown("RoleDropdownEdit", data, "id", "roleMasterName");
    });
}

// Generic dropdown binding
function bindDropdown(elementId, data, valueField, textField) {
    let $dropdown = $("#" + elementId);
    $dropdown.empty();
    $dropdown.append($("<option />").val("").text("-- Select --"));
    $.each(data, function (i, item) {
        $dropdown.append($("<option />").val(item[valueField]).text(item[textField]));
    });
}

// ---------------------- VIEW TOGGLE ----------------------

// Hide grid view by default (table visible)
$('#trainerGridViewContainer').hide();

// List View Button
$('#listViewBtn').click(function () { 
    $('#trainerTable').closest('.custom-datatable-filter.table-responsive').show(); 
    $('#trainerGridViewContainer').hide(); 
    $(this).addClass('bg-primary text-white');
    $('#gridViewBtn').removeClass('bg-primary text-white');
});

// Grid View Button
$('#gridViewBtn').click(function () {
    // Hide table view
    $('#trainerTable').closest('.custom-datatable-filter.table-responsive').hide();
    // Show grid view
    $('#trainerGridViewContainer').show();
    // Toggle button styles
    $(this).addClass('bg-primary text-white');
    $('#listViewBtn').removeClass('bg-primary text-white');
});


// Save Trainer (INSERT or UPDATE)
function saveTrainer(action) {
    let formId = action === "INSERT" ? "#addTrainerForm" : "#editTrainerForm";
    let formData = new FormData($(formId)[0]);
    formData.append("Action", action);

    $.ajax({
        url: '/Training/SaveTrainer',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res.success) {
                $(action === "INSERT" ? "#add_trainer" : "#edit_trainer").modal("hide");
                $(action === "INSERT" ? "#add_trainer" : "#edit_trainer").one('hidden.bs.modal', function () {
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

function openEditTrainerModal(id) {
    let $form = $("#editTrainerForm");
    $form[0].reset();
    $("#editTrainerPreview").attr("src", "/assets/img/profiles/avatar-30.jpg");

    $.get('/Training/GetTrainer', { id: id }, function (trainer) {
        if (!trainer) return;

        $form.find("#TrainerIdEdit").val(trainer.id);
        $form.find("#FirstNameEdit").val(trainer.firstName);
        $form.find("#LastNameEdit").val(trainer.lastName);
        $form.find("#RoleDropdownEdit").val(trainer.role).trigger('change');
        $form.find("#PhoneEdit").val(trainer.phone);
        $form.find("#EmailEdit").val(trainer.email);
        $form.find("#DescriptionEdit").val(trainer.description);
        $form.find("#StatusEdit").val(trainer.status);
        $("#editTrainerPreview").attr("src", trainer.profileImagePath);

        $("#edit_trainer").modal("show");
    });
}

// Open View Trainer Modal
$(document).on("click", ".view-trainer-btn", function () {
    let id = $(this).data("id");

    fetch(`/Training/GetTrainer?id=${id}`)
        .then(res => res.json())
        .then(trainer => {
            if (!trainer) return;

            // Bind values
            $("#viewTrainerImage").attr("src", trainer.profileImagePath || "/assets/img/users/default-user.jpg");
            $("#viewTrainerFullName").text(`${trainer.firstName} ${trainer.lastName}`);
            $("#viewTrainerRole").text(trainer.roleMaster || "-");
            $("#viewTrainerPhone").text(trainer.phone || "-");
            $("#viewTrainerEmail").text(trainer.email || "-");
            $("#viewTrainerDescription").text(trainer.description || "-");
            $("#viewTrainerStatus").text(trainer.status || "-");

            // Show modal
            $("#view_trainer").modal("show");
        })
        .catch(() => Swal.fire("Error", "Unable to load trainer details", "error"));
});

// Delete Trainer
function deleteTrainer(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!'
    }).then((result) => {
        if (result.isConfirmed) {
            $.post('/Training/SaveTrainer', { id: id, Action: "DELETE" }, function (res) {
                if (res.success) {
                    Swal.fire("Deleted", res.message, "success").then(() => location.reload());
                } else {
                    Swal.fire("Error", res.message, "error");
                }
            });
        }
    });
}

// Validation
function validateTrainerForm(formId) {
    let isValid = true;
    let selectors = formId === "addTrainerForm"
        ? ["#FirstNameAdd", "#LastNameAdd", "#RoleDropdownAdd", "#PhoneAdd", "#EmailAdd", "#StatusAdd", "#DescriptionAdd","#addimage"]
        : ["#FirstNameEdit", "#LastNameEdit", "#RoleDropdownEdit", "#PhoneEdit", "#EmailEdit", "#StatusEdit"];

    selectors.forEach(function (id) {
        let $el = $(id);
        if (!$el.val() || !$el.val().trim()) {
            showTrainerError($el, "This field is required");
            isValid = false;
        } else clearTrainerError($el);
    });

    return isValid;
}

function attachTrainerValidationHandlers() {
    $("#FirstNameAdd,#LastNameAdd,#RoleDropdownAdd,#PhoneAdd,#EmailAdd,#StatusAdd,#FirstNameEdit,#LastNameEdit,#RoleDropdownEdit,#PhoneEdit,#EmailEdit,#StatusEdit,#DescriptionAdd,#addimage")
        .on("input change blur", function () {
            if ($(this).val() && $(this).val().trim() !== "") clearTrainerError($(this));
        });
}

function showTrainerError($el, msg) {
    clearTrainerError($el);
    $el.addClass("is-invalid");
    $el.after(`<span class="text-danger error-msg">${msg}</span>`);
}

function clearTrainerError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}

function clearTrainerFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
} 
 
// FILTER BY STATUS
$(document).on("click", ".filter-status", function (e) {
    e.preventDefault();

    // Update dropdown text
    let selectedText = $(this).text();
    $("#statusdrp").text(selectedText);

    // Get selected status as string
    let status = $(this).data("status")?.toString() ?? "";

    // Handle List View
    $("#trainerTable tbody tr").each(function () {
        let rowStatus = $(this).find("td.status").data("status");
        rowStatus = rowStatus !== undefined ? rowStatus.toString() : "";
        if (status === "" || rowStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });

    // Handle Grid View
    $("#trainerGridViewContainer .trainer-card").each(function () {
        let cardStatus = $(this).find(".badge[data-status]").data("status");
        cardStatus = cardStatus !== undefined ? cardStatus.toString() : "";
        if (status === "" || cardStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
});


//Code For Export File To Excel Or Pdf
var ExportUtils = {
    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        let doc = new jsPDF();
        let table = document.getElementById(tableId);

        // --- Today's Date (Right Aligned) ---
        let today = new Date();
        let formattedDate = today.toLocaleDateString("en-GB"); // dd/mm/yyyy
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text("Date: " + formattedDate, 195, 15, { align: "right" });

        // --- Table Data ---
        let headers = Array.from(table.querySelectorAll("thead th"))
            .slice(0, -1)
            .map(th => th.innerText);

        let data = Array.from(table.querySelectorAll("tbody tr")).map(tr => {
            let cells = Array.from(tr.querySelectorAll("td")).slice(0, -1);
            return cells.map((td, i) => {
                let text = td.innerText.trim();

                // Format Amount column
                if (headers[i] === "Amount") {
                    let num = parseFloat(text.replace(/[^0-9.]/g, "")) || 0;
                    return num.toLocaleString("en-IN");
                }
                return text;
            });
        });

        // --- Render Table ---
        doc.autoTable({
            head: [headers],
            body: data,
            startY: 20 // leave space for date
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

 

// Filter & Sort trainers
var table;

// Filter & Sort trainers
$(document).on("click", ".filter-sort", function (e) {
    e.preventDefault();

    // Update dropdown label
    var selectedText = $(this).text();
    $("#sortdrp").text("Sort By: " + selectedText);

    
    //  Get filter value
    var sortBy = $(this).data("filter");
    if (sortBy === "asc") sortBy = "ASCENDING";
    else if (sortBy === "desc") sortBy = "DESCENDING";
    sortBy = sortBy.toUpperCase();


    // Ajax fetch
    $.getJSON('/Training/GetTrainers', { sortBy: sortBy }, function (data) {
        table.clear(); // clear old rows

        // append new rows for list
        $.each(data, function (i, item) {
            table.row.add([
                i + 1, // SL No
                `
                <div class="d-flex align-items-center file-name-icon">
                    <a href="#" class="avatar avatar-md border avatar-rounded">
                        <img src="${item.profileImagePath || '../template/assets/img/users/default-user.jpg'}" 
                             class="img-fluid" alt="img">
                    </a>
                    <div class="ms-2">
                        <h6 class="fw-medium"><a href="#">${item.firstName} ${item.lastName}</a></h6>
                        ${item.roleMaster ? `<small class="text-muted">${item.roleMaster}</small>` : ""}
                    </div>
                </div>
                `,
                item.phone || "",
                item.email || "",
                item.description || "",
                `<span class="badge ${item.status === "Active" ? "badge-success" : "badge-danger"} d-inline-flex align-items-center badge-xs">
                    <i class="ti ti-point-filled me-1"></i>${item.status}
                 </span>`,
                `
                <div class="action-icon d-inline-flex">
                    <a href="javascript:void(0);" class="view-trainer-btn me-2" data-id="${item.id}"><i class="ti ti-eye"></i></a>
                    <a href="javascript:void(0);" class="edit-trainer-btn me-2" data-id="${item.id}"><i class="ti ti-edit"></i></a>
                    <a href="javascript:void(0);" class="delete-trainer-btn me-2" data-id="${item.id}"><i class="ti ti-trash"></i></a>
                </div>
                `
            ]);
        });

        table.draw(false); // redraw without resetting pagination

        // for grid
        var gridHtml = "";
        $.each(data, function (i, item) {
            gridHtml += `
                <div class="col-12 col-sm-6 col-md-4 col-lg-3 trainer-card">
                    <div class="card h-100 shadow-sm border-0 position-relative overflow-hidden">

                        <!-- Top Right Menu -->
                        <div class="position-absolute top-2 end-2 zindex-1">
                            <div class="dropdown">
                                <button class="btn btn-sm btn-light rounded-circle p-1" type="button" data-bs-toggle="dropdown">
                                    <i class="ti ti-dots-vertical"></i>
                                </button>
                                <ul class="dropdown-menu dropdown-menu-end p-2 shadow-sm">
                                    <li>
                                        <a href="javascript:void(0);" class="dropdown-item edit-trainer-btn" data-id="${item.id}">
                                            <i class="ti ti-edit me-1"></i> Edit
                                        </a>
                                    </li>
                                    <li>
                                        <a href="javascript:void(0);" class="dropdown-item delete-trainer-btn" data-id="${item.id}">
                                            <i class="ti ti-trash me-1"></i> Delete
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <!-- Card Body -->
                        <div class="card-body d-flex flex-column text-center pt-4">
                            <img src="${item.profileImagePath || '/assets/img/users/default-user.jpg'}"
                                 class="rounded-circle border border-2 mb-3 mx-auto"
                                 width="70" height="70"
                                 alt="${item.firstName} ${item.lastName}" />

                            <h5 class="fw-semibold mb-1">
                                <a href="javascript:void(0);" class="text-decoration-none text-dark view-trainer-btn" data-id="${item.id}">
                                    ${item.firstName} ${item.lastName}
                                </a>
                            </h5>

                            ${item.roleMaster ? `<span class="badge bg-light text-dark fs-10 fw-medium mb-3">${item.roleMaster}</span>` : ""}

                            <div class="text-start small text-muted mb-3">
                                <p class="mb-1"><strong>Phone:</strong> ${item.phone || ""}</p>
                                <p class="mb-1"><strong>Email:</strong> ${item.email || ""}</p>
                                <p class="mb-0"><strong>Description:</strong> ${item.description || ""}</p>
                            </div>

                            <div class="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
                                <span class="badge ${item.status === "Active" ? "badge-success" : "badge-danger"}">
                                    <i class="ti ti-point-filled me-1"></i>${item.status}
                                </span>
                                <a href="javascript:void(0);" class="btn btn-sm btn-outline-primary view-trainer-btn d-flex align-items-center" data-id="${item.id}">
                                    <i class="ti ti-eye me-1"></i> View
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        $("#trainerGridViewContainer").html(gridHtml);

    });
});




