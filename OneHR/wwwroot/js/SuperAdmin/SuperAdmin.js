$(function () {
    loadRoleMaster();
    loadCompanyCode();

    attachValidationHandlers(); //This Method Call For Remove Error Message On Typing In the time INSERT

    loadSuperAdmins();
});
// Common Method for all dropdowns
function bindDropdown(elementClassName, data, valueField, textField) {
    var $dropdown = $("." + elementClassName);
    $dropdown.empty();
    $dropdown.append('<option value="">--Select--</option>');

    $.each(data, function (i, item) {
        $dropdown.append('<option value="' + item[valueField] + '">' + item[textField] + '</option>');
    });
}
function loadRoleMaster() {
    $.ajax({
        url: '/Master/GetRoleMasters',
        type: 'GET',
        success: function (data) {
            bindDropdown("roleMaster", data, "id", "roleMasterName");
        }
    });
}
function loadCompanyCode() {
    $.ajax({
        url: '/Master/GetCompanyCode',
        type: 'GET',
        success: function (data) {
            bindDropdown("companyCode", data, "id", "companyCode");
        }
    });
}

//Error Message Show Call This Method 
function showError($el, message) {
    clearError($el);
    $el.addClass("is-invalid");
    $el.after(`<div class="invalid-feedback">${message}</div>`);
}

//Error Message Clear Call This Method
function clearError($el) {
    $el.removeClass("is-invalid");
    $el.siblings(".invalid-feedback").remove();
}

function attachValidationHandlers() {
    $("#name,#email,#password")
        .on("input", function () {
            if ($(this).val().trim()) {
                clearError($(this));
            }
        });

    $("#companyCodeId,#roleMasterId")
        .on("change", function () {
            if ($(this).val()) {
                clearError($(this));
            }
        });
}

function validateSuperAdminForm() {
    let isValid = true;
    //Add Error Message For Required Input Fields
    [ "#name", "#email", "#password"].forEach(function (id) {
            let $el = $(id);
            if (!$el.val().trim()) {
                showError($el, "This field is required");
                isValid = false;
            } else {
                clearError($el);
            }
        });
    //Add Error Message For Required Selected Fields
    ["#companyCodeId", "#roleMasterId"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });
    if (isValid) {
        CreateSuperAdmin();
    }

}
function validateSuperAdminFormEdit() {
    let isValid = true;
    //Add Error Message For Required Input Fields
    ["#nameEdit", "#emailEdit", "#passwordEdit"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val().trim()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });
    //Add Error Message For Required Selected Fields
    ["#companyCodeIdEdit", "#roleMasterIdEdit"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });
    if (isValid) {
        CreateSuperAdmin();
    }

}
//Method For Add Deals
function CreateSuperAdmin() {
    var formData = new FormData();
    formData.append("CompanyCode", $("#companyCodeId").val());
    formData.append("RoleMasterId", $("#roleMasterId").val());
    formData.append("Name", $("#name").val());
    formData.append("Email", $("#email").val());
    formData.append("Password", $("#password").val());
    formData.append("Action", "INSERT");

    $.ajax({
        url: '/SuperAdmin/CreateUser',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            showAlert("Success", response.message, "success");
            $("#add_superadmin").modal("hide");
            window.location.reload();
        },
        error: function (err) {
            console.log(err);
            showAlert("Failure", response.message, "error");
        }
    });
}

$(document).on("click", ".filter-status", function () {
    var selectedStatus = $(this).data("status");
    loadSuperAdmins(selectedStatus);
});
function loadSuperAdmins(status = null) {
    $.ajax({
        url: '/SuperAdmin/GetUsers', 
        type: 'GET',
        data: { status: status }, 
        dataType: 'json',
        success: function (data) {
            let tbody = $("#superAdminTable tbody");
            tbody.empty();

            if (data.length === 0) {
                tbody.append(`<tr><td colspan="8" class="text-center">No records found</td></tr>`);
                return;
            }

            $.each(data, function (i, user) {
                let slno = i + 1;
                tbody.append(`
                    <tr>
                        <td>${slno}</td>
                        <td>${user.name || ""}</td>
                        <td>${user.email || ""}</td>
                        <td>${user.companyCode || ""}</td>
                        <td>${user.roleName || ""}</td>
                        <td>
                            <span class="badge badge-${user.isAvailable ? "success" : "danger"} d-inline-flex align-items-center badge-xs">
                                <i class="ti ti-point-filled me-1"></i>${user.isAvailable ? "Active" : "Inactive"}
                            </span>
                        </td>
                        <td>${user.createdDate ? new Date(user.createdDate).toLocaleDateString() : ""}</td>
                        <td>
                            <div class="action-icon d-inline-flex">
                                <a href="javascript:void(0);" class="me-2" onclick="viewUser(${user.id})">
                                    <i class="ti ti-eye"></i>
                                </a>
                                <a href="javascript:void(0);" class="me-2" onclick="editSuperAdmin(${user.id})">
                                    <i class="ti ti-edit"></i>
                                </a>
                                <a href="javascript:void(0);" class="delete-btn" onclick="deleteUser(${user.id})">
                                    <i class="ti ti-trash"></i>
                                </a>
                            </div>
                        </td>
                    </tr>
                `);
            });
        },
        error: function (xhr, status, error) {
            console.error("Error loading users:", error);
        }
    });
}
function editSuperAdmin(id) {
    $.ajax({
        url: '/SuperAdmin/GetUsers',
        type: 'GET',
        data: { id: id },
        success: function (data) {
            if (data && data.length > 0) {
                let user = data[0];
                $("#companyCodeIdEdit").val(user.companyId);
                $("#roleMasterIdEdit").val(user.roleMasterId);
                $("#nameEdit").val(user.name);
                $("#emailEdit").val(user.email);
                $("#passwordEdit").val(user.password);

                $("#edit_superadmin").modal("show");
            } else {
                showAlert("Warning", "Super Admin not found", "warning");
            }
        },
        error: function () {
            showAlert("Error", "Failed to fetch Super Admin", "error");
        }
    });
}
function deleteSuperAdmin(id) {
    Swal.fire({
        title: "Are you sure?",
        text: "This user will be deleted!",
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
                url: '/Users/CreateUser',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (response) {
                    showAlert("Success", response.message, "success");
                    loadSuperAdmins();
                },
                error: function () {
                    showAlert("Error", "Error deleting user", "error");
                }
            });
        }
    });
}
function viewSuperAdmin(id) {
    $.ajax({
        url: '/Users/GetUsers',
        type: 'GET',
        data: { id: id },
        dataType: 'json',
        success: function (data) {
            if (data && data.length > 0) {
                let user = data[0];
                $("#viewName").text(user.name);
                $("#viewEmail").text(user.email);
                $("#viewCompanyCode").text(user.companyCode);
                $("#viewRole").text(user.roleName);
                $("#viewStatus").text(user.isActive ? "Active" : "Inactive");

                $("#view_superadmin").modal("show");
            } else {
                showAlert("Error", "Super Admin not found", "error");
            }
        },
        error: function () {
            showAlert("Error", "Failed to fetch Super Admin", "error");
        }
    });
}
