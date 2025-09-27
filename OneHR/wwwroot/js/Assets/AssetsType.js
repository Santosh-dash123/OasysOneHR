$(function () {
    loadBrand();
    loadCategories();
    attachAssetsValidationHandlers();
    if ($.fn.DataTable.isDataTable('#assetsTable')) {
        $('#assetsTable').DataTable().destroy(); // remove old instance
    }

    //   Initialize DataTable once on page load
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

    $("#addAssetTypeForm").submit(function (e) {
        e.preventDefault();
        if (!validateAssetsForm("addAssetTypeForm")) return;
        saveAsset();
    });

    $("#editAssetTypeForm").submit(function (e) {
        e.preventDefault();
        if (!validateAssetsForm("editAssetTypeForm")) return;
        updateAsset();
    });

    // Delete button click
    $(document).on("click", ".delete-btn", function () {
        let id = $(this).data("id");
        deleteAsset(id);
    });

    // Edit button click
    $(document).on("click", ".edit-btn", function () {
        let id = $(this).data("id");
        openEditModal(id);
    });

    // View button click
    $(document).on("click", ".view-btn", function () {
        let id = $(this).data("id");
        viewAssets(id);
    });

     
    // Reset forms when modal closes
    $('#add_assets, #edit_assets').on('hidden.bs.modal', function () {
        let $form = $(this).find('form');
        $form[0].reset();
        clearAssetsFormErrors($form);
    });

    $("#FromDate, #ToDate").on("change blur", function () {
        calculateWarranty("FromDate", "ToDate", "Warranty");
    });

    // Edit form warranty calculation
    $("#FromDateedit, #ToDateedit").on("change blur", function () {
        calculateWarranty("FromDateedit", "ToDateedit", "Warrantyedit");
    });
});


//calculate warrenty field 
function calculateWarranty(fromId, toId, warrantyId) {
    let fromDateVal = document.getElementById(fromId).value;
    let toDateVal = document.getElementById(toId).value;

    if (fromDateVal && toDateVal) {
        // Convert dd-mm-yyyy -> Date object
        let fromParts = fromDateVal.split("-");
        let toParts = toDateVal.split("-");

        let fromDate = new Date(fromParts[2], fromParts[1] - 1, fromParts[0]);
        let toDate = new Date(toParts[2], toParts[1] - 1, toParts[0]);

        if (toDate >= fromDate) {
            let years = toDate.getFullYear() - fromDate.getFullYear();
            let months = toDate.getMonth() - fromDate.getMonth();
            let days = toDate.getDate() - fromDate.getDate();

            // Adjust days if negative
            if (days < 0) {
                months--;
                let prevMonth = new Date(toDate.getFullYear(), toDate.getMonth(), 0).getDate();
                days += prevMonth;
            }

            // Adjust months if negative
            if (months < 0) {
                years--;
                months += 12;
            }

            // Format: X Years Y Months Z Days
            let warranty = "";
            if (years > 0) warranty += years + " Years ";
            if (months > 0) warranty += months + " Months ";
            if (days > 0) warranty += days + " Days";
            if (!warranty) warranty = "0 Days";

            document.getElementById(warrantyId).value = warranty.trim();
        } else {
            document.getElementById(warrantyId).value = "Invalid Dates";
        }
    }
}


// List view button
$('#gridViewContainer').hide(); // default table view visible
$('#listViewBtn').click(function () {
    $('#assetsTable').closest('.custom-datatable-filtertable-responsive').show();
    $('#gridViewContainer').hide();
    $(this).addClass('bg-primary text-white');
    $('#gridViewBtn').removeClass('bg-primary text-white');
});
$('#gridViewBtn').click(function () {
    $('#assetsTable').closest('.custom-datatable-filtertable-responsive').hide();
    $('#gridViewContainer').show();
    $(this).addClass('bg-primary text-white');
    $('#listViewBtn').removeClass('bg-primary text-white');
});


//   Preview function
//function previewImage(input, previewId) {
//    let output = document.getElementById(previewId);
//    if (input.files && input.files[0]) {
//        output.src = URL.createObjectURL(input.files[0]);
//        output.style.display = "block";
//    } else {
//        output.style.display = "none";
//    }
//}
// Default image path
const defaultImage = "../assets/img/profiles/avatar-30.jpg";

// Preview uploaded image
function previewImage(input, previewId) {
    let output = document.getElementById(previewId);
    if (input.files && input.files[0]) {
        output.src = URL.createObjectURL(input.files[0]);
        output.style.display = "block";
    } else {
        output.src = defaultImage;
        output.style.display = "block";
    }
}

// Reset to default image
function resetProfileImage() {
    document.getElementById("addPreview").src = defaultImage; // reset avatar
    document.getElementById("addimage").value = "";           // clear file input
}

// Bind dropdown
function bindDropdown(elementId, data, valueField, textField) {
    let $dropdown = $("#" + elementId);
    $dropdown.empty();
    $dropdown.append($("<option />").val("").text("-- Select --"));

    $.each(data, function (i, item) {
        $dropdown.append($("<option />").val(item[valueField]).text(item[textField]));
    });
}

// Load Brand dropdowns
function loadBrand() {
    $.get('/Master/GetBrands', function (data) {
        bindDropdown("BrandEditDropdown", data, "brandId", "brandName");

        bindDropdown("BrandDropdown", data, "brandId", "brandName");

    });
}


// Load Category dropdowns
function loadCategories() {
    $.get('/Master/GetAssets', function (data) {
        let distinctCategories = [...new Set(data.map(item => item.categoryName))];

        bindDropdown("CategoryAddDropdown", distinctCategories.map(c => ({ categoryName: c })), "categoryName", "categoryName");
        bindDropdown("CategoryEditDropdown", distinctCategories.map(c => ({ categoryName: c })), "categoryName", "categoryName");

        if (data && data.length > 0) {
            $("#AssetId").val(data[0].id); // set hidden field
        }
    });
}


$("#CategoryAddDropdown, #CategoryEditDropdown").on("change", function () {
    let selectedCategory = $(this).val().trim();

    $("#assetsTable tbody tr").each(function () {
        let rowCategory = $(this).find("td:nth-child(2)").text().trim(); // assuming 2nd column = assetCategory
        if (!selectedCategory || rowCategory === selectedCategory) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
});
// View Asset

function formatDate(dateString) {
    return dateString ? new Date(dateString).toLocaleDateString('en-GB') : '-';
}

function viewAssets(id) {
    $.get('/Assets/ViewAssetsType', { id: id }, function (asset) {
        if (asset) {
            // Set image
            $("#viewContactImage").attr("src", asset.imagePath || "/assets/img/no-image.png");

            // Set header asset name
            $("#viewFullName").text(asset.assetName || '-');

            // Optional: show brand under name
            $("#viewJobTitle").text(asset.brandName || '-');

            // Set body fields
            $('#viewAssetCategory').text(asset.assetCategory || '-');
            $('#viewAssetName').text(asset.assetName || '-');
            $('#viewBrandName').text(asset.brandName || '-');
            $('#viewAssetCode').text(asset.assetCode || '-');
            $('#viewPurchaseDate').text(formatDate(asset.purchaseDate));
            $('#viewWarranty').text(asset.warranty || '-');
            $('#viewFromDate').text(formatDate(asset.fromDate));
            $('#viewToDate').text(formatDate(asset.toDate));
            $('#viewAmount').text(asset.amount || '-');
            $('#viewStatus').text(asset.status || '-');

            // Show modal
            $('#view_assets').modal('show');
        }
    });
}

// Add new asset
function saveAsset() {
    if (!validateAssetsForm("addAssetTypeForm")) return;

    let formData = new FormData($("#addAssetTypeForm")[0]);
    formData.append("Action", "INSERT");
    $.ajax({
        url: '/Assets/SaveAssetsType',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            if (response.success) {

                $("#add_assets").modal("hide");

                $('#add_assets').on('hidden.bs.modal', function () {
                    Swal.fire("Success", response.message, "success").then(() => {
                        window.location.reload();
                    });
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

// Edit asset modal
function openEditModal(id) {
    let $form = $("#editAssetTypeForm");

    // Reset modal and preview
    $form[0].reset();
    $("#editPreview").attr("src", "/assets/img/no-image.png").show();
    $form.find("input[name='ImagePath']").val("");

    $.get('/Assets/ViewAssetsType', { id: id }, function (asset) {
        if (asset) {
            // Fill form fields
            $form.find("#editAssettypeId").val(asset.id);
            $form.find("input[name='AssetId']").val(asset.assetId);
            $form.find("input[name='AssetName']").val(asset.assetName);
            $("#BrandEditDropdown").val(asset.brandId);
            $form.find("input[name='AssetCode']").val(asset.assetCode);
            $form.find("input[name='PurchaseDate']").val(asset.purchaseDate ? asset.purchaseDate.substring(0, 10) : '');
            $form.find("input[name='Warranty']").val(asset.warranty);
            $form.find("input[name='FromDate']").val(asset.fromDate ? asset.fromDate.substring(0, 10) : '');
            $form.find("input[name='ToDate']").val(asset.toDate ? asset.toDate.substring(0, 10) : '');
            $form.find("input[name='Amount']").val(asset.amount);
            $form.find("select[name='Status']").val(asset.status);
            $("#CategoryEditDropdown").val(asset.assetCategory);

            // Update preview & hidden input
            $("#editPreview").attr("src", asset.imagePath || "/assets/img/no-image.png").show();
            $form.find("input[name='ImagePath']").val(asset.imagePath || "");

            // Show modal
            $("#edit_assets").modal("show");
        }
    });
} 
// Update asset
function updateAsset() {
    if (!validateAssetsForm("editAssetTypeForm")) return;

    Swal.fire({
        title: 'Are you sure?',
        text: "Do you really want to update this asset?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, update it!',
        cancelButtonText: 'No, cancel',
        reverseButtons: true
    }).then((result) => {
        if (result.isConfirmed) {
            let formData = new FormData($("#editAssetTypeForm")[0]);
            formData.append("Action", "UPDATE");

            $.ajax({
                url: '/Assets/SaveAssetsType',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (response) {
                    if (response.success) {
                        $("#edit_assets").modal("hide");
                        // Wait until modal fully closes
                        $('#edit_assets').one('hidden.bs.modal', function () {
                            Swal.fire("Updated", response.message, "success").then(() => {
                                window.location.reload();
                            });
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


// Delete asset 
function deleteAsset(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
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
                url: '/Assets/SaveAssetsType',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (res) {
                    if (res.success) {
                        Swal.fire({
                            title: 'Deleted!',
                            text: 'Asset has been deleted.',
                            icon: 'success',
                            confirmButtonText: 'OK'
                        }).then(() => {
                            location.reload();
                        });
                    } else {
                        Swal.fire({
                            title: 'Error!',
                            text: res.message || 'Failed to delete asset.',
                            icon: 'error',
                            confirmButtonText: 'OK'
                        });
                    }
                },
                error: function () {
                    Swal.fire({
                        title: 'Error!',
                        text: 'An error occurred while deleting the asset.',
                        icon: 'error',
                        confirmButtonText: 'OK'
                    });
                }
            });
        }
    });
}


function validateAssetsForm(formId) {
    let isValid = true;
    let selectors = formId === "addAssetTypeForm"
        ? ["#CategoryAddDropdown", "#assname", "#BrandDropdown", "#PurchaseDate", "#Warranty", "#FromDate", "#ToDate", "#Amount", "#addstatus", "#addimage"]
        : ["#CategoryEditDropdown", "#AssetName", "#BrandEditDropdown", "#AssetCode", "#FromDateedit", "#ToDateedit", "#Amountedit", "#editstatus" ];

    selectors.forEach(function (id) {
        let $el = $(id);
        if (!$el.val() || !$el.val().trim()) {
            showAssetsError($el, "This field is required");
            isValid = false;
        } else {
            clearAssetsError($el);
        }
    });

    return isValid;
}

// Generic validation
function attachAssetsValidationHandlers() {
    $("#CategoryAddDropdown, #assname, #BrandEditDropdown, #PurchaseDate, #Warranty, #FromDate, #ToDate, #Amount, #addstatus, #CategoryEditDropdown, #AssetName, #AssetCode, #editstatus,#editPreview,#addimage   ")
        .on("input change blur", function () {
            if ($(this).val() && $(this).val().trim() !== "") {
                clearAssetsError($(this));
            }
        });
}


function showAssetsError($el, message) {
    clearAssetsError($el);
    $el.addClass("is-invalid");
    let $error = $("<span class='text-danger error-msg'>" + message + "</span>");
    $el.after($error);
}

function clearAssetsError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}

function clearAssetsFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
}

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
            startY: 20,
            theme: "grid",
            styles: { fontSize: 9, cellPadding: 2 },   // smaller text
            margin: { left: 10, right: 10 },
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


var table;
//filter for list of data according created date
$(document).on("click", ".filter-sort", function (e) {
    e.preventDefault();

    //  Update dropdown label with clicked text
    var selectedText = $(this).text();
    $("#sortdrp").text("Sort By: " + selectedText);

    //  Get filter value
    var sortBy = $(this).data("filter");
    if (sortBy === "asc") sortBy = "ASCENDING";
    else if (sortBy === "desc") sortBy = "DESCENDING";
    sortBy = sortBy.toUpperCase();

    //  Ajax fetch
    $.getJSON('/Assets/AssetsTypelist', { sortBy: sortBy }, function (data) {
        table.clear(); // remove old rows

        // append new rows
        $.each(data, function (i, item) {
            table.row.add([
                i + 1,
                item.assetCategory,
                item.assetName,
                item.assetCode,
                item.purchaseDate ? new Date(item.purchaseDate).toLocaleDateString('en-GB') : "",
                item.warranty,
                item.amount ? "₹" + item.amount : "",
                `<span class="badge ${item.status === "Active" ? "bg-success" : "bg-danger"}">${item.status}</span>`,
                `<div class="d-flex justify-content-center gap-3">
                    <button class="btn btn-lg p-0 view-btn" data-id="${item.id}" style="background:none; border:none; color:#5d6364;"><i class="ti ti-eye"></i></button>
                    <button class="btn btn-lg p-0 edit-btn" data-id="${item.id}" style="background:none; border:none; color:#5d6364;"><i class="ti ti-edit"></i></button>
                    <button class="btn btn-lg p-0 delete-btn" data-id="${item.id}" style="background:none; border:none; color:#5d6364;"><i class="ti ti-trash"></i></button>
                  </div>`
            ]);
        });

        table.draw(false); // redraw without reset pagination
    });
});

// FILTER BY STATUS
$(document).on("click", ".filter-status", function (e) {
    e.preventDefault();

    let selectedText = $(this).text();
    $("#statusdrp").text(selectedText);

    let status = $(this).data("status").toString();

    // Handle List View
    $("#assetsTable tbody tr").each(function () {
        let rowStatus = $(this).find("td.status").data("status");
        if (status === "" || rowStatus.toString() === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });

    // Handle Grid View
    $("#gridViewContainer > div").each(function () {
        let cardStatus = $(this).find(".badge[data-status]").data("status").toString();
        if (status === "" || cardStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
});


