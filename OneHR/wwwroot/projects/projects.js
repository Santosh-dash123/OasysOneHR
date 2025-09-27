$(document).ready(function () {

    loadClients();
    loadPriorities();
    loadProjects();
    $('.datetimepicker').datepicker({
        format: "dd/mm/yyyy",
        autoclose: true,
        todayHighlight: true
    });
    $("#member-tab").addClass("disabled").attr("disabled", true);

    $(".nav-link.disabled").on("click", function (e) {
        e.preventDefault();
        return false;
    });

    //attachValidationHandlers(); //This Method Call For Remove Error Message On Typing
});


function bindDropdown(elementId, data, valueField, textField) {
    var $dropdown = $("#" + elementId);
    $dropdown.empty();
    $dropdown.append('<option value="">--Select--</option>');

    $.each(data, function (i, item) {
        $dropdown.append('<option value="' + item.id + '">' + item.name + '</option>');
    });
}
function loadClients() {
    $.ajax({
        url: '/Master/GetClients',
        type: 'GET',
        success: function (data) {
            bindDropdown("ClientId", data, "id", "name");
        }
    });
}
function loadPriorities() {
    $.ajax({
        url: '/Master/GetPriorities',
        type: 'GET',
        success: function (data) {
            bindDropdown("PriorityId", data, "id", "name");
        }
    });
}
function enableTab(tabId) {
    $("#" + tabId).removeClass("disabled").attr("disabled", false);
}

function goToTab(tabId) {
    var tabTrigger = new bootstrap.Tab(document.querySelector("#" + tabId));
    tabTrigger.show();
}
function ValidateAccessTab() {
    let status = $("#member select").val();
    if (!status) {
        showError($("#member select"), "Status is required");
        return;
    }
    SaveProject();
}
function getTagifyIds(selector) {
    let val = $(selector).val(); // Tagify stores JSON here
    if (!val) return "";
    try {
        let arr = JSON.parse(val);
        return arr.map(x => x.id).join(","); // "4,1,2"
    } catch {
        return "";
    }
}

function SaveProject() {
   

    var formData = new FormData();

    // Basic Info Tab
    formData.append("ProjectName", $("#Name").val());
    formData.append("ClientId", $("#ClientId").val());
    formData.append("StartDate", $("#StartDate").val());
    formData.append("EndDate", $("#EndDate").val());
    formData.append("PriorityId", $("#PriorityId").val());
    formData.append("ProjectValue", $("#ProjectValue").val());
    formData.append("PriceType", $("#PriceType").val());
    formData.append("Description", $("#Description").val());
    formData.append("IsActive", true);

    // File Uploads
    var fileInput = $("#UploadFiles")[0].files[0];
    if (fileInput) formData.append("UploadFiles", fileInput);

    var logoFile = $("#ProjectImage")[0].files[0];
    if (logoFile) formData.append("ProjectImage", logoFile);

    // Members Tab
    //formData.append("Teams", $("#teams").val());
    //formData.append("Leads", $("#leads").val());
    //formData.append("Manager", $("#manager").val());
    //formData.append("Tags", $("#tags").val());
    //formData.append("Status", $("#status").val());
    formData.append("Teams", getTagifyIds("#teams"));
    formData.append("Leads", getTagifyIds("#leads"));
    formData.append("Manager", getTagifyIds("#manager"));
    formData.append("Tags", getTagifyIds("#tags"));
    formData.append("Status", $("#status").val());
    formData.append("Action", "INSERT");

    $.ajax({
        url: '/Projects/SaveProject',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            if (response.success) {
                alert(response.message);
                $("#add_project").modal("hide");
                window.location.reload();
            } else {
                alert(response.message);
            }
        },
        error: function (err) {
            console.log(err);
            alert("Error while saving project");
        }
    });
}
function loadProjects(sortBy = null, status = null) {
    $.ajax({
        url: '/Projects/GetProjectList',
        type: 'GET',
        data: { sortBy: sortBy, status: status },
        dataType: 'json',
        success: function (data) {
            let tbody = $("#ProjectsTable tbody");
            tbody.empty();

            if (data.length === 0) {
                tbody.append(`<tr><td colspan="9" class="text-center">No projects found</td></tr>`);
                return;
            }

            $.each(data, function (i, project) {
                let slno = i + 1;

                let projectImage = project.projectImage && project.projectImage !== ""
                    ? project.projectImage
                    : "../assets/img/profiles/avatar-30.jpg";

                let priorityText = "Low";
                let priorityClass = "success";
                if (project.priorityId === 1) { priorityText = "High"; priorityClass = "danger"; }
                else if (project.priorityId === 2) { priorityText = "Medium"; priorityClass = "warning"; }

                tbody.append(`
                    <tr>
                        <td>PRO-${project.id}</td>
                        <td><h6 class="fw-medium"><a href="#">${project.projectName || "Untitled"}</a></h6></td>
                        <td>
                            <div class="d-flex align-items-center file-name-icon">
                                <a href="javascript:void(0);" class="avatar avatar-sm border avatar-rounded">
                                    <img src="${projectImage}" class="img-fluid" alt="img">
                                </a>
                                <div class="ms-2">
                                    <h6 class="fw-normal"><a href="javascript:void(0);">Leader TBD</a></h6>
                                </div>
                            </div>
                        </td>
                        <td>
                            <div class="avatar-list-stacked avatar-group-sm">
                                <span class="avatar avatar-rounded">
                                    <img class="border border-white" src="../assets/img/profiles/avatar-02.jpg" alt="img">
                                </span>
                                <a class="avatar bg-primary avatar-rounded text-fixed-white fs-12 fw-medium" href="javascript:void(0);">
                                    +0
                                </a>
                            </div>
                        </td>
                        <td>${project.endDate ? new Date(project.endDate).toLocaleDateString() : "N/A"}</td>
                        <td>
                            <span class="badge badge-${priorityClass} d-inline-flex align-items-center badge-xs">
                                <i class="ti ti-point-filled me-1"></i>${priorityText}
                            </span>
                        </td>
                        <td>
                            <span class="badge badge-${project.isActive ? "success" : "danger"} d-inline-flex align-items-center badge-xs">
                                <i class="ti ti-point-filled me-1"></i>${project.isActive ? "Active" : "Inactive"}
                            </span>
                        </td>
                        <td>
                            <div class="action-icon d-inline-flex">
                                <a href="javascript:void(0);" class="me-2" onclick="editProjectt(${project.id})">
                                    <i class="ti ti-edit"></i>
                                </a>
                                <a href="javascript:void(0);" class="delete-btn" onclick="deleteProject(${project.id})">
                                    <i class="ti ti-trash"></i>
                                </a>
                            </div>
                        </td>
                    </tr>
                `);
            });
        },
        error: function (xhr, status, error) {
            console.error("Error loading projects:", error);
        }
    });
}



//EDIT PROJECTS MODAL
let editingProjectId = null;
let viewingContactId = null;

// Edit Project Function - Called when edit button is clicked
function editProjectt(id) {
    editingProjectId = id;

    $.ajax({
        url: '/Projects/GetProjectList',
        type: 'GET',
        data: { id: id },
        success: function (project) {
            /*if (project && project.length > 0) { */
            if (project) {
                populateProjectEditForm(project);
                $('#edit_project').modal('show');
            } else {
                alert('Project not found');
            }
        },
        error: function (err) {
            console.error(err);
            alert('Error fetching project data');
        }
    });
}

//bind the data in edit modal 
function populateProjectEditForm(projectList) {
    var project = projectList[0];
    $("#ProjectNameEdit").val(project.projectName || "");
    $("#ClientEdit").val(project.clientId || "");
    $("#StartDateEdit").val(project.startDate ? formatDateForInput(project.startDate) : "");
    $("#EndDateEdit").val(project.endDate ? formatDateForInput(project.endDate) : "");
    $("#PriorityEdit").val(project.priorityId || "");
    $("#ProjectValueEdit").val(project.projectValue || "");
    $("#PriceTypeEdit").val(project.priceType || "");

    $("#DescriptionEdit").text(project.description || "");

    if (project.projectImage) {
        $("#ProjectLogoEdit").attr("src", project.projectImage);
    }
    if (project.uploadFiles) {
        $("#UploadFilesEdit").attr("src", project.uploadFiles);
    }

}


// Update Project Function
function UpdateProjects() {
    if (!editingProjectId) {
        alert("No project selected for editing");
        return;
    }

    const formData = new FormData();

    formData.append("Id", editingProjectId);
    formData.append("ProjectName", $("#ProjectNameEdit").val().trim());
    formData.append("ClientId", $("#ClientEdit").val());
    formData.append("StartDate", $("#StartDateEdit").val());
    formData.append("EndDate", $("#EndDateEdit").val());
    formData.append("PriorityId", $("#PriorityEdit").val());
    formData.append("ProjectValue", $("#ProjectValueEdit").val());
    formData.append("PriceType", $("#PriceTypeEdit").val());
    formData.append("Description", $("#DescriptionEdit").val().trim());

    const logoFile = $("#ProjectLogoEdit")[0].files[0];
    if (logoFile) formData.append("ProjectImage", logoFile);

    const uploadFile = $("#UploadFilesEdit")[0].files[0];
    if (uploadFile) formData.append("UploadFiles", uploadFile);


    formData.append("IsActive", $("#StatusEdit").val());

    formData.append("Action", "EDIT");

    $.ajax({
        url: '/Projects/SaveProject',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function () {
            alert("Project updated successfully!");
            $("#edit_project").modal("hide");

            window.location.reload();
        },
        error: function (err) {
            console.error(err);
            alert("Error updating project");
        }
    });
}

//Code For Delete Project
function deleteProject(id) {
    debugger;
    var isConfirm = confirm("Are you sure you want to delete this project?");
    if (!isConfirm) {
        return;
    }
    let formData = new FormData();
    formData.append("Id", id);
    formData.append("Action", "DELETE");
    $.ajax({
        url: '/Projects/SaveProject',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            alert("Project Deleted Successfully!");
            window.location.reload();
        },
        error: function (err) {
            console.log(err);
            alert("Error while edit contact");
        }
    });
}


function formatDateForInput(dateString) {
    if (!dateString) return "";

    let date = new Date(dateString);
    if (isNaN(date)) return "";
    let year = date.getFullYear();
    let month = String(date.getMonth() + 1).padStart(2, '0');
    let day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}


//Export File To Excel Or Pdf
var ExportUtils = {
    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        var doc = new jsPDF();
        var table = document.getElementById(tableId);

        var data = [];
        var headers = [];
        table.querySelectorAll("thead tr th").forEach(th => headers.push(th.innerText));
        data.push(headers);
        table.querySelectorAll("tbody tr").forEach(tr => {
            var row = [];
            tr.querySelectorAll("td").forEach(td => row.push(td.innerText));
            data.push(row);
        });

        doc.autoTable({
            head: [headers],
            body: data.slice(1),
        });

        doc.save(tableId + ".pdf");
    },

    exportTableToExcel: function (tableId) {
        var table = document.getElementById(tableId);
        var html = table.outerHTML.replace(/ /g, '%20');

        var a = document.createElement('a');
        a.href = 'data:application/vnd.ms-excel,' + html;
        a.download = tableId + '.xls';
        a.click();
    }
}


//Filter status filteration Active and Inactive
$(document).on("click", ".filter-status", function () {
    var selectedStatus = $(this).data("status") === "" ? null : $(this).data("status");
    loadProjects(null, selectedStatus);
});

//Sort by
$(document).on("click", ".filter-sort", function () {
    var selectedSort = $(this).data("sort") || null;
    loadProjects(selectedSort, null);
});

function ValidateSocialProfileTab() {
    enableTab("member-tab");
    goToTab("member-tab");
}
//validation when add project
function ValidateProjectForm() {
    let isValid = true;

    // Required text fields
    ["#Name", "#StartDate", "#EndDate", "#ProjectValue", "#PriceType"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val().trim()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });
    // Dropdown validation
    ["#ClientId", "#PriorityId"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val()) {
            showError($el, "Please select a value");
            isValid = false;
        } else {
            clearError($el);
        }
    });
    // Start Date & End Date format (dd/mm/yyyy)
    let $start = $("#StartDate");
    let $end = $("#EndDate");
    let dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;

    //if (!$start.val().trim() || !dateRegex.test($start.val())) {
    //    showError($start, "Enter Start Date in dd/mm/yyyy format");
    //    isValid = false;
    //} else {
    //    clearError($start);
    //}

    //if (!$end.val().trim() || !dateRegex.test($end.val())) {
    //    showError($end, "Enter End Date in dd/mm/yyyy format");
    //    isValid = false;
    //} else {
    //    clearError($end);
    //}

    // Project Value validation
    let $value = $("#ProjectValue");
    if ($value.val().trim()) {
        let num = parseFloat($value.val().replace(/[^0-9.]/g, ''));
        if (isNaN(num) || num <= 0) {
            showError($value, "Enter a valid project value");
            isValid = false;
        } else {
            clearError($value);
        }
    }

    // Project Logo validation
    let $logo = $("#ProjectImage");
    if ($logo.get(0).files.length === 0) {
        showError($logo, "Please upload a project logo");
        isValid = false;
    } else {
        clearError($logo);
    }

    // File size validation (optional)
    let $file = $("#UploadFiles");
    if ($file.get(0).files.length > 0) {
        let f = $file.get(0).files[0];
        if (f.size > 4 * 1024 * 1024) {
            showError($file, "File must be less than 4MB");
            isValid = false;
        } else {
            clearError($file);
        }
    }

    //  Validate Members Tab
    //["#teams", "#leads", "#manager", "#tags"].forEach(function (id) {
    //    let $el = $(id);
    //    if (!$el.val().trim()) {
    //        showError($el, "This field is required");
    //        isValid = false;
    //    } else {
    //        clearError($el);
    //    }
    //});

    //let $status = $("#status");
    //if (!$status.val() || $status.val() === "Select") {
    //    showError($status, "Please select status");
    //    isValid = false;
    //} else {
    //    clearError($status);
    //}

    if (isValid) {
        enableTab("member-tab");
        goToTab("member-tab");
    }
}
//function ValidateProjectForm() {
//    let isValid = true;

//    // Required text fields
//    ["#Name", "#StartDate", "#EndDate", "#ProjectValue", "#PriceType"].forEach(function (id) {
//        let $el = $(id);
//        if (!$el.val().trim()) {
//            showError($el, "This field is required");
//            isValid = false;
//        } else {
//            clearError($el);
//        }
//    });

//    // Dropdown validation
//    ["#ClientId", "#PriorityId"].forEach(function (id) {
//        let $el = $(id);
//        if (!$el.val()) {
//            showError($el, "Please select a value");
//            isValid = false;
//        } else {
//            clearError($el);
//        }
//    });

//    // Start Date & End Date format (dd/mm/yyyy)
//    let $start = $("#StartDate");
//    let $end = $("#EndDate");
//    let dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;

//    if (!$start.val().trim()) {
//        showError($start, "Start Date is required");
//        isValid = false;
//    } else if (!dateRegex.test($start.val())) {
//        showError($start, "Enter Start Date in dd/mm/yyyy format");
//        isValid = false;
//    } else {
//        clearError($start);
//    }

//    if (!$end.val().trim()) {
//        showError($end, "End Date is required");
//        isValid = false;
//    } else if (!dateRegex.test($end.val())) {
//        showError($end, "Enter End Date in dd/mm/yyyy format");
//        isValid = false;
//    } else {
//        clearError($end);
//    }

//    // Validate Project Value (must be number)
//    let $value = $("#ProjectValue");
//    if ($value.val().trim()) {
//        let num = parseFloat($value.val().replace(/[^0-9.]/g, '')); // remove $ and check number
//        if (isNaN(num) || num <= 0) {
//            showError($value, "Enter a valid project value");
//            isValid = false;
//        } else {
//            clearError($value);
//        }
//    }

//    // Description validation (summernote)
//    //let desc = $("#Description").summernote("code").replace(/<[^>]*>/g, '').trim();
//    //if (!desc) {
//    //    showError($("#Description"), "Description is required");
//    //    isValid = false;
//    //} else {
//    //    clearError($("#Description"));
//    //}

//    // Project Logo required
//    let $logo = $("#ProjectImage");
//    if ($logo.get(0).files.length === 0) {
//        showError($logo, "Please upload a project logo");
//        isValid = false;
//    } else {
//        clearError($logo);
//    }

//    // Files optional but size check if uploaded
//    let $file = $("#UploadFiles");
//    if ($file.get(0).files.length > 0) {
//        let f = $file.get(0).files[0];
//        if (f.size > 4 * 1024 * 1024) {
//            showError($file, "File must be less than 4MB");
//            isValid = false;
//        } else {
//            clearError($file);
//        }
//    }

//    return isValid;
//}

// Show & clear error helpers
function showError($el, message) {
    $el.addClass("is-invalid");

    // find the closest .mb-3 (your wrapper div) and append error inside it
    let $wrapper = $el.closest(".mb-3");
    if ($wrapper.find(".invalid-feedback").length === 0) {
        $wrapper.append(`<div class="invalid-feedback d-block">${message}</div>`);
    } else {
        $wrapper.find(".invalid-feedback").text(message);
    }
}

function clearError($el) {
    $el.removeClass("is-invalid");
    $el.closest(".mb-3").find(".invalid-feedback").remove();
}

// Load tags on DOM ready
document.addEventListener("DOMContentLoaded", function () {
    fetch("/Master/GetTags")
        .then(res => res.json())
        .then(data => {
            let whitelist = data.map(t => ({ value: t.name, id: t.id }));
            bindTagify("#tags", whitelist);
            //bindTagify("#tagsEdit", whitelist);
        });
});

// Load team member on DOM ready
document.addEventListener("DOMContentLoaded", function () {
    fetch("/Master/GetTeamMember")
        .then(res => res.json())
        .then(data => {
            let whitelist = data.map(t => ({ value: t.name, id: t.id }));
            bindTagify("#teams", whitelist);
            bindTagify("#tagsEdit", whitelist);
        });
});

// Load team lead on DOM ready
document.addEventListener("DOMContentLoaded", function () {
    fetch("/Master/GetTeamLead")
        .then(res => res.json())
        .then(data => {
            let whitelist = data.map(t => ({ value: t.name, id: t.id }));
            bindTagify("#leads", whitelist);
            bindTagify("#tagsEdit", whitelist);
        });
});

// Load team lead on DOM ready
document.addEventListener("DOMContentLoaded", function () {
    fetch("/Master/GetManager")
        .then(res => res.json())
        .then(data => {
            let whitelist = data.map(t => ({ value: t.name, id: t.id }));
            bindTagify("#manager", whitelist);
            bindTagify("#tagsEdit", whitelist);
        });
});

