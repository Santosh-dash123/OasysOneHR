$(function () {
    attachHolidayValidationHandlers();
    loadStatus();
    // Add Holiday
    $("#addHolidayForm").submit(function (e) {
        e.preventDefault();
        if (!validateHolidayForm("addHolidayForm")) return;
        saveHoliday();
    });

    // Edit Holiday
    $("#editHolidayForm").submit(function (e) {
        e.preventDefault();
        if (!validateHolidayForm("editHolidayForm")) return;
        updateHoliday();
    });

    // Delete holiday
    $(document).on("click", ".delete-btn", function () {
        let id = $(this).data("id");
        deleteHoliday(id);
    });

    // Edit button click
    $(document).on("click", ".edit-btn", function () {
        openEditHolidayModal(
            $(this).data("id"),
            $(this).data("name"),
            $(this).data("date"),
            $(this).data("description"),
            $(this).data("statusid")
        );
    });
     

    // Reset forms when modal closes
    $('#add_holiday, #edit_holiday').on('hidden.bs.modal', function () {
        let $form = $(this).find('form');
        $form[0].reset();
        clearHolidayFormErrors($form);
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

//function loadStatus() {
//    $.ajax({
//        url: '/Master/GetStatus',
//        type: 'GET',
//        success: function (data) {
//            bindDropdown("holidayStatus", data, "statusId", "statusName"); // Add Holiday
//            bindDropdown("editHolidayStatus", data, "statusId", "statusName"); // Edit Holiday
//        }
//    });
//}


//   Add new holiday
function loadStatus() {
    $.ajax({
        url: '/Master/GetStatus',
        type: 'GET',
        success: function (data) {
            // Allowed statuses
            const allowed = ["Upcoming", "Expired", "Ongoing", "Rejected", "Pending for Approval"];

            // Filter only required ones
            let filtered = data.filter(x => allowed.includes(x.statusName));

            // Target dropdowns
            const dropdowns = ["#holidayStatus", "#editHolidayStatus"];

            dropdowns.forEach(id => {
                let $ddl = $(id);
                $ddl.empty().append('<option value="">--Select--</option>');

                filtered.forEach(item => {
                    let colorClass = "";
                    switch (item.statusName) {
                        case "Upcoming": colorClass = "text-primary fw-bold"; break;
                        case "Ongoing": colorClass = "text-success fw-bold"; break;
                        case "Expired": colorClass = "text-danger fw-bold"; break;
                        case "Rejected": colorClass = "text-dark fw-bold"; break;
                        case "Pending for Approval": colorClass = "text-warning fw-bold"; break;
                    }

                    $ddl.append(`<option value="${item.statusId}" class="${colorClass}">${item.statusName}</option>`);
                });
            });
        }
    });
}

function saveHoliday() {
    let formData = new FormData($("#addHolidayForm")[0]);
    formData.append("Action", "INSERT");

    $.ajax({
        url: '/Holiday/SaveHoliday',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            if (response.success) {
                // Close modal first
                $("#add_holiday").modal("hide");

                // Wait until modal fully closes
                $('#add_holiday').on('hidden.bs.modal', function () {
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


//  Update holiday
function updateHoliday() {
    Swal.fire({
        title: 'Are you sure?',
        text: "Do you really want to update this holiday?",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, update it!',
        cancelButtonText: 'No, cancel',
        reverseButtons: true
    }).then((result) => {
        if (result.isConfirmed) {
            let formData = new FormData($("#editHolidayForm")[0]);
            formData.append("Action", "UPDATE");

            $.ajax({
                url: '/Holiday/SaveHoliday',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (response) {
                    if (response.success) {
                        // Close modal first
                        $("#edit_holiday").modal("hide");

                        // Wait until modal fully closes
                        $('#edit_holiday').one('hidden.bs.modal', function () {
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



//   Delete holiday 
function deleteHoliday(id) {
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
    }).then((result) => {
        if (result.isConfirmed) {
            $.post('/Holiday/SaveHoliday', { id: id, Action: 'DELETE' }, function (res) {
                if (res.success) {
                    Swal.fire("Deleted!", res.message || "Holiday deleted successfully", "success")
                        .then(() => location.reload());
                } else {
                    Swal.fire("Error!", res.message || "Failed to delete holiday", "error");
                }
            }).fail(function () {
                Swal.fire("Error!", "An error occurred while deleting the holiday.", "error");
            });
        }
    });
}


//   Open Edit Modal
function openEditHolidayModal(id, name, date, description, statusId) {
    $("#editHolidayId").val(id);
    $("#editHolidayName").val(name);
    $("#editHolidayDate").val(date);
    $("#editHolidayDesc").val(description);
    $("#editHolidayStatus").val(statusId); 
    $("#edit_holiday").modal("show");
}

 
// Validation functions
 
function validateHolidayForm(formId) {
    let isValid = true;
    let selectors = formId === "addHolidayForm"
        ? ["#holidayName", "#holidayDate","#holidayDesc", "#holidayStatus"]
        : ["#editHolidayName", "#editHolidayDate","#editHolidayDesc", "#editHolidayStatus"];

    selectors.forEach(function (id) {
        let $el = $(id);
        if (!$el.val() || !$el.val().trim()) {
            showHolidayError($el, "This field is required");
            isValid = false;
        } else {
            clearHolidayError($el);
        }
    });

    return isValid;
}

function attachHolidayValidationHandlers() {
    $("#holidayName, #holidayDate, #holidayStatus, #editHolidayName, #editHolidayDate, #editHolidayStatus")
        .on("input change blur", function () {
            if ($(this).val() && $(this).val().trim() !== "") {
                clearHolidayError($(this));
            }
        });
}

function showHolidayError($el, message) {
    clearHolidayError($el);
    $el.addClass("is-invalid");
    let $error = $("<span class='text-danger error-msg'>" + message + "</span>");
    $el.after($error);
}

function clearHolidayError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}

function clearHolidayFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
}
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
            startY: 25 // push table down to avoid overlap with date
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



//filteration for active 
$(document).on("click", ".filter-status", function (e) {
    e.preventDefault();
    var status = $(this).data("status"); // e.g., "Ongoing"

    $("#holidaytable tbody tr").each(function () {
        var rowStatus = $(this).find(".status span").text().trim();
        if (status === "" || rowStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
});

$(document).ready(function() {
    let currentYear = new Date().getFullYear();

    $(".year-dropdown .dropdown-toggle").text(currentYear);
    fetchHolidaysByYear(currentYear);

    $(".year-dropdown .dropdown-item").on("click", function () {
        let year = parseInt($(this).text().trim());
        $(this).closest(".dropdown").find(".dropdown-toggle").text(year);
        fetchHolidaysByYear(year);
    });

    function fetchHolidaysByYear(year) {
        $.ajax({
            url: '/Holiday/FetchHolidaysJson',
            type: 'GET',
            data: { year: year },
            success: function (holidays) {
                console.log(holidays); // Debug: check data
                let tbody = $("#holidaytable tbody");
                tbody.empty();

                let count = 1;
                holidays.forEach(item => {
                    let statusBadge = getStatusBadge(item.statusName);
                    let holidayDate = item.holidayDate && item.holidayDate != "0001-01-01T00:00:00" ?
                        new Date(item.holidayDate).toLocaleDateString('en-GB') : '';

                    let row = `<tr>
                        <td>${count}</td>
                        <td>${item.holidayName}</td>
                        <td>${holidayDate}</td>
                        <td style="white-space: pre-wrap;">${item.h_Description || ''}</td>
                        <td class="status">${statusBadge}</td>
                        <td class="text-center">
                            <div class="action-icon d-inline-flex gap-3">
                                <button type="button" class="btn btn-lg p-0 edit-btn"
                                        data-id="${item.id}"
                                        data-name="${item.holidayName}"
                                        data-date="${holidayDate ? item.holidayDate.split('T')[0] : ''}"
                                        data-description="${item.h_Description || ''}"
                                        data-statusid="${item.statusId || ''}"
                                        style="background:none; border:none; box-shadow:none; color:#5d6364;">
                                    <i class="ti ti-edit"></i>
                                </button>
                                <button type="button" class="btn btn-lg p-0 delete-btn"
                                        data-id="${item.id}"
                                        style="background:none; border:none; box-shadow:none; color:#5d6364;">
                                    <i class="ti ti-trash"></i>
                                </button>
                            </div>
                        </td>
                    </tr>`;
                    tbody.append(row);
                    count++;
                });
            },
            error: function (err) {
                console.error(err);
            }
        });
    }

    function getStatusBadge(statusName) {
        switch (statusName) {
            case "Upcoming": return '<span class="badge bg-primary">Upcoming</span>';
            case "Ongoing": return '<span class="badge bg-success">Ongoing</span>';
            case "Expired": return '<span class="badge bg-danger">Expired</span>';
            case "Rejected": return '<span class="badge bg-dark">Rejected</span>';
            case "Pending for Approval": return '<span class="badge bg-warning text-dark">Pending for Approval</span>';
            default: return `<span class="badge bg-secondary">${statusName}</span>`;
        }
    }
});



