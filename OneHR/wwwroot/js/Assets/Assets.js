$(function () {

    loadBrand();
    attachValidationHandlers();

    // Add form submit
    $("#addAssetForm").submit(function (e) { 
        e.preventDefault();
        if (!validateForm("addAssetForm")) return;
        saveAsset();
    });
  
    // Edit form submit
    $("#editAssetForm").submit(function (e) {
        e.preventDefault();
        if (!validateForm("editAssetForm")) return; // ✅ validate edit form
        updateAsset();
    });

    // Delete button click 
    $(document).on("click", ".delete-btn", function () {
        let id = $(this).data("id");
        console.log("Delete clicked, id:", id);
        deleteAsset(id);
    });

    // Edit button click
    $(document).on("click", ".edit-btn", function () {
        console.log("Edit clicked");
        openEditModal(
            $(this).data("id"),
            $(this).data("name"),
            $(this).data("status"),
            $(this).data("brandid")
        );
    });

    // View button click
    $(document).on("click", ".view-btn", function () { 
        let id = $(this).data("id");
        viewAssets(id);
    });

    // Handle modal close for both Add and Edit modals
    $('#add_assets, #edit_assets ').on('hidden.bs.modal', function () {
        let $form = $(this).find('form'); 
        $form[0].reset();                  
        clearFormErrors($form);          
    });
    // Open modal
    $('#addBrandLink').click(() => $('#brandModal').modal('show'));

    // Save brand
    $('#saveBrand').click(() => {
        let name = $('#brandName').val().trim(),
            $error = $('#brandError').text('');

        if (!name) return $error.text("Enter brand name.");
        if ($('#BrandDropdown option').filter((i, e) => $(e).text().toLowerCase() === name.toLowerCase()).length)
            return $error.text("Brand already exists.");

        $.ajax({
            url: '/Master/SaveBrand',
            type: 'POST',
            data: { BrandName: name },
            success: res => {
                if (res.success) {
                    //   append with value = brandId
                    $('#BrandDropdown').append(`<option value="${res.brandId}">${name}</option>`);
                    $('#BrandDropdown').val(res.brandId);  // select the new brand
                    $('#brandModal').modal('hide');
                    $('#brandName').val('');
                } else {
                    $error.text(res.message || "Unable to save brand.");
                }
            },
            error: () => $error.text("Something went wrong.")
        });
    }); 
    // Clear input + error on modal close
    $('#brandModal').on('hidden.bs.modal', () => {
        $('#brandName, #brandError').val('').text('');
    });
     
});


 $("#listViewBtn").addClass("bg-primary text-white");

    $("#listViewBtn").on("click", function () {
        $("#listViewContainer").removeClass("d-none");
        $("#gridViewContainer").addClass("d-none");

        $(this).addClass("bg-primary text-white");
        $("#gridViewBtn").removeClass("bg-primary text-white");
    });

    $("#gridViewBtn").on("click", function () {
        $("#gridViewContainer").removeClass("d-none");
        $("#listViewContainer").addClass("d-none");

        $(this).addClass("bg-primary text-white");
        $("#listViewBtn").removeClass("bg-primary text-white");
    });


// Reusable dropdown binding function
function bindDropdown(elementId, data, valueField, textField) {
    let $dropdown = $("#" + elementId);
    $dropdown.empty();
    $dropdown.append($("<option />").val("").text("-- Select --"));

    $.each(data, function (i, item) {
        $dropdown.append($("<option />").val(item[valueField]).text(item[textField]));
    });
}

function loadBrand(selectedBrandId = null) {
    $.ajax({
        url: '/Master/GetBrands',
        type: 'GET',
        success: function (data) {
            bindDropdown("BrandDropdown", data, "brandId", "brandName");
            bindDropdown("BrandEditDropdown", data, "brandId", "brandName");

            // Set selected value for edit
            if (selectedBrandId) {
                $("#BrandEditDropdown").val(selectedBrandId);
            }
        }
    });
} 

let viewingAssetId = null;

function viewAssets(id) {
    viewingAssetId = id;

    $.ajax({
        url: '/Assets/ViewAsset',
        type: 'GET',
        data: { id: id },
        dataType: 'json',
        success: function (asset) {
            if (asset) {
                populateAssetModal(asset);
                $('#viewAssetModal').modal('show');
            }  
        },
        error: function () {
            alert('Error loading asset data');
        }
    });
}

function populateAssetModal(asset) {
    $('#viewCategoryName').text(asset.categoryName ?? '-');
    $('#viewStatus').text(asset.status ?? '-');
    $('#viewBrandName').text(asset.brandName ?? '-');
}

// Save (Add new asset)
function saveAsset() {
    let brandId = $("#BrandDropdown").val();
    let categoryName = $("#cname").val().trim();
    let $brandInput = $("#BrandDropdown"); // show error here

    // Clear previous errors
    clearError($brandInput);
    // Duplicate check
    let duplicate = false;
    $("#assetcategorytable tbody tr").each(function () {
        let rowBrandId = $(this).find("td.brand").data("brandId");
        let rowCategory = $(this).find("td.category").text().trim();

        if (String(rowBrandId) === String(brandId) && rowCategory.toLowerCase() === categoryName.toLowerCase()) {
            duplicate = true;
            return false; // break loop
        }
    });

    if (duplicate) {
        showError($brandInput, "This Brand and Category combination already exists.");
        return;
    }

    // Proceed to save if unique
    let formData = new FormData($("#addAssetForm")[0]);
    formData.append("Action", "INSERT");

    $.ajax({
        url: '/Assets/SaveAsset',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            if (response.success) {
                $("#add_assets").modal("hide");
                $('#add_assets').one('hidden.bs.modal', function () {
                    Swal.fire("Success", response.message, "success")
                        .then(() => location.reload());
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
// Delete asset
function deleteAsset(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "This asset will be removed! You won't be able to revert this!",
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
                url: '/Assets/SaveAsset',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (response) {
                    if (response.success) {
                        Swal.fire({
                            title: 'Deleted!',
                            text: response.message,
                            icon: 'success',
                            confirmButtonText: 'OK'
                        }).then(() => {
                            window.location.reload();
                        });
                    } else {
                        Swal.fire({
                            title: 'Error!',
                            text: response.message,
                            icon: 'error',
                            confirmButtonText: 'OK'
                        });
                    }
                },
                error: function () {
                    Swal.fire({
                        title: 'Error!',
                        text: 'Something went wrong',
                        icon: 'error',
                        confirmButtonText: 'OK'
                    });
                }
            });
        }
    });
}
 

function openEditModal(id, name, status, brandId) {
    $("#editAssetId").val(id);
    $("#editCategoryName").val(name);
    $("#editStatus").val(status);
    $("#BrandEditDropdown").val(brandId);
    $("#edit_assets").modal("show");
}
 

// Update asset 
function updateAsset() {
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
            let formData = new FormData($("#editAssetForm")[0]);
            formData.append("Action", "UPDATE");

            $.ajax({
                url: '/Assets/SaveAsset',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (response) {
                    if (response.success) {
                        $("#edit_assets").modal("hide");
                        // After modal is hidden, show Swal
                        $('#edit_assets').one('hidden.bs.modal', function () {
                            Swal.fire("Updated", response.message, "success")
                                .then(() => location.reload());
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
function validateForm(formId) {
    let isValid = true;

    // Pick fields based on which form is submitted
    let selectors = formId === "addAssetForm"
        ? ["#cname", "#BrandDropdown", "#estatus" ]
        : ["#editCategoryName", "#BrandEditDropdown", "#editStatus" ];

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
    $("#cname, #BrandDropdown, #estatus, #editCategoryName, #BrandEditDropdown, #editStatus")
        .on("input change blur", function () {
            if ($(this).val() && $(this).val().trim() !== "") {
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
  
// clear errors for a form
function clearFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
}

//Code For Export File To Excel Or Pdf
var ExportUtils = {
    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        let doc = new jsPDF();
        let table = document.getElementById(tableId);

        // Get today's date
        let today = new Date();
        let formattedDate = today.toLocaleDateString("en-GB"); // dd/mm/yyyy

        // --- Title (Left Aligned) ---
        doc.setFont("helvetica", "normal" );
        doc.setFontSize(12);
        doc.text("Asset Category List", 14, 15);

        // --- Date (Right Aligned) ---
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text("Date: " + formattedDate, 195, 15, { align: "right" });


        // Get headers except last
        let headers = Array.from(table.querySelectorAll("thead th"))
            .slice(0, -1)
            .map(th => th.innerText);

        // Get rows except last column
        let data = Array.from(table.querySelectorAll("tbody tr")).map(tr =>
            Array.from(tr.querySelectorAll("td"))
                .slice(0, -1)
                .map(td => td.innerText)
        );

        // Render table
        doc.autoTable({
            head: [headers],
            body: data,
            startY: 20,
            theme: "grid",
            styles: { fontSize: 9, cellPadding: 2, halign: "center" },
            headStyles: { fillColor: [68, 114, 196], textColor: 255, fontStyle: "bold" },
            margin: { left: 10, right: 10 }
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


$(document).on("click", ".filter-status", function (e) {
    e.preventDefault();

    let status = $(this).data("status").toString();

    // Handle List View
    $("#assetcategorytable tbody tr").each(function () {
        let rowStatus = $(this).find("td.status").data("status").toString();
        if (status === "" || rowStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });

    // Handle Grid View
    $("#gridViewContainer .col-md-6").each(function () {
        let cardStatus = $(this).find(".badge[data-status]").data("status").toString();
        if (status === "" || cardStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
});


 