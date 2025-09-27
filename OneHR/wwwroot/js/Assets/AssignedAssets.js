$(document).ready(function () {
    loadGetAssetsType();
    loadEmployee();
    attachValidationHandlers();

    if ($.fn.DataTable.isDataTable('#assetsTable')) {
        $('#assetsTable').DataTable().destroy(); // remove old instance
    }

    // ✅ Initialize DataTable
    table = $('#assetsTable').DataTable({
        paging: true,
        ordering: true,
        order: [],
        language: {
            lengthMenu: "Row Per Page _MENU_ Entries",
            search: "",
            searchPlaceholder: "Search..."
        }
    });

    // Save new
    $("#addassignedassetform").submit(function (e) {
        e.preventDefault();
        if (!validateForm("addassignedassetform")) return;
        saveAsset();
    });

    // Delete
    $(document).on("click", ".delete-btn", function () {
        deleteAsset($(this).data("id"));
    });

    // Edit
    $(document).on("click", ".edit-btn", function () {
        openEditModal($(this).data("id"));
    });

    // Update
    $("#editAssignedAssetForm").submit(function (e) {
        e.preventDefault();
        if (!validateForm("editAssignedAssetForm")) return;
        updateAssignedAsset();
    });

    // View
    $(document).on("click", ".view-btn", function () {
        viewAssignedAsset($(this).data("id"));
    });

    // Search filter
    $("#searchBox").on("keyup", function () {
        let value = $(this).val().toLowerCase();
        $("#assetsTable tbody tr").filter(function () {
            $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1);
        });
    });

    // Reset errors when modals are closed
    $('#add_assets, #edit_assigned_asset').on('hidden.bs.modal', function () {
        $(this).find(".error-msg").remove();
        $(this).find("input, select, textarea").removeClass("is-invalid");
    });

    // Reset form when add modal opens
    $('#add_assets').on('show.bs.modal', function () {
        $(this).find("form")[0].reset();
        $(this).find(".is-invalid").removeClass("is-invalid");
        $(this).find(".error-msg").remove();
    });
});

var assetsTypeData = [];

// Reusable dropdown binder
function bindDropdown(elementId, data, valueField, textField) {
    let $dropdown = $("#" + elementId);
    $dropdown.empty().append('<option value="">--Select--</option>');
    $.each(data, function (i, item) {
        $dropdown.append(`<option value="${item[valueField]}">${item[textField]}</option>`);
    });
}

// Load Employees
function loadEmployee() {
    $.ajax({
        url: '/Master/GetEmployee',
        type: 'GET',
        success: function (data) {
            bindDropdown("EmpEditDropdown", data, "id", "username");
            bindDropdown("EmpEditDropdownModal", data, "id", "username");
        }
    });
}

// Load Assets Type
function loadGetAssetsType() {
    $.ajax({
        url: '/Master/GetAssetsType',
        type: 'GET',
        success: function (data) {
            assetsTypeData = data;

            // Bind dropdowns with correct fields (ID → id)
            bindDropdown("AssetEditDropdown", data, "id", "assetName");
            bindDropdown("AssetEditDropdownModal", data, "id", "assetName");

            // Add Modal change event
            $("#AssetEditDropdown").off("change").on("change", function () {
                let selectedId = $(this).val();
                let asset = assetsTypeData.find(x => x.id == selectedId);
                if (asset) {
                    $("#companycode").val(asset.companyCode || "");
                    $("#assetcode").val(asset.assetCode || "");
                    $("#companycode_display").val(asset.companyCode || "");
                    $("#assetcode_display").val(asset.assetCode || "");
                } else {
                    $("#companycode, #assetcode, #companycode_display, #assetcode_display").val("");
                }
            });

            // Edit Modal change event
            $("#AssetEditDropdownModal").off("change").on("change", function () {
                let selectedId = $(this).val();
                let asset = assetsTypeData.find(x => x.id == selectedId);
                if (asset) {
                    $("#editCompanyCode").val(asset.companyCode || "");
                    $("#editAssetCode").val(asset.assetCode || "");
                } else {
                    $("#editCompanyCode, #editAssetCode").val("");
                }
            });
        }
    });
}

// SAVE
function saveAsset() {
    let formData = new FormData($("#addassignedassetform")[0]);
    formData.set("EmpId", $("#EmpEditDropdown").val());
    formData.append("Action", "INSERT");

    $.ajax({
        url: '/Assets/SaveAssignedAsset',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res.success) {
                $("#add_assets").modal("hide");
                Swal.fire("Success", res.message, "success").then(() => window.location.reload());
            } else {
                Swal.fire("Error", res.message || "Failed to save asset.", "error");
            }
        },
        error: function () {
            Swal.fire("Error", "An error occurred while saving the asset.", "error");
        }
    });
}

// DELETE
function deleteAsset(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "This cannot be undone!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
    }).then((result) => {
        if (result.isConfirmed) {
            let formData = new FormData();
            formData.append("ID", id);
            formData.append("Action", "DELETE");

            $.ajax({
                url: '/Assets/SaveAssignedAsset',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (res) {
                    if (res.success) {
                        Swal.fire("Deleted!", "Asset has been deleted.", "success").then(() => location.reload());
                    } else {
                        Swal.fire("Error!", res.message || "Failed to delete asset.", "error");
                    }
                },
                error: function () {
                    Swal.fire("Error!", "An error occurred while deleting the asset.", "error");
                }
            });
        }
    });
}

// OPEN EDIT MODAL
function openEditModal(id) {
    $.get('/Assets/ViewAssignedAsset', { id: id }, function (asset) {
        if (asset) {
            $("#editAssignedId").val(asset.id);
            $("#EmpEditDropdownModal").val(asset.empId);
            $("#AssetEditDropdownModal").val(asset.assetsTypeId).trigger("change");  // FIXED
            $("#editCompanyCode").val(asset.companyCode || "");
            $("#editAssetCode").val(asset.assetCode || "");
            $("#editAssetDescription").val(asset.assetDescription || "");
            
            let date = asset.assignedDate ? asset.assignedDate.split('T')[0] : "";
            $("#editAssignedDate").val(date); 
            if (asset.imagePath) {
                $("#editmodalimg").attr("src", asset.imagePath);
            }
            $("#edit_assigned_asset").modal("show");
        } 
    });
}


// UPDATE
function updateAssignedAsset() {
    Swal.fire({
        title: 'Are you sure?',
        text: "Do you really want to update this assigned asset?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, update it!',
        cancelButtonText: 'No, cancel',
        reverseButtons: true
    }).then((result) => {
        if (result.isConfirmed) {
            let formData = new FormData($("#editAssignedAssetForm")[0]);
            formData.append("Action", "UPDATE");

            $.ajax({
                url: '/Assets/SaveAssignedAsset',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (res) {
                    if (res.success) {
                        $("#edit_assigned_asset").modal("hide");
                        $('#edit_assigned_asset').one('hidden.bs.modal', function () {
                            Swal.fire("Success", res.message, "success")
                                .then(() => window.location.reload());
                        });
                    } else {
                        Swal.fire("Error", res.message || "Failed to update asset.", "error");
                    }
                },
                error: function () {
                    Swal.fire("Error", "An error occurred while updating the asset.", "error");
                }
            });
        }
    });
}


// VIEW
function viewAssignedAsset(id) {
    $.get('/Assets/ViewAssignedAsset', { id: id }, function (asset) {
        if (asset) {
            $("#viewEmployeeName").text(asset.userName);
            $("#viewAssetName").text(asset.assetName);
            $("#viewCompanyCode").text(asset.companyCode);
            $("#viewAssetCode").text(asset.assetCode);
            $("#viewAssignedDate").text(asset.assignedDate ? asset.assignedDate.split('T')[0] : '-');
            $("#viewAssetDescription").text(asset.assetDescription);
            $("#view_assigned_asset").modal("show");


            $("#viewAssetNamePro").text(asset.assetName);
            $("#viewAssetCodePro").text(asset.assetCode);

            // Bind image (onerror will handle fallback)
            if (asset.imagePath) {
                $("#viewAssetImg").attr("src", asset.imagePath);
            }

        }
    });
}
 



//Code For Export File To Excel Or Pdf
var ExportUtils = {
    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        var doc = new jsPDF();
        var table = document.getElementById(tableId);

        var headers = Array.from(table.querySelectorAll("thead th"))
            .slice(0, -1)
            .map(th => th.innerText);

        var body = Array.from(table.querySelectorAll("tbody tr")).map(tr =>
            Array.from(tr.querySelectorAll("td")).slice(0, -1).map(td => td.innerText)
        );

        // --- Add Date on Top-Right ---
        var today = new Date();
        var formattedDate = today.toLocaleDateString("en-GB"); // dd/mm/yyyy
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text("Date: " + formattedDate, 195, 15, { align: "right" });

        // --- Render Table ---
        doc.autoTable({
            startY: 25, head: [headers], body: body, theme: "grid",
            styles: { fontSize: 9, cellPadding: 2 },   // smaller text
            margin: { left: 10, right: 10 } });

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
// FORM VALIDATION
function validateForm(formId) {
    let isValid = true;

    // Pick fields based on which form is submitted
    let selectors = formId === "addassignedassetform"
        ? ["#EmpEditDropdown", "#AssetEditDropdown", "#assigneddate", "#assetdescription"]
        : ["#EmpEditDropdownModal", "#AssetEditDropdownModal", "#editAssignedDate", "#editAssetDescription"];

    selectors.forEach(function (id) {
        let $el = $(id);
        if (!$el.val() || !$el.val().trim()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });

    return isValid;
}

function attachValidationHandlers() {
    $("#EmpEditDropdown, #AssetEditDropdown, #assigneddate, #assetdescription, " +
        "#EmpEditDropdownModal, #AssetEditDropdownModal, #editAssignedDate, #editAssetDescription")
        .on("input change blur", function () {
            if ($(this).val()) {   // ✅ works for text, select, and date
                clearError($(this));
            }
        });
}


function showError($el, message) {
    clearError($el); // remove old errors first
    $el.addClass("is-invalid"); // bootstrap style
    let $error = $("<span class='text-danger error-msg'>" + message + "</span>");
    $el.after($error);
}

function clearError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}


//filter  

var table;
//filter for list of data according created date
$(document).on("click", ".filter-sort", function (e) {
    e.preventDefault();

    let selectedText = $(this).text();
    $("#sortdrp").text("Sort By: " + selectedText);

    let sortBy = $(this).data("filter").toUpperCase();

    $.getJSON('/Assets/Assigned_AssetSorting', { sortBy: sortBy }, function (data) {
        table.clear();

        $.each(data, function (i, item) {
            let formattedDate = item.assignedDate
                ? new Date(item.assignedDate).toLocaleDateString('en-GB', {
                    day: '2-digit', month: 'short', year: 'numeric'
                })
                : "-";

            table.row.add([
                i + 1,
                item.userName,
                item.assetName,
                item.companyCode,
                item.assetCode,
                item.assetDescription,
                formattedDate,
                `
                <div class="d-flex justify-content-center gap-3">
                    <button type="button" class="btn btn-lg p-0 view-btn"
                        onclick="viewAssignedAsset(${item.id})"
                        style="background:none; border:none; color:#5d6364;">
                        <i class="ti ti-eye"></i>
                    </button>
                    <button type="button" class="btn btn-lg p-0 edit-btn"
                        data-id="${item.id}"
                        style="background:none; border:none; color:#5d6364;">
                        <i class="ti ti-edit"></i>
                    </button>
                    <button type="button" class="btn btn-lg p-0 delete-btn"
                        data-id="${item.id}"
                        style="background:none; border:none; color:#5d6364;">
                        <i class="ti ti-trash"></i>
                    </button>
                </div>`
            ]);
        });

        table.draw(false);
    });
});

// List View
$("#listViewBtn").click(function () {
    $(".custom-datatable-filter").show();              // Show table
    $("#gridViewContainer").addClass("d-none");        // Hide grid

    // Active button styling
    $(this).addClass("bg-primary text-white");
    $("#gridViewBtn").removeClass("bg-primary text-white");
});

// Grid View
$("#gridViewBtn").click(function () {
    $(".custom-datatable-filter").hide();             // Hide table
    $("#gridViewContainer").removeClass("d-none");     // Show grid

    // Active button styling
    $(this).addClass("bg-primary text-white");
    $("#listViewBtn").removeClass("bg-primary text-white");

    // Update all images in the grid dynamically
    $(".viewAssetImagee").each(function () {
        $(this).off("error").on("error", function () {
            $(this).attr("src", '/assets/img/no-image.png');
        });
    });


});
