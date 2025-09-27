
$(document).ready(function () {
    $(".sort-dropdown .dropdown-toggle").text("Sort By : Ascending").data("value", "Ascending");
    loadAdminAttendance();
    loadAttendanceSummary();
});
function loadAttendanceSummary() {
    var fromDate = $('#fromDate').val(); // yyyy-MM-dd
    var toDate = $('#toDate').val();     // yyyy-MM-dd

    $.ajax({
        url: '/Attendance/GetAdminDashboardSummary',
        type: 'GET',                     // Use GET
        data: {
            fromDate: fromDate || null,
            toDate: toDate || null
        },
        success: function (response) {
            if (response.success) {
                // Update dashboard cards
                $('#totalEmployees').text(response.data.totalEmployees);
                $('#presentCount').text(response.data.present);
                $('#lateLoginCount').text(response.data.lateLogin);
                $('#uninformedCount').text(response.data.uninformed);
                $('#permissionCount').text(response.data.permission);
                $('#absentCount').text(response.data.absent);


                // Render absent avatars
                var container = $('#absentAvatarContainer');
                container.empty(); // Clear previous avatars

                var profiles = [];
                if (response.data.absentEmployeeProfiles) {
                    // Split comma-separated string into array
                    profiles = response.data.absentEmployeeProfiles.split(',').filter(function (p) {
                        return p.trim() !== ''; // remove empty strings
                    });
                }

                var maxDisplay = 5;

                profiles.forEach(function (img, index) {
                    if (index < maxDisplay) {
                        container.append(
                            `<span class="avatar avatar-rounded">
                                <img class="border border-white" src="${img}" alt="img">
                             </span>`
                        );
                    }
                });

                if (profiles.length > maxDisplay) {
                    container.append(
                        `<a class="avatar bg-primary avatar-rounded text-fixed-white fs-12" href="javascript:void(0);">
                            +${profiles.length - maxDisplay}
                         </a>`
                    );
                }

            } else {
                alert(response.message);
            }
        },
        error: function (err) {
            console.error(err);
            alert('Error loading attendance summary.');
        }
    });
}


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
function loadAdminAttendance(fromDate = null, toDate = null, dep = null, status = null, sortBy = "Ascending") {
    $.ajax({
        url: '/Attendance/GetAdminAttendanceSummary',
        type: 'GET',
        dataType: 'json',
        data: { fromDate, toDate, dep, status, sortBy },
        success: function (response) {
            let table = $('.datatable').DataTable();
            table.clear(); // just clear rows

            if (!response.success || response.data.length === 0) {
                table.row.add([
                    `<div class="text-center w-100">No attendance records found</div>`,
                    "", "", "", "", "", "", ""
                ]);
                table.draw();
                return;
            }

            $.each(response.data, function (i, attendance) {
                           table.row.add([
                               `<span class="d-block text-center">${i + 1}</span>`,
                               `<div class="d-flex align-items-center file-name-icon">
                   <a href="#" class="avatar avatar-md border avatar-rounded">
                       <img src="${attendance.employeeProfile}" class="img-fluid" alt="img">
                   </a>
                   <div class="ms-2">
                       <h6 class="fw-medium"><a href="#">${attendance.employeeName}</a></h6>
                       <span class="fs-12 fw-normal ">${attendance.department}</span>
                   </div>
               </div>`,
                               getAttendanceStatusBadge(attendance.status),
                               attendance.checkIn || "-",
                               attendance.checkOut || "-",
                               attendance.break || "-",
                               attendance.late || "-",
                               getProductionBadge(attendance.productionHours),
                               `<div class="action-icon d-inline-flex">
                   <a href="#" class="me-2" data-bs-toggle="modal" data-bs-target="#edit_attendance">
                       <i class="ti ti-edit"></i>
                   </a>
               </div>`
                           ]);
              
            });

            table.draw();
        },
        error: function (xhr) {
            console.error("Error loading attendance.", xhr.responseText);
        }
    });
}

// Helper function to render attendance status badge
function getAttendanceStatusBadge(status) {
    if (!status) return "";
    if (status.toLowerCase() === "present") {
        return `<span class="badge badge-success-transparent d-inline-flex align-items-center">
                    <i class="ti ti-point-filled me-1"></i>Present
                </span>`;
    } else if (status.toLowerCase() === "absent") {
        return `<span class="badge badge-danger-transparent d-inline-flex align-items-center">
                    <i class="ti ti-point-filled me-1"></i>Absent
                </span>`;
    }
    return `<span class="badge badge-secondary">${status}</span>`;
}

// Badge helper for production hours
function getProductionBadge(hours) {
    if (!hours) return "-";
    return `<span class="badge badge-success d-inline-flex align-items-center">
                <i class="ti ti-clock-hour-11 me-1"></i>${hours}Hrs
            </span>`;
}
// Get current filter values
function getCurrentFilters() {
    let status = $(".status-dropdown .dropdown-toggle").data("value") || null;
    let sortBy = $(".sort-dropdown .dropdown-toggle").data("value") || "Ascending";
    let fromDate = $(".date-range").data("from") || null;
    let toDate = $(".date-range").data("to") || null;
    let dep = $(".dep-dropdown .dropdown-toggle").data("value") || null;

    return { fromDate, toDate, status, sortBy, dep };
}

// Status filter
$(".status-dropdown .dropdown-item").on("click", function () {
    let selectedValue = $(this).text().trim();
    let selectedId = $(this).data("value");
    $(".status-dropdown .dropdown-toggle").text(selectedValue).data("value", selectedId);

    let { fromDate, toDate, status, sortBy, dep } = getCurrentFilters();
    loadAdminAttendance(fromDate, toDate, dep, status, sortBy);
});

// Sort filter
$(".sort-dropdown .dropdown-item").on("click", function () {
    let selectedValue = $(this).text().trim();
    let selectedSort = $(this).data("value");
    $(".sort-dropdown .dropdown-toggle").text("Sort By : " + selectedValue).data("value", selectedSort);

    let { fromDate, toDate, status, sortBy, dep } = getCurrentFilters();
    loadAdminAttendance(fromDate, toDate, dep, status, selectedSort);
});

// Department filter
$(".dep-dropdown .dropdown-item").on("click", function () {
    let selectedValue = $(this).text().trim();
    let selectedDep = $(this).data("value");
    $(".dep-dropdown .dropdown-toggle").text(selectedValue).data("value", selectedDep);

    let { fromDate, toDate, status, sortBy, dep } = getCurrentFilters();
    loadAdminAttendance(fromDate, toDate, selectedDep, status, sortBy);
});

// Date apply
$(".date-range").on("apply.daterangepicker", function (ev, picker) {
    let fromDate = picker.startDate.format("YYYY-MM-DD");
    let toDate = picker.endDate.format("YYYY-MM-DD");
    $(this).val(picker.startDate.format("DD/MM/YYYY") + " - " + picker.endDate.format("DD/MM/YYYY"))
        .data("from", fromDate).data("to", toDate);

    let { status, sortBy, dep } = getCurrentFilters();
    loadAdminAttendance(fromDate, toDate, dep, status, sortBy);
});

// Date clear
$(".date-range").on("cancel.daterangepicker", function () {
    $(this).val("").data("from", null).data("to", null);

    let { status, sortBy, dep } = getCurrentFilters();
    loadAdminAttendance(null, null, dep, status, sortBy);
});

//for PDF & Excel
var ExportUtils = {
    today: function () {
        let d = new Date();
        let day = String(d.getDate()).padStart(2, '0');
        let month = String(d.getMonth() + 1).padStart(2, '0');
        let year = d.getFullYear();
        return day + "-" + month + "-" + year;
    },

    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        let doc = new jsPDF();
        let table = document.getElementById(tableId);

        // --- Report Header ---
        doc.setFontSize(14);
        doc.text("Attendace Admin Report", 15, 15);   // Title
        doc.setFontSize(11);
        doc.text("Date: " + this.today(), 15, 25); // Date below title

        // --- Get Table Headers (skip last column) ---
        let headerCells = table.querySelectorAll("thead th");
        let headers = [];
        for (let i = 0; i < headerCells.length - 1; i++) {
            headers.push(headerCells[i].innerText);
        }

        // --- Get Table Data (skip last column) ---
        let rows = table.querySelectorAll("tbody tr");
        let data = [];
        for (let i = 0; i < rows.length; i++) {
            let rowData = [];
            let cells = rows[i].querySelectorAll("td");
            for (let j = 0; j < cells.length - 1; j++) {
                rowData.push(cells[j].innerText);
            }
            data.push(rowData);
        }

        // --- Draw Table ---
        doc.autoTable({
            head: [headers],
            body: data,
            startY: 35
        });

        // --- Save PDF ---
        doc.save(tableId + "_" + this.today() + ".pdf");
    },

    exportTableToExcel: function (tableId) {
        let table = document.getElementById(tableId).cloneNode(true);

        // Remove last column from all rows
        for (let i = 0; i < table.rows.length; i++) {
            table.rows[i].deleteCell(-1);
        }

        // Export as Excel
        let html = table.outerHTML;
        let a = document.createElement("a");
        a.href = 'data:application/vnd.ms-excel,' + encodeURIComponent(html);
        a.download = tableId + "_" + this.today() + ".xls";
        a.click();
    }
};
