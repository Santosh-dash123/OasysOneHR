
$(document).ready(function () {

    const defaultProfile = "../assets/img/profiles/avatar-30.jpg"; // fallback image

    // Preview image when selected
    $(document).on("change", "#UserProfileImage", function (event) {
        const file = event.target.files[0];
        if (file) {
            // validate size (< 4MB)
            if (file.size > 4 * 1024 * 1024) {
                alert("Image must be less than 4MB");
                $(this).val("");
                $("#profilePreview").attr("src", defaultProfile);
                return;
            }

            // validate type
            const validTypes = ["image/jpeg", "image/jpg", "image/png"];
            if (!validTypes.includes(file.type)) {
                alert("Only JPG and PNG images are allowed");
                $(this).val("");
                $("#profilePreview").attr("src", defaultProfile);
                return;
            }

            // preview
            const reader = new FileReader();
            reader.onload = function (e) {
                $("#profilePreview").attr("src", e.target.result);
            };
            reader.readAsDataURL(file);
        }
    });

    // Reset to default on cancel
    $(document).on("click", "#removeProfile", function () {
        $("#UserProfileImage").val("");
        $("#profilePreview").attr("src", defaultProfile);
    });

    // Reset when modal closes
    $("#addUserModal, #editUserModal").on("hidden.bs.modal", function () {
        $("#UserProfileImage").val("");
        $("#profilePreview").attr("src", defaultProfile);
    });
    attachUserValidationHandlers();
    loadRoles();


    $('#addUserModal, #editUserModal').on('hidden.bs.modal', function () {
        let $form = $(this).find('form');
        $form[0].reset();
        clearUserFormErrors($form);
    });

    $(".date-range").daterangepicker({
        autoUpdateInput: false,
        autoApply: false,
        ranges: {
            "Today": [moment(), moment()],
            "Yesterday": [moment().subtract(1, "days"), moment().subtract(1, "days")],
            "Last 7 Days": [moment().subtract(6, "days"), moment()],
            "Last 30 Days": [moment().subtract(29, "days"), moment()],
            "This Month": [moment().startOf("month"), moment().endOf("month")],
            "Last Month": [moment().subtract(1, "month").startOf("month"), moment().subtract(1, "month").endOf("month")]
        }
    });
    $(".date-range").val("").data("from", null).data("to", null);

    // Badge helper
    function getStatusBadge(status) {
        if (status === true || status === 1) {
            return `<span class="badge bg-success">Active</span>`;
        }
        return `<span class="badge bg-danger">Inactive</span>`;
    }

    function getRoleBadge(roleName) {
        if (!roleName) return "";

        switch (roleName.toLowerCase()) {
            case "employee":
                return `<span class="badge btn-sm p-1 fs-10 badge-pink-transparent">Employee</span>`;
            case "client":
                return `<span class="badge btn-sm p-1 fs-10 badge-soft-purple">Client</span>`;
            case "admin":
                return `<span class="badge btn-sm p-1 fs-10 badge-primary">Admin</span>`;
            case "manager":
                return `<span class="badge btn-sm p-1 fs-10 badge-warning">Manager</span>`;
            default:
                return `<span class="badge btn-sm p-1 fs-10 badge-secondary">${roleName}</span>`;
        }
    }


    // Load users
    function loadUsers(fromDate = null, toDate = null, roleId = null, status = null, sortBy = "ASCENDING") {
        $.ajax({
            url: '/User/GetUserList',
            type: 'GET',
            dataType: 'json',
            data: {
                fromDate: fromDate,
                toDate: toDate,
                role: roleId,
                status: status,
                sortBy: sortBy
            },
            success: function (users) {
                let table = $("#usertable").DataTable();
                table.clear();

                if (!users || users.length === 0) {
                    table.row.add([
                        `<div class="text-center">No records found</div>`, "", "", "", "", "", ""
                    ]).draw();
                    return;
                }

                $.each(users, function (i, user) {
                    table.row.add([
                        `<span class="d-block text-center">${i + 1}</span>`,
                        `<div class="d-flex align-items-center file-name-icon">
                        <a href="javascript:void(0);" class="avatar avatar-sm border avatar-rounded">
                            <img src="${user.userProfile || '/uploads/user/default.png'}" class="img-fluid" alt="img">
                        </a>
                        <div class="ms-2">
                            <h6 class="fw-normal mb-0">${user.fullName || ""}</h6>
                        </div>
                           </div>`,                                 
                        user.email || "",
                        user.createdDateFormat || "",
                        getRoleBadge(user.roleName), 
                        getStatusBadge(user.isActive),
                        `<div class="action-icon d-inline-flex">
                            <a href="javascript:void(0);" class="me-2 view-user" data-id="${user.id}"><i class="ti ti-eye"></i></a>
                            <a href="javascript:void(0);" class="me-2 edit-user" data-id="${user.id}" ><i class="ti ti-edit"></i></a>
                            <a href="javascript:void(0);" class="delete-user" data-id="${user.id}"><i class="ti ti-trash"></i></a>
                        </div>`
                    ]);
                });
                table.draw();
            },
            error: function (xhr) {
                console.error("Error loading users.", xhr.responseText);
            }
        });
    }

    // Get current filters
    function getCurrentFilters() {
        let roleId = $(".Role-dropdown .dropdown-toggle").data("id") || null;
        let status = $(".status-dropdown .dropdown-toggle").data("id") ;
        let sortBy = $(".sort-dropdown .dropdown-toggle").data("value") || "ASCENDING";
        let fromDate = $(".date-range").data("from") || null;
        let toDate = $(".date-range").data("to") || null;

        if (status === "" || status === undefined) {
            status = null;
        } else if (status === "true") {
            status = 1;
        } else if (status === "false") {
            status = 0;
        }
        return { fromDate, toDate, roleId, status, sortBy };
    }

    // Role filter
    $(".Role-dropdown .dropdown-item").on("click", function () {
        let selectedValue = $(this).text().trim();
        let selectedId = $(this).data("id");
        $(".Role-dropdown .dropdown-toggle").text(selectedValue).data("id", selectedId);
        let { fromDate, toDate, roleId, status, sortBy } = getCurrentFilters();
        loadUsers(fromDate, toDate, roleId, status, sortBy);
    });

    // Status filter
    $(".status-dropdown .dropdown-item").on("click", function () {
        let selectedValue = $(this).text().trim();
        let selectedId = $(this).data("id");
        $(".status-dropdown .dropdown-toggle").text(selectedValue).data("id", selectedId);
        let { fromDate, toDate, roleId, status, sortBy } = getCurrentFilters();
        loadUsers(fromDate, toDate, roleId, status, sortBy);
    });

    // Sort filter
    $(".sort-dropdown .dropdown-item").on("click", function () {
        let selectedValue = $(this).text().trim();
        let selectedSort = $(this).data("value");
        $(".sort-dropdown .dropdown-toggle").text("Sort By : " + selectedValue).data("value", selectedSort);
        let { fromDate, toDate, roleId, status, sortBy } = getCurrentFilters();
        loadUsers(fromDate, toDate, roleId, status, sortBy);
    });

    // Date apply
    $(".date-range").on("apply.daterangepicker", function (ev, picker) {
        let fromDate = picker.startDate.format("YYYY-MM-DD");
        let toDate = picker.endDate.format("YYYY-MM-DD");
        $(this).val(picker.startDate.format("DD/MM/YYYY") + " - " + picker.endDate.format("DD/MM/YYYY"))
            .data("from", fromDate).data("to", toDate);
        let { roleId, status, sortBy } = getCurrentFilters();
        loadUsers(fromDate, toDate, roleId, status, sortBy);
    });

    // Date clear
    $(".date-range").on("cancel.daterangepicker", function (ev, picker) {
        $(this).val("").data("from", null).data("to", null);
        let { roleId, status, sortBy } = getCurrentFilters();
        loadUsers(null, null, roleId, status, sortBy);
    });

    // Default load
    $(".sort-dropdown .dropdown-toggle").text("Sort By : Ascending").data("value", "ASCENDING");
    loadUsers(null, null, null, null, "ASCENDING");

});



//  Validation
function validateUserForm(formId) {
    let isValid = true;
    let selectors = formId === "addUserForm"
        ? ["#addFirstName", "#addLastName", "#addUsername", "#addEmail", "#addPassword", "#addConfirmPassword", "#addPhone", "#addRoleId","#UserProfileImage"]
        : ["#editFirstName", "#editLastName", "#editUsername", "#editEmail", "#editPhone", "#editRoleId",];

    // Password confirmation check (only for Add User form)
    if (formId === "addUserForm") {
        let pass = $("#addPassword").val();
        let confirm = $("#addConfirmPassword").val();
        if (pass !== confirm) {
            showTicketError($("#addConfirmPassword"), "Passwords do not match");
            isValid = false;
        }
    }

    selectors.forEach(function (id) {
        let $el = $(id);
        let value = $el.val()?.trim();

        if (!value) {
            showTicketError($el, "This field is required");
            isValid = false;
        } else {
            // Extra validation for specific fields
            if ($el.is("#addEmail, #editEmail") && !isValidEmail(value)) {
                showTicketError($el, "Invalid email format");
                isValid = false;
            } else if ($el.is("#addPhone, #editPhone") && !isValidPhone(value)) {
                showTicketError($el, "Invalid phone number");
                isValid = false;
            } else {
                clearUserError($el);
            }
        }
    });

    return isValid;
}

// Email validation regex
function isValidEmail(email) {
    let regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Phone validation regex (10 digits, allows +91 etc.)
function isValidPhone(phone) {
    let regex = /^(\+?\d{1,3}[- ]?)?\d{10}$/;
    return regex.test(phone);
}

function attachUserValidationHandlers() {
    $(
        "#addFirstName, #addLastName, #addUsername, #addEmail, #addPassword, #addConfirmPassword, #addPhone, #addRoleId,#UserProfileImage " +
        "#editFirstName, #editLastName, #editUsername, #editEmail, #editPhone, #editRoleId"
    ).on("input change blur", function () {
        if ($(this).val() && $(this).val().trim() !== "") {
            clearUserError($(this));
        }
    });
}

function showTicketError($el, message) {
    clearUserError($el);
    $el.addClass("is-invalid");
    // just text message (removed error icon)
    let $error = $("<span class='text-danger error-msg d-block'>" + message + "</span>");
    $el.after($error);
}

function clearUserError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}

function clearUserFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
}
// Add User Form Submit
// ---------- Add User ----------
$("#addUserForm").off("submit").on("submit", function (e) {
    e.preventDefault();
    if (!validateUserForm("addUserForm")) return;

    var formData = new FormData();
    formData.append("action", "INSERT");
    formData.append("FirstName", $("#addFirstName").val().trim());
    formData.append("LastName", $("#addLastName").val().trim());
    formData.append("Username", $("#addUsername").val().trim());
    formData.append("Email", $("#addEmail").val().trim());
    formData.append("Password", $("#addPassword").val());
    formData.append("PhoneNo", $("#addPhone").val().trim());
    formData.append("RoleId", $("#addRoleId").val());
    formData.append("IsActive", $("#addStatus").val() === "true");

    // Add Image file if uploaded
    var fileInput = $("#UserProfileImage")[0].files[0];
    if (fileInput) formData.append("Files", fileInput);

    $.ajax({
        url: "/User/UserIUD",
        type: "POST",
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res && res.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Success',
                    text: res.message || "User added successfully!"
                }).then(() => {
                    $("#addUserModal").modal("hide");
                    $("#addUserForm")[0].reset();
                    clearUserFormErrors($("#addUserForm"));
                    location.reload();
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: res && res.message ? res.message : "Error adding user"
                });
            }
        },
        error: function (xhr) {
            Swal.fire({
                icon: 'error',
                title: 'Error occurred',
                text: xhr.responseText || xhr.statusText
            });
        }
    });
});

// Edit User Form Submit
// Edit User Form Submit
$("#editUserForm").on("submit", function (e) {
    e.preventDefault();
    if (!validateUserForm("editUserForm")) return;

    var formData = new FormData();
    formData.append("action", "UPDATE");
    formData.append("Id", $("#editUserId").val());
    formData.append("FirstName", $("#editFirstName").val().trim());
    formData.append("LastName", $("#editLastName").val().trim());
    formData.append("Username", $("#editUsername").val().trim());
    formData.append("Email", $("#editEmail").val().trim());
    formData.append("PhoneNo", $("#editPhone").val().trim());
    formData.append("RoleId", $("#editRoleId").val());
    formData.append("IsActive", $("#editIsActive").val());
    formData.append("UserProfile", $("#editUserProfile").val());

    var fileInput = $("#editUserProfileImage")[0]?.files[0];
    if (fileInput) formData.append("Files", fileInput);

    $.ajax({
        url: "/User/UserIUD",
        type: "POST",
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res && res.success) {
                Swal.fire({ icon: 'success', title: 'Success', text: res.message || "User updated successfully!" })
                    .then(() => {
                        $("#editUserModal").modal("hide");
                        $("#editUserForm")[0].reset();
                        clearUserFormErrors($("#editUserForm"));
                        location.reload();
                    });
            } else {
                Swal.fire({ icon: 'error', title: 'Error', text: res && res.message ? res.message : "Error updating user" });
            }
        },
        error: function (xhr) {
            Swal.fire({ icon: 'error', title: 'Error occurred', text: xhr.responseText || xhr.statusText });
        }
    });
});


$(document).on("click", ".edit-user", function () {
    let userId = $(this).data("id");

    $.ajax({
        url: '/User/GetUserById',
        type: 'GET',
        data: { id: userId },
        success: function (user) {
            if (user) {
                $("#editUserId").val(user.id);
                $("#editFirstName").val(user.firstName);
                $("#editLastName").val(user.lastName);
                $("#editUsername").val(user.username);
                $("#editEmail").val(user.email);
                $("#editPhone").val(user.phoneNo);
                loadRoles(user.roleId, "editRoleId");
                let statusValue = (user.isActive === 1 || user.isActive === true || user.isActive === "1") ? "true" : "false";
                $("#editIsActive").val(statusValue);

                let imagePath = user.userProfile ? user.userProfile : "../assets/img/profiles/avatar-30.jpg";
                $("#editProfilePreview").attr("src", imagePath);
                $("#editUserProfile").val(user.userProfile); // keep old path

                $("#editUserModal").modal("show");
            }
        },
        error: function (xhr) {
            console.error("Error fetching user details.", xhr.responseText);
        }
    });
});
// Live preview new image upload
$("#editUserProfileImage").on("change", function () {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            $("#editProfilePreview").attr("src", e.target.result);
        }
        reader.readAsDataURL(file);
    }
});

// Remove image (reset to default)
$("#removeEditProfile").on("click", function () {
    $("#editProfilePreview").attr("src", "../assets/img/profiles/avatar-30.jpg");
    $("#editUserProfile").val(""); // clear old path
    $("#editUserProfileImage").val(""); // clear new file
});


$("#addUserModal").on("shown.bs.modal", function () {
    loadRoles(null, "addRoleId");
});


// Load roles into a dropdown
function loadRoles(selectedValue = null, elementId = "addRoleId") {
    $.ajax({
        url: '/Master/GetRoleMasters',
        type: 'GET',
        success: function (data) {
            bindDropdown(elementId, data, "id", "roleMasterName", selectedValue);
            if (selectedValue) {
                $("#" + elementId).val(selectedValue).trigger("change");
            }
        },
        error: function () {
            console.error("Error loading roles.");
        }
    });
}

function bindDropdown(elementId, data, valueField, textField, selectedValue = null) {
    var dropdown = $("#" + elementId);
    dropdown.empty();
    dropdown.append('<option value="">Select</option>');
    $.each(data, function (i, item) {
        dropdown.append('<option value="' + item[valueField] + '">' + item[textField] + '</option>');
    });

    if (selectedValue) {
        dropdown.val(selectedValue);
    }
}


$(document).on("click", ".view-user", function () {
    let userId = $(this).data("id");

    $.ajax({
        url: '/User/GetUserById',
        type: 'GET',
        data: { id: userId },
        success: function (user) {
            if (!user) {
                alert("User not found");
                return;
            }

            // Fill modal
            $("#viewUserImage").attr("src", user.userProfile || "/uploads/user/default.png");
            $("#viewUserFullName").text(user.firstName + " " + user.lastName);
            $("#viewUserRole").text(user.roleName || "-");
            $("#viewUsername").text(user.username || "-");
            $("#viewEmail").text(user.email || "-");
            $("#viewPhone").text(user.phoneNo || "-");
            $("#viewStatus").text(user.isActive ? "Active" : "Inactive");
            $("#viewCreatedDate").text(user.createdDateFormat || "-");

            // Show modal
            $("#viewUserModal").modal("show");
        },
        error: function (xhr) {
            alert("Error fetching user details: " + xhr.responseText);
        }
    });
});



let deleteUserId = null;

// open delete modal
$(document).on("click", ".delete-user", function () {
    deleteUserId = $(this).data("id");
    $("#delete_modal").modal("show");
});

// ---------- Delete User ----------
$("#confirmDeleteBtn").off("click").on("click", function () {
    if (!deleteUserId) return;

    $.ajax({
        url: "/User/UserIUD",
        type: "POST",
        data: { action: "DELETE", Id: deleteUserId },
        dataType: "json",
        success: function (res) {
            if (res && res.success) {
                 $("#delete_modal").modal("hide");
                location.reload();
                loadUsers(); // refresh table
            } else {
                alert(res && res.message ? res.message : "Error deleting user");
            }
        },
        error: function (xhr) {
            alert("Error occurred: " + (xhr.responseText || xhr.statusText));
        }
    });
});


//Code For Export File To Excel Or Pdf
var ExportUtils = {
    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        let doc = new jsPDF();
        let table = document.getElementById(tableId);

        // --- Add Today’s Date Top-Right ---
        let today = new Date();
        let formattedDate = today.toLocaleDateString("en-GB"); // dd/mm/yyyy
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text("Date: " + formattedDate, 195, 15, { align: "right" });

        let headers = Array.from(table.querySelectorAll("thead th"))
            .slice(0, -1)
            .map(th => th.innerText);

        let data = Array.from(table.querySelectorAll("tbody tr")).map(tr => {
            let cells = Array.from(tr.querySelectorAll("td")).slice(0, -1);
            return cells.map((td, i) => {
                let text = td.innerText.trim();

                // If column name is Amount → format
                if (headers[i] === "Amount") {
                    let num = parseFloat(text.replace(/[^0-9.]/g, "")) || 0;
                    return num.toLocaleString("en-IN");
                }
                return text;
            });
        });

        // Render table below date
        doc.autoTable({
            head: [headers],
            body: data,
            startY: 25 // move table below date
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
