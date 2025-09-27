$(document).ready(function () {

    // ✅ Load Policies
    function loadPolicies(fromDate = null, toDate = null, departmentId = null, status = null, sortBy = "ASCENDING") {
        $.ajax({
            url: '/Policy/GetPolicyList',
            type: 'GET',
            dataType: 'json',
            data: {
                fromDate: fromDate,
                toDate: toDate,
                departmentId: departmentId,
                status: status,
                sortBy: sortBy
            },
            success: function (policies) {
                let table = $("#policyTable").DataTable();
                table.clear();

                if (!policies || policies.length === 0) {
                    table.row.add([
                        `<div class="text-center">No records found</div>`, "", "", "", "", ""
                    ]).draw();
                    return;
                }

                $.each(policies, function (i, policy) {
                    table.row.add([
                        `<div class="form-check form-check-md">
                            <input class="form-check-input" type="checkbox" value="${policy.id}">
                        </div>`,
                        `<h6 class="fs-14 fw-medium text-gray-9">${policy.policyName || ""}</h6>`,
                        policy.departmentName || "All Department",
                        policy.description || "",
                        policy.createdDateFormat || "",
                        `<div class="action-icon d-inline-flex">
                            <a href="javascript:void(0);" class="me-2 edit-policy" data-id="${policy.id}"><i class="ti ti-edit"></i></a>
                            <a href="javascript:void(0);" class="delete-policy" data-id="${policy.id}"><i class="ti ti-trash"></i></a>
                        </div>`
                    ]);
                });

                table.draw();
            },
            error: function (xhr) {
                console.error("Error loading policies.", xhr.responseText);
            }
        });
    }

    // ✅ Get Current Filters
    function getCurrentPolicyFilters() {
        let departmentId = $(".department-dropdown .dropdown-toggle").data("id") || null;
        let status = $(".status-dropdown .dropdown-toggle").data("id");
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

        return { fromDate, toDate, departmentId, status, sortBy };
    }

    // ✅ Sort filter
    $(".sort-dropdown .dropdown-item").on("click", function () {
        let selectedValue = $(this).text().trim();
        let selectedSort = $(this).data("value"); // data-value="ASCENDING"/"DESCENDING"/etc
        $(".sort-dropdown .dropdown-toggle").text("Sort By : " + selectedValue).data("value", selectedSort);

        let { fromDate, toDate, departmentId, status, sortBy } = getCurrentPolicyFilters();
        loadPolicies(fromDate, toDate, departmentId, status, sortBy);
    });

    // ✅ Date range apply
    $(".date-range").on("apply.daterangepicker", function (ev, picker) {
        let fromDate = picker.startDate.format("YYYY-MM-DD");
        let toDate = picker.endDate.format("YYYY-MM-DD");
        $(this).val(picker.startDate.format("DD/MM/YYYY") + " - " + picker.endDate.format("DD/MM/YYYY"))
            .data("from", fromDate).data("to", toDate);

        let { departmentId, status, sortBy } = getCurrentPolicyFilters();
        loadPolicies(fromDate, toDate, departmentId, status, sortBy);
    });

    // ✅ Date clear
    $(".date-range").on("cancel.daterangepicker", function () {
        $(this).val("").data("from", null).data("to", null);
        let { departmentId, status, sortBy } = getCurrentPolicyFilters();
        loadPolicies(null, null, departmentId, status, sortBy);
    });

    // ✅ Default load
    $(".sort-dropdown .dropdown-toggle").text("Sort By : Ascending").data("value", "ASCENDING");
    loadPolicies(null, null, null, null, "ASCENDING");
    loadDepartments();
});
$("#policyimage").on("change", function () {
    let preview = $("#policyPreview").empty();
    [...this.files].forEach(file => {
        if (file.type.startsWith("image/")) {
            let reader = new FileReader();
            reader.onload = e => preview.append(`<img src="${e.target.result}" class="img-thumbnail" style="width:70px;height:70px;object-fit:cover;">`);
            reader.readAsDataURL(file);
        } else {
            preview.append(`<div class="small text-muted">${file.name}</div>`);
        }
    });
});

function loadDepartments() {
    $.ajax({
        url: '/Master/GetDepartment',
        type: 'GET',
        success: function (data) {
            bindDropdown("DepartmentId", data, "id", "departmentName");
            bindDropdown("editdepartment", data, "id", "departmentName");

        },
        error: function (xhr, status, error) {
            console.error("Error loading departments: ", error);
        }
    });
}
function bindDropdown(elementId, data, valueField, textField) {
    var $dropdown = $("#" + elementId);
    $dropdown.empty();
    $dropdown.append('<option value="">--Select--</option>');

    $.each(data, function (i, item) {
        $dropdown.append('<option value="' + item[valueField] + '">' + item[textField] + '</option>');
    });
}
$("#addPolicyForm").off("submit").on("submit", function (e) {
    e.preventDefault();

    var formData = new FormData();
    formData.append("action", "INSERT");
    formData.append("PolicyName", $("#policyName").val().trim());
    formData.append("AppraisalDate", $("#apprasialDate").val().trim());
    formData.append("DepartmentId", $("#DepartmentId").val());
    formData.append("Description", $("#description").val().trim());
    formData.append("IsActive", true);
  

    // ✅ Add file if uploaded
    var fileInput = $("#policyimage")[0].files[0];
    if (fileInput) {
        formData.append("file", fileInput);
    }

    $.ajax({
        url: "/Policy/PolicyIUD",
        type: "POST",
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res && res.success) {
                alert(res.message || "Policy added successfully!");
                $("#add_policy").modal("hide");   
                $("#addPolicyForm")[0].reset();   
                location.reload();                
            } else {
                alert(res && res.message ? res.message : "Error adding policy");
            }
        },
        error: function (xhr) {
            alert("Error occurred: " + (xhr.responseText || xhr.statusText));
        }
    });
});

// Open Edit Policy Modal
$(document).on("click", ".edit-policy", function () {
    let policyId = $(this).data("id");

    $.ajax({
        url: '/Policy/GetPolicyById',
        type: 'GET',
        data: { id: policyId },
        success: function (policy) {
            if (policy) {
                $("#editPolicyId").val(policy.id);
                $("#editpolicyname").val(policy.policyName);
                $("#editdepartment").val(policy.departmentName);
 
                //loadDepartments(policy.departmentId, "editdepartment");
                //if (policy.appraisalDate) {
                //    let dateVal = new Date(policy.appraisalDate);
                //    $("#editapprasialDate").val(dateVal.toISOString().split('T')[0]);
                //} else {
                //    $("#editapprasialDate").val("");
                //}
                $("#editdescription").val(policy.description);
                let imagePath = policy.image ? policy.image : "../assets/img/folder-open.svg";
                $("#editpolicyimagePreview").attr("src", imagePath);
                $("#editpolicyimage").val(""); 

                $("#editpolicymodal").modal("show");
            }
        },
        error: function (xhr) {
            console.error("Error fetching policy details.", xhr.responseText);
        }
    });
});

// Live preview for new uploaded file
$("#editpolicyimage").on("change", function () {
    const file = this.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            $("#editpolicyimagePreview").attr("src", e.target.result);
        }
        reader.readAsDataURL(file);
    }
});

//edit policy
// Submit Edit Policy Form
$("#editupolicyform").on("submit", function (e) {
    e.preventDefault();

    // Optional: validate form
    //if (!validatePolicyForm("editupolicyform")) return;

    var formData = new FormData();
    formData.append("action", "UPDATE");
    formData.append("Id", $("#editPolicyId").val());
    formData.append("PolicyName", $("#editpolicyname").val().trim());
    formData.append("DepartmentId", $("#editdepartment").val());
    formData.append("AppraisalDate", $("#editapprasialDate").val());
    formData.append("Description", $("#editdescription").val());

    // keep old image path (from preview src or hidden field)
    var oldImagePath = $("#editpolicyimagePreview").attr("src");
    formData.append("Image", oldImagePath);

   
    var fileInput = $("#editpolicyimage")[0]?.files[0];
    if (fileInput) {
        formData.append("file", fileInput);
    }

    $.ajax({
        url: "/Policy/PolicyIUD",
        type: "POST",
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res && res.success) {
                alert(res.message || "Policy updated successfully!");
                $("#editpolicymodal").modal("hide");
                $("#editupolicyform")[0].reset();
                clearPolicyFormErrors($("#editupolicyform"));
                location.reload(); 
            } else {
                alert(res && res.message ? res.message : "Error updating policy");
            }
        },
        error: function (xhr) {
            alert("Error occurred: " + (xhr.responseText || xhr.statusText));
        }
    });
});

//delete policy
let deletePolicyId = null;

// open delete modal
$(document).on("click", ".delete-policy", function () {
    deletePolicyId = $(this).data("id");
    $("#delete_modal").modal("show");
});
// ---------- Delete User ----------
$("#confirmDeleteBtn").off("click").on("click", function () {
    if (!deletePolicyId) return;

    $.ajax({
        url: "/Policy/PolicyIUD",   
        type: "POST",
        data: { action: "DELETE", Id: deletePolicyId },
        dataType: "json",
        success: function (res) {
            if (res && res.success) {
                alert(res.message || "Policy deleted successfully!");
                $("#delete_modal").modal("hide");
                loadPolicies(); 
            } else {
                alert(res && res.message ? res.message : "Error deleting policy");
            }
        },
        error: function (xhr) {
            console.error(xhr.responseText);
            alert("Error occurred: " + (xhr.responseText || xhr.statusText));
        }
    });

});

//pdf and excel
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
// Reset to default icon if user clears image
$("#removeEditPolicyImage").on("click", function () {
    $("#editpolicyimagePreview").attr("src", "../assets/img/folder-open.svg");
    $("#editpolicyimage").val("");
});


