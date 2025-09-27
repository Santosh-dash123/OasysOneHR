$(function () {
    attachPromotionValidationHandlers(); // remove error on typing

    loadDepartments();
    loadEmployees();

    //loadDesignationsFrom();
    //loadDesignationsTo();

    // Reset all input/select fields

    if ($.fn.DataTable.isDataTable('#promotionTable')) {
        $('#promotionTable').DataTable().destroy(); // remove old instance
    }
    // ✅ Initialize DataTable once on page load
    table = $('#promotionTable').DataTable({
        paging: true, 
        ordering: true,
        order: [],
        language: {
            lengthMenu: "Row Per Page _MENU_ Entries",
            search: "",
            searchPlaceholder: "Search..."
        }
    });



    $('#new_promotion, #edit_promotion').on('hidden.bs.modal', function () {
        let $form = $(this).find('form');
        $form[0].reset();
        $form.find('.is-invalid').removeClass('is-invalid');
        $form.find('.invalid-feedback').remove();
    });

    // When Department changes in Add Promotion
    $("#departmentId").on("change", function () {
        let deptId = $(this).val();
        if (deptId) {
            loadDesignationsByDept(deptId, "designationFromId", "designationToId");
        } else {
            // Clear dropdowns if no department selected
            $("#designationFromId, #designationToId").empty().append('<option value="">Select Designation</option>');
        }
    });

    // When Department changes in Edit Promotion
    $("#editDepartmentId").on("change", function () {
        let deptId = $(this).val();
        if (deptId) {
            loadDesignationsByDept(deptId, "editDesignationFromId", "editDesignationToId");
        } else {
            $("#editDesignationFromId, #editDesignationToId").empty().append('<option value="">Select Designation</option>');
        }
    });


});

function bindDropdown(elementId, data, valueField, textField) {
    var $dropdown = $("#" + elementId);
    $dropdown.empty();
    $dropdown.append('<option value="">--Select--</option>');

    $.each(data, function (i, item) {
        $dropdown.append('<option value="' + item[valueField] + '">' + item[textField] + '</option>');
    });
}


function loadDesignationsByDept(deptId, fromDropdownId, toDropdownId) {
    return $.ajax({
        url: '/Master/GetDesignationByDepartment',
        type: 'GET',
        data: { departmentId: deptId },
        success: function (data) {
            bindDropdown(fromDropdownId, data, "id", "designationName");
            bindDropdown(toDropdownId, data, "id", "designationName");


            // Apply filtering between the two dropdowns
            setupDesignationExclusion(fromDropdownId, toDropdownId);
            setupDesignationExclusion(toDropdownId, fromDropdownId);
        },
        error: function (err) {
            console.error("Error loading designations:", err);
        }
    });
}


//filtering between the two promtion
function setupDesignationExclusion(sourceId, targetId) {
    $("#" + sourceId).off("change").on("change", function () {
        let selectedValue = $(this).val();
        let $target = $("#" + targetId);

        $target.find("option").show(); // reset all options first

        if (selectedValue) {
            $target.find("option[value='" + selectedValue + "']").hide(); // hide matching option
            if ($target.val() === selectedValue) {
                $target.val(""); // reset if previously selected same value
            }
        }
    });
}


function loadDepartments() {
    $.ajax({
        url: '/Master/GetDepartment',
        type: 'GET',
        success: function (data) {
            bindDropdown("departmentId", data, "id", "departmentName");
            bindDropdown("editDepartmentId", data, "id", "departmentName");
        }
    });
}

function loadEmployees() {
    $.ajax({
        url: '/Master/GetEmployee',
        type: 'GET',
        success: function (data) {
            bindDropdown("employeeId", data, "id", "username");   
            bindDropdown("editEmployeeId", data, "id", "username");

        }
    });
}

//function loadDesignationsFrom() {
//    $.ajax({
//        url: '/Master/GetDesignation',
//        type: 'GET',
//        success: function (data) {
//            bindDropdown("designationFromId", data, "id", "designationName");
//            bindDropdown("editDesignationFromId", data, "id", "designationName");
//        }
//    });
//}

//function loadDesignationsTo() {
//    $.ajax({
//        url: '/Master/GetDesignation',
//        type: 'GET',
//        success: function (data) {
//            bindDropdown("designationToId", data, "id", "designationName");
//            bindDropdown("editDesignationToId", data, "id", "designationName");
//        }
//    });
//}

// remove validation message when user types/changes
// remove validation message when user types/changes
function attachPromotionValidationHandlers() {
    // Add form fields
    $("#companyCode, #promotionDate, #employeeId, #departmentId, #designationFromId, #designationToId")
        .on("input change", function () {
            if ($(this).val() && $(this).val().trim()) clearError($(this));
        });

    // Edit form fields
    $("#editPromotionDate, #editEmployeeId, #editDepartmentId, #editDesignationFromId, #editDesignationToId")
        .on("input change", function () {
            if ($(this).val() && $(this).val().trim()) clearError($(this));
        });
}

// validate edit promotion  
function validateEditPromotionForm() {
    let isValid = true;

    ["#editDepartmentId", "#editEmployeeId", "#editDesignationFromId", "#editDesignationToId", "#editPromotionDate"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });

    if (isValid) {
        UpdatePromotion();
    }
}


function showError($el, message) {
    clearError($el);
    $el.addClass("is-invalid");
    $el.after(`<div class="invalid-feedback">${message}</div>`);
}

function clearError($el) {
    $el.removeClass("is-invalid");
    $el.next(".invalid-feedback").remove();
}

// validate promotion  
function validatePromotionForm() {
    let isValid = true;

    ["#departmentId", "#employeeId", "#designationFromId", "#designationToId", "#promotionDate"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });

    if (isValid) {
        savePromotion();
    }
}

// save promotion
function savePromotion() {
    var formData = new FormData();
    //formData.append("CompanyCode", $("#companyCode").val() || "");  
    formData.append("EmployeeId", $("#employeeId").val());
    formData.append("DepartmentId", $("#departmentId").val());
    formData.append("DesignationFromId", $("#designationFromId").val());
    formData.append("DesignationToId", $("#designationToId").val());

    // Ensure date is valid
    let promotionDate = $("#promotionDate").val();
    if (promotionDate) {
        formData.append("PromotionDate", new Date(promotionDate).toISOString());
    }

    formData.append("IsActive", true);
    formData.append("Action", "INSERT");

    $.ajax({
        url: '/Promotion/SavePromotion',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            if (response.success) {
                Swal.fire("Success", response.message, "success").then(() => {
                    $("#new_promotion").modal("hide");
                    window.location.reload();
                });
            } else {
                Swal.fire("Error", response.message, "error");
            }
        },
        error: function () {
            Swal.fire("Error", "Something went wrong", "error");
        }
    });
}




function openDeleteModal(id) {
    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {
            let formData = new FormData();
            formData.append("Id", id);
            formData.append("Action", "DELETE");
            $.ajax({
                url: '/Promotion/SavePromotion',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (response) {
                    showAlert("Success", response.message, "success");
                    window.location.reload();
                },
                error: function (err) {
                    showAlert("Error", err.message, "error");
                }
            });
        }
    });
}

// Confirm delete
$('#confirmDeleteBtn').click(function () {
    if (!deleteId) return;

    window.location.reload();
});
var editingContactId = null;


// Edit Function Called when edit button is clicked
function openEditModal(id) {
    $.ajax({
        url: '/Promotion/GetPromotionById',
        type: 'GET',
        data: { id: id },
        success: function (promotion) {
            if (promotion) {
                populatePromotionEditForm(promotion);
                $('#edit_promotion').modal('show');
            } else {
                alert('Promotion not found');
            }
        },
        error: function (xhr, status, error) {
            console.error("Error fetching Promotion:", error);
            alert('Error loading Promotion data');
        }
    });
}


function populatePromotionEditForm(promotion) {
    $("#editPromotionId").val(promotion.id || "");
    $("#editEmployeeId").val(promotion.employeeId || "");
    $("#editDepartmentId").val(promotion.departmentId || "");

    if (promotion.departmentId) {
        // Load designations and THEN set selected values
        loadDesignationsByDept(promotion.departmentId, "editDesignationFromId", "editDesignationToId")
            .done(function () {
                $("#editDesignationFromId").val(promotion.designationFromId || "");
                $("#editDesignationToId").val(promotion.designationToId || "");
            });
    }

    if (promotion.promotionDate) {
        $("#editPromotionDate").val(promotion.promotionDate.split('T')[0]);
    } else {
        $("#editPromotionDate").val("");
    }
}
function UpdatePromotion() {
    if (!$("#editPromotionId").val()) {
        alert("No promotion selected for editing");
        return;
    }

    Swal.fire({
        title: 'Are you sure?',
        text: "Do you really want to update this promotion?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, update it!',
        cancelButtonText: 'No, cancel',
        reverseButtons: true
    }).then((result) => {
        if (result.isConfirmed) {
            let formData = new FormData();
            formData.append("Id", $("#editPromotionId").val());
            formData.append("EmployeeId", $("#editEmployeeId").val());
            formData.append("DepartmentId", $("#editDepartmentId").val());
            formData.append("DesignationFromId", $("#editDesignationFromId").val());
            formData.append("DesignationToId", $("#editDesignationToId").val());

            let promotionDate = $("#editPromotionDate").val();
            if (promotionDate) {
                formData.append("PromotionDate", new Date(promotionDate).toISOString());
            }

            formData.append("Action", "UPDATE");

            $.ajax({
                url: '/Promotion/SavePromotion',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (response) {
                    if (response.success) {
                        $("#edit_promotion").modal("hide");
                        $('#edit_promotion').one('hidden.bs.modal', function () {
                            Swal.fire("Updated", response.message, "success")
                                .then(() => window.location.reload());
                        });
                    } else {
                        Swal.fire("Error", response.message, "error");
                    }
                },
                error: function () {
                    Swal.fire("Error", "Something went wrong", "error");
                }
            });
        }
    });
}



//Code For Export File To Excel Or Pdf
var ExportUtils = {
    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        let table = document.getElementById(tableId);

        // Get promotionId from first row (first column assumed)
        let promotionId = table.querySelector("tbody tr td")?.innerText;
        if (!promotionId) {
            alert("No promotion records found!");
            return;
        }

        // Fetch company name
        $.getJSON("/Master/GetCompanyNameByPromotion", { promotionId: promotionId }, function (res) {
            let doc = new jsPDF();

            //  Date (dd/MM/yyyy)
            let d = new Date();
            let date = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;

            // Header: Company Name + Date
            doc.setFontSize(12);
            doc.text(res.companyName, 15, 15);
            doc.text("Date: " + date, doc.internal.pageSize.getWidth() - 50, 15);

            //  Table headers (skip last column)
            let headers = [...table.querySelectorAll("thead th")]
                .slice(0, -1)
                .map(th => th.innerText);

            // Table rows (skip last column)
            let data = [...table.querySelectorAll("tbody tr")].map(tr =>
                [...tr.querySelectorAll("td")].slice(0, -1).map(td => td.innerText)
            );

            //  Draw table
            doc.autoTable({ head: [headers], body: data, startY: 25 });

            // Save file
            doc.save(tableId + ".pdf");
        });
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


var table;

    // Filter sort
    $(document).on("click", ".filter-sort", function (e) {
        e.preventDefault();

        var selectedText = $(this).text();
        $("#sortdrp").text("Sort By: " + selectedText);

        var sortBy = $(this).data("filter"); // e.g. asc / desc
        // send exactly what backend expects (adjust if needed)
        $.getJSON('/Promotion/Promotionlist', { sortBy: sortBy }, function (data) {
            table.clear();

            $.each(data, function (i, item) {
                // format date
                let date = new Date(item.promotionDate);
                let formattedDate = date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

                table.row.add([
                    i + 1,
                    item.employeeName,
                    item.departmentName,
                    item.fromDesignation,
                    item.toDesignation,
                    formattedDate,
                    `<div class="action-icon d-inline-flex gap-3">
                        <button type="button" class="btn btn-lg p-0"
                                onclick="openEditModal(${item.id})"
                                style="background:none; border:none; box-shadow:none; color:#5d6364;">
                            <i class="ti ti-edit"></i>
                        </button>
                        <button type="button" class="btn btn-lg p-0"
                                onclick="openDeleteModal(${item.id})"
                                style="background:none; border:none; box-shadow:none; color:#5d6364;">
                            <i class="ti ti-trash"></i>
                        </button>
                    </div>`
                ]);
            });

            table.draw(false);
        });
    });



   
