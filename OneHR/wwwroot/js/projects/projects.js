$(document).ready(function () {

    loadClients();
    loadPrioritiesp();
    loadProjects();
    loadPStatus();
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
        $dropdown.append('<option value="' + item[valueField] + '">' + item[textField] + '</option>');
    });
}
function loadClients() {
    $.ajax({
        url: '/Master/GetClients',
        type: 'GET',
        success: function (data) {
            bindDropdown("ClientId", data, "id", "name");
            bindDropdown("ClientEdit", data, "id", "name");    // Edit modal
        }
    });
}
function loadPrioritiesp() {
    $.ajax({
        url: '/Master/GetPriorities',
        type: 'GET',
        success: function (data) {
            bindDropdown("PriorityId", data, "id", "name");
            bindDropdown("PriorityEdit", data, "id", "name");  // Edit modal
        }
    });
}
function loadPStatus(selectedValue = null) {
    $.ajax({
        url: '/Master/GetStatus',
        type: 'GET',
        success: function (data) {
            let filteredData = data.slice(0, 4);
            bindDropdown("status", filteredData, "statusId", "statusName", selectedValue);
            bindDropdown("StatusEdit", filteredData, "statusId", "statusName", selectedValue); // Edit modal
        }

    });
}
function showErrorss(input, message) {
    $(input).addClass("is-invalid");
    if (!$(input).next(".invalid-feedback").length) {
        $(input).after('<div class="invalid-feedback">' + message + '</div>');
    }
}

function clearErrorr(input) {
    $(input).removeClass("is-invalid");
    $(input).next(".invalid-feedback").remove();
}
function enableTab(tabId) {
    $("#" + tabId).removeClass("disabled").attr("disabled", false);
}

function goToTab(tabId) {
    var tabTrigger = new bootstrap.Tab(document.querySelector("#" + tabId));
    tabTrigger.show();
}
function showErrorss(element, message) {
    // remove previous error if any
    element.next(".text-danger").remove();
    // show error message
    element.after("<div class='text-danger'>" + message + "</div>");
    element.focus();
}

function ValidateAccessTab() {
    $(".text-danger").remove(); // clear previous errors

    let teams = $("#teams").val().trim();
    if (!teams) {
        showErrorss($("#teams"), "Team Members are required");
        return;
    }

    let leads = $("#leads").val().trim();
    if (!leads) {
        showErrors($("#leads"), "Team Leader is required");
        return;
    }

    let manager = $("#manager").val().trim();
    if (!manager) {
        showErrors($("#manager"), "Project Manager is required");
        return;
    }

    let tags = $("#tags").val().trim();
    if (!tags) {
        showErrors($("#tags"), "Tags are required");
        return;
    }

    let status = $("#status").val();
    if (!status) {
        showErrors($("#status"), "Status is required");
        return;
    }

    // If all validations pass → show confirmation
    Swal.fire({
        title: "Are you sure?",
        text: "Do you want to submit this form?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, Submit!"
    }).then((result) => {
        if (result.isConfirmed) {
            
            SaveProject();

        }
    });

  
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
// Live preview when file is selected
$("#ProjectImage").on("change", function () {
    var file = this.files[0];
    if (file) {
        var reader = new FileReader();
        reader.onload = function (e) {
            $("#profilePreview").attr("src", e.target.result); // show preview
        };
        reader.readAsDataURL(file);
    }
});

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
    formData.append("Description", $("#Description").summernote("code"));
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
// This js for selected the Dropdown value in Status Filter
$(document).on("click", ".filter-status", function (e) {
    e.preventDefault();
    let selectedText = $(this).text();
    let selectedStatus = $(this).data("status");

    // update button text
    $(this).closest(".dropdown").find(".dropdown-toggle").html(selectedText);

    // call your load function
    loadProjects(null, selectedStatus);
});
// This js for selected the Dropdown value in Sort by Filter
$(document).on("click", ".filter-sort", function (e) {
    e.preventDefault();
    let selectedText = $(this).text();
    let selectedSort = $(this).data("sort");

    // update button text
    $(this).closest(".dropdown").find(".dropdown-toggle").html("Sort By : " + selectedText);

    // call your load function
    loadProjects(selectedSort, null);
});

function loadProjects(sortBy = null, status = null) {
    $.ajax({
        url: '/Projects/GetProjectList',
        type: 'GET',
        data: { sortBy: sortBy, status: status },
        dataType: 'json',
        success: function (projects) {
            let table = $("#ProjectsTable").DataTable();  // get instance
            table.clear();

            if (!projects || projects.length === 0) {
                table.row.add([
                    `<div class="text-center">No projects found</div>`,
                    "", "", "", "", "", "", "", ""
                ]).draw();
                return;
            }

            $.each(projects, function (i, project) {
                let slno = i + 1;

                let LeadImage = project.leadImg && project.leadImg !== ""
                    ? project.leadImg
                    : "../assets/img/profiles/avatar-30.jpg";
                let assignedteam = project.assignedTo
                    ? project.assignedTo.split(',').map((fullName, index) => {
                        let [info, profile] = fullName.trim().split('|');
                        let parts = info.split(" - ");   // ["Harihara", "Human Resources-HR Manager"]
                        let deptDesig = parts[1] ? parts[1].split("-") : [];
                        // Tooltip content
                        let tooltipContent = `
                     <div><strong>${parts[0]}</strong></div>
                      ${deptDesig[0] ? `<div>- ${deptDesig[0].trim()}</div>` : ""}
                      ${deptDesig[1] ? `<div>- ${deptDesig[1].trim()}</div>` : ""}`;
                        // Avatar span
                        return `
                      <span class="avatar avatar-rounded bg-light border border-white text-dark"
                        data-bs-toggle="tooltip" data-bs-placement="top"  data-bs-html="true"
                        title="${tooltipContent}"> ${profile
                        ? `<img src="${profile}" alt="${parts[0]}" class="avatar-img rounded-circle">`
                        : parts[0].charAt(0).toUpperCase()}
                       </span>`;
                     }).slice(0, 3).join('')   // show only first 3
                     : "";

                // Count how many extra members
                let extraCount = project.assignedTo
                    ? project.assignedTo.split(',').length - 3
                    : 0;

                let priorityText = "Low";
                let priorityClass = "success";
                if (project.priorityId === 1) { priorityText = "High"; priorityClass = "danger"; }
                else if (project.priorityId === 2) { priorityText = "Medium"; priorityClass = "warning"; }

                table.row.add([
                    `<span class="d-block text-center">${slno}</span>`,
                    `<a href="/ProjectDetails/ProjectDetails?ProjectId=${project.id}" class="text-decoration-none">PRO-${project.id}</a>`,
                    `<h6 class="fw-medium">
                        <a href="/ProjectDetails/ProjectDetails?ProjectId=${project.id}">
                            ${project.projectName || "Untitled"}
                        </a>
                    </h6>`,
                    `<div class="d-flex align-items-center file-name-icon">
                        <a href="javascript:void(0);" class="avatar avatar-sm border avatar-rounded">
                            <img src="${LeadImage}" class="img-fluid" alt="img">
                        </a>
                        <div class="ms-2">
                            <h6 class="fw-normal"><a href="javascript:void(0);">${project.leadName}</a></h6>
                        </div>
                    </div>`,
                    `<div class="avatar-list-stacked avatar-group-sm">
                        ${assignedteam}${extraCount > 0
                        ? `<a class="avatar bg-primary avatar-rounded text-fixed-white fs-12 fw-medium" href="javascript:void(0);">+${extraCount}</a>`
                        : ""}</div>`,
                    project.endDate ? new Date(project.endDate).toLocaleDateString() : "N/A",
                    `<span class="badge badge-${priorityClass} d-inline-flex align-items-center badge-xs">
                        <i class="ti ti-point-filled me-1"></i>${priorityText}
                    </span>`,
                    `<span class="badge badge-${project.isActive ? "success" : "danger"} d-inline-flex align-items-center badge-xs">
                        <i class="ti ti-point-filled me-1"></i>${project.isActive ? "Active" : "Inactive"}
                    </span>`,
                    `<div class="action-icon d-inline-flex">
                        <a href="javascript:void(0);" class="me-2" onclick="editProjectt(${project.id})">
                            <i class="ti ti-edit"></i>
                        </a>
                        <a href="javascript:void(0);" class="delete-btn" onclick="deleteProject(${project.id})">
                            <i class="ti ti-trash"></i>
                        </a>
                    </div>`
                ]);
            });

            table.draw();
            $('[data-bs-toggle="tooltip"]').tooltip({
                html: true
            });
        },

        error: function (xhr) {
            console.error("Error loading projects:", xhr.responseText);
        }

    });
}

$("#ProjectLogoEdit").on("change", function () {
    var file = this.files[0];
    if (file) {
        var reader = new FileReader();
        reader.onload = function (e) {
            $("#ProjectLogoPreview").attr("src", e.target.result).show();
        };
        reader.readAsDataURL(file);
    }
});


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
function populateProjectEditForm(projectData) {
    var project = Array.isArray(projectData) ? projectData[0] : projectData;
    if (!project) return;

    $("#editingProjectId").val(project.id || "");
    $("#ProjectIdEdit").text(project.id ? `Project ID : PRO-${project.id}` : "");
    $("#ProjectNameEdit").val(project.projectName || "");
    $("#ClientEdit").val(project.clientId || "");
    $("#StartDateEdit").val(project.startDate ? formatDateForInput(project.startDate) : "");
    $("#EndDateEdit").val(project.endDate ? formatDateForInput(project.endDate) : "");
    $("#PriorityEdit").val(project.priorityId || "");
    $("#ProjectValueEdit").val(project.projectValue || "");
    $("#PriceTypeEdit").val(project.priceType || "");
    $("#DescriptionEdit").summernote("code", project.description || "");
    $("#StatusEdit").val(project.status || "");

    if (project.projectImage) {
        $("#ProjectLogoPreview").attr("src", project.projectImage).show();
        $("#ExistingProjectImage").val(project.projectImage);
    }
    if (project.uploadFiles) {
        $("#UploadFilesPreview").attr("src", project.uploadFiles).show();
        $("#ExistingUploadFiles").val(project.uploadFiles); 
    }

    //  Bind IDs but display NAMES
    setTagifyValues("#TagsEdit", project.tags, tagsProjectWhitelist);
    setTagifyValues("#TeamMembersEdit", project.teams, teamMembersWhitelist);
    setTagifyValues("#TeamLeadsEdit", project.leads, teamLeadsWhitelist);
    setTagifyValues("#ManagerEdit", project.manager, managerWhitelist);
}

// Update Project Function
function UpdateProjects() {
    let editingProjectId = $("#editingProjectId").val();  //  fetch from hidden input

    if (!editingProjectId) {
        alert("No project selected for editing");
        return;
    }

    const formData = new FormData();

    // Basic Info
    formData.append("Id", editingProjectId);
    formData.append("ProjectName", $("#ProjectNameEdit").val().trim());
    formData.append("ClientId", $("#ClientEdit").val());
    formData.append("StartDate", $("#StartDateEdit").val());
    formData.append("EndDate", $("#EndDateEdit").val());
    formData.append("PriorityId", $("#PriorityEdit").val());
    formData.append("ProjectValue", $("#ProjectValueEdit").val());
    formData.append("PriceType", $("#PriceTypeEdit").val());
    formData.append("Description", $("#DescriptionEdit").summernote("code")); // ✅ Summernote content

    // File Uploads
    const logoFile = $("#ProjectLogoEdit")[0].files[0];
    if (logoFile) {
        formData.append("ProjectImage", logoFile);
    } else {
        formData.append("ProjectImage", $("#ExistingProjectImage").val()); // ✅ keep existing
    }

    const uploadFile = $("#UploadFilesEdit")[0].files[0];
    if (uploadFile) {
        formData.append("UploadFiles", uploadFile);
    } else {
        formData.append("UploadFiles", $("#ExistingUploadFiles").val()); // ✅ keep existing
    }


    // Members Tab (Tagify fields)
    formData.append("Teams", getTagifyIds("#TeamMembersEdit"));
    formData.append("Leads", getTagifyIds("#TeamLeadsEdit"));
    formData.append("Manager", getTagifyIds("#ManagerEdit"));
    formData.append("Tags", getTagifyIds("#TagsEdit"));

    // Status (make sure your dropdown has id="StatusEdit")
    formData.append("Status", $("#StatusEdit").val());
    formData.append("IsActive", true);

    // Action
    formData.append("Action", "UPDATE");

    $.ajax({
        url: '/Projects/SaveProject',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res.success) {
                alert(res.message);
                $("#edit_project").modal("hide");
                window.location.reload();
            } else {
                alert("Failed: " + res.message);
            }
        },
        error: function (err) {
            console.error(err);
            alert("Error updating project");
        }
    });
}

//Code For Delete Project
function deleteProject(id) {
    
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
            showErrors($el, "This field is required");
            isValid = false;
        } else {
            clearErrorr($el);
        }
    });
    // Dropdown validation
    ["#ClientId", "#PriorityId"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val()) {
            showErrors($el, "Please select a value");
            isValid = false;
        } else {
            clearErrorr($el);
        }
    });
    // Start Date & End Date format (dd/mm/yyyy)
    let $start = $("#StartDate");
    let $end = $("#EndDate");
    let dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;

    //if (!$start.val().trim() || !dateRegex.test($start.val())) {
    //    showErrors($start, "Enter Start Date in dd/mm/yyyy format");
    //    isValid = false;
    //} else {
    //    clearErrorr($start);
    //}

    //if (!$end.val().trim() || !dateRegex.test($end.val())) {
    //    showErrors($end, "Enter End Date in dd/mm/yyyy format");
    //    isValid = false;
    //} else {
    //    clearErrorr($end);
    //}

    // Project Value validation
    let $value = $("#ProjectValue");
    if ($value.val().trim()) {
        let num = parseFloat($value.val().replace(/[^0-9.]/g, ''));
        if (isNaN(num) || num <= 0) {
            showErrors($value, "Enter a valid project value");
            isValid = false;
        } else {
            clearErrorr($value);
        }
    }

    // Project Logo validation
    let $logo = $("#ProjectImage");
    if ($logo.get(0).files.length === 0) {
        showErrors($logo, "Please upload a project logo");
        isValid = false;
    } else {
        clearErrorr($logo);
    }

    // File size validation (optional)
    let $file = $("#UploadFiles");
    if ($file.get(0).files.length > 0) {
        let f = $file.get(0).files[0];
        if (f.size > 4 * 1024 * 1024) {
            showErrors($file, "File must be less than 4MB");
            isValid = false;
        } else {
            clearErrorr($file);
        }
    }

    //  Validate Members Tab
    //["#teams", "#leads", "#manager", "#tags"].forEach(function (id) {
    //    let $el = $(id);
    //    if (!$el.val().trim()) {
    //        showErrors($el, "This field is required");
    //        isValid = false;
    //    } else {
    //        clearErrorr($el);
    //    }
    //});

    //let $status = $("#status");
    //if (!$status.val() || $status.val() === "Select") {
    //    showErrors($status, "Please select status");
    //    isValid = false;
    //} else {
    //    clearErrorr($status);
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
//            showErrors($el, "This field is required");
//            isValid = false;
//        } else {
//            clearErrorr($el);
//        }
//    });

//    // Dropdown validation
//    ["#ClientId", "#PriorityId"].forEach(function (id) {
//        let $el = $(id);
//        if (!$el.val()) {
//            showErrors($el, "Please select a value");
//            isValid = false;
//        } else {
//            clearErrorr($el);
//        }
//    });

//    // Start Date & End Date format (dd/mm/yyyy)
//    let $start = $("#StartDate");
//    let $end = $("#EndDate");
//    let dateRegex = /^\d{2}\/\d{2}\/\d{4}$/;

//    if (!$start.val().trim()) {
//        showErrors($start, "Start Date is required");
//        isValid = false;
//    } else if (!dateRegex.test($start.val())) {
//        showErrors($start, "Enter Start Date in dd/mm/yyyy format");
//        isValid = false;
//    } else {
//        clearErrorr($start);
//    }

//    if (!$end.val().trim()) {
//        showErrors($end, "End Date is required");
//        isValid = false;
//    } else if (!dateRegex.test($end.val())) {
//        showErrors($end, "Enter End Date in dd/mm/yyyy format");
//        isValid = false;
//    } else {
//        clearErrorr($end);
//    }

//    // Validate Project Value (must be number)
//    let $value = $("#ProjectValue");
//    if ($value.val().trim()) {
//        let num = parseFloat($value.val().replace(/[^0-9.]/g, '')); // remove $ and check number
//        if (isNaN(num) || num <= 0) {
//            showErrors($value, "Enter a valid project value");
//            isValid = false;
//        } else {
//            clearErrorr($value);
//        }
//    }

//    // Description validation (summernote)
//    //let desc = $("#Description").summernote("code").replace(/<[^>]*>/g, '').trim();
//    //if (!desc) {
//    //    showErrors($("#Description"), "Description is required");
//    //    isValid = false;
//    //} else {
//    //    clearErrorr($("#Description"));
//    //}

//    // Project Logo required
//    let $logo = $("#ProjectImage");
//    if ($logo.get(0).files.length === 0) {
//        showErrors($logo, "Please upload a project logo");
//        isValid = false;
//    } else {
//        clearErrorr($logo);
//    }

//    // Files optional but size check if uploaded
//    let $file = $("#UploadFiles");
//    if ($file.get(0).files.length > 0) {
//        let f = $file.get(0).files[0];
//        if (f.size > 4 * 1024 * 1024) {
//            showErrors($file, "File must be less than 4MB");
//            isValid = false;
//        } else {
//            clearErrorr($file);
//        }
//    }

//    return isValid;
//}

// Show & clear error helpers
function showErrors($el, message) {
    $el.addClass("is-invalid");

    // find the closest .mb-3 (your wrapper div) and append error inside it
    let $wrapper = $el.closest(".mb-3");
    if ($wrapper.find(".invalid-feedback").length === 0) {
        $wrapper.append(`<div class="invalid-feedback d-block">${message}</div>`);
    } else {
        $wrapper.find(".invalid-feedback").text(message);
    }
}

function clearErrorr($el) {
    $el.removeClass("is-invalid");
    $el.closest(".mb-3").find(".invalid-feedback").remove();
}
let tagifyInstances = {};
let tagsProjectWhitelist = [];
let teamMembersWhitelist = [];
let teamLeadsWhitelist = [];
let managerWhitelist = [];

// Load tags
document.addEventListener("DOMContentLoaded", function () {
    fetch("/Master/GetTags")
        .then(res => res.json())
        .then(data => {
            tagsProjectWhitelist = data.map(t => ({ value: t.name, id: t.id })); // ✅ assign to global
            bindTagify("#tags", tagsProjectWhitelist);
            initTagify("#TagsEdit", tagsProjectWhitelist);
        });
});

// Load team members
document.addEventListener("DOMContentLoaded", function () {
    fetch("/Master/GetEmployee")
        .then(res => res.json())
        .then(data => {
            teamMembersWhitelist = data.map(t => ({ value: t.userName, id: t.id }));
            bindTagify("#teams", teamMembersWhitelist);
            initTagify("#TeamMembersEdit", teamMembersWhitelist);
        });
});

// Load team leads
document.addEventListener("DOMContentLoaded", function () {
    fetch("/Master/GetTeamLead")
        .then(res => res.json())
        .then(data => {
            teamLeadsWhitelist = data.map(t => ({ value: t.userName, id: t.id }));
            bindTagify("#leads", teamLeadsWhitelist);
            initTagify("#TeamLeadsEdit", teamLeadsWhitelist);
        });
});

// Load managers
document.addEventListener("DOMContentLoaded", function () {
    fetch("/Master/GetManager")
        .then(res => res.json())
        .then(data => {
            managerWhitelist = data.map(t => ({ value: t.userName, id: t.id }));
            bindTagify("#manager", managerWhitelist);
            initTagify("#ManagerEdit", managerWhitelist);
        });
});

function initTagify(selector, whitelist) {
    const el = document.querySelector(selector);
    if (!el) return;

    if (tagifyInstances[selector]) {
        tagifyInstances[selector].destroy();
    }

    tagifyInstances[selector] = new Tagify(el, {
        whitelist: whitelist,
        dropdown: {
            maxItems: 20,
            enabled: 0,
            closeOnSelect: false
        }
    });
}

function setTagifyValues(selector, csv, whitelist) {
    const tagify = tagifyInstances[selector];
    if (!tagify) return;

    tagify.removeAllTags();

    if (csv) {
        let ids = csv.split(",").map(x => x.trim());
        let arr = ids.map(id => {
            let item = whitelist.find(w => w.id == id);
            return item ? { value: item.value, id: item.id } : null; // ✅ bind NAME (value)
        }).filter(v => v);

        tagify.addTags(arr);
    }
}
