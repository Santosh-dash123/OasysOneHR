let punchInTime = null;
let timer = null;


function formatDecimalToHm(decimalHours) {
    if (decimalHours == null || isNaN(decimalHours)) return "0h 00Min";

    const parts = decimalHours.toString().split('.');
    const hours = parts[0];
    const minutes = parts[1] ? parts[1].padEnd(2, '0') : '00';

    return `${hours}h${minutes}Min`;
}

$(document).ready(function () {
    $.get("/Attendance/GetEmpAttendanceDashboard", function (res) {
        if (res.success) {
            let data = res.data;
            let punchIn = data.punchIn;   // Make sure API returns these
            let punchOut = data.punchOut;
            let breaks = res.breaks || [];
            renderTimeline(punchIn, punchOut,breaks);


            //daily basis
            $("#totalWhours").text(formatDecimalToHm(data.totalHours));
            $("#productiveHours").text(formatDecimalToHm(data.productiveHours));
            $("#breakHours").text(formatDecimalToHm(data.breakHours));
            $("#overtime").text(formatDecimalToHm(data.overtimeHours));

            // Assign values
            $("#todayHours").text(data.totalHoursToday);
            $("#weekHours").text(data.totalHoursWeek);
            $("#monthHours").text(data.totalHoursMonth);
            $("#overtimeHours").text(data.overtimeThisMonth);

            // ❗ If you also want % changes, you can calculate separately
            // Example (dummy until you add stored proc logic for percentage):
            $("#todayPercentage").text("5% This Week");
            $("#weekPercentage").text("7% Last Week");
            $("#monthPercentage").text("8% Last Month");
            $("#overtimePercentage").text("6% Last Month");
        } else {
            alert(res.message);
        }
    });
});
function renderTimeline(punchIn, punchOut, breaks) {
    // If no PunchIn, nothing to render
    if (!punchIn) return;

    const container = $("#timelineBar");      // Progress bar container
    const labelContainer = $("#timelineLabels"); // Timeline labels container
    container.empty();       // Clear old timeline
    labelContainer.empty();  // Clear old labels

    // Convert PunchIn & PunchOut to Date objects
    const checkIn = new Date(punchIn);
    const checkOut = punchOut ? new Date(punchOut) : new Date(); // If no PunchOut → use current time

    // Fixed timeline start & end (06:00 AM → 11:00 PM)
    const timelineStart = new Date(checkIn);
    timelineStart.setHours(6, 0, 0, 0);

    const timelineEnd = new Date(checkIn);
    timelineEnd.setHours(23, 0, 0, 0);

    // Total minutes in the whole timeline (from 6:00 → 23:00)
    const totalMinutes = (timelineEnd - timelineStart) / (1000 * 60);

    // Helper: Convert "HH:mm" string → Date object (on same day as checkIn)
    const toDateTime = (baseDate, timeStr) => {
        if (!timeStr) return null;
        let [hh, mm] = timeStr.split(":");
        let d = new Date(baseDate);
        d.setHours(parseInt(hh), parseInt(mm), 0, 0);
        return d;
    };

    // Overtime starts after 9 working hours
    const overtimeStart = new Date(checkIn.getTime() + 9 * 60 * 60 * 1000);

    let segments = [];               // Store timeline segments (work, break, overtime)
    let current = new Date(checkIn); // Current marker (moves as we add segments)

    // 🔹 Add Work + Break segments dynamically from DB
    for (let b of breaks) {
        let bStart = toDateTime(checkIn, b.startTime); // Break start time
        let bEnd = toDateTime(checkIn, b.endTime);     // Break end time

        if (!bStart || !bEnd) continue; // Skip invalid breaks

        // If break overlaps with working time
        if (bEnd > checkIn && bStart < checkOut) {
            // Add work segment before the break
            if (current < bStart) {
                segments.push({
                    start: new Date(current),
                    end: new Date(Math.min(bStart, checkOut)),
                    color: "bg-success" // Productive work = Green
                });
            }
            // Add break segment
            segments.push({
                start: new Date(Math.max(bStart, checkIn)),
                end: new Date(Math.min(bEnd, checkOut)),
                color: "bg-warning" // Break = Yellow
            });
            // Move current pointer to after break
            current = new Date(Math.min(bEnd, checkOut));
        }
    }

    // 🔹 Remaining work/overtime after last break
    if (current < checkOut) {
        let workEnd = (checkOut > overtimeStart) ? overtimeStart : checkOut;

        // Add remaining work before overtime
        if (current < workEnd) {
            segments.push({
                start: new Date(current),
                end: new Date(workEnd),
                color: "bg-success"
            });
            current = workEnd;
        }

        // Add overtime segment if applicable
        if (checkOut > overtimeStart) {
            segments.push({
                start: new Date(overtimeStart),
                end: new Date(checkOut),
                color: "bg-info" // Overtime = Blue
            });
        }
    }

    // 🔹 Render timeline segments in % width relative to 06:00 → 23:00
    for (let s of segments) {
        let startMinutes = (s.start - timelineStart) / (1000 * 60);
        let endMinutes = (s.end - timelineStart) / (1000 * 60);

        // Skip segments outside timeline
        if (endMinutes < 0 || startMinutes > totalMinutes) continue;

        startMinutes = Math.max(0, startMinutes);
        endMinutes = Math.min(totalMinutes, endMinutes);

        let widthPct = ((endMinutes - startMinutes) / totalMinutes) * 100;
        let leftPct = (startMinutes / totalMinutes) * 100;

        container.append(`
            <div class="position-absolute ${s.color}" 
                 style="left:${leftPct.toFixed(2)}%; width:${widthPct.toFixed(2)}%; height:100%; border-radius:4px;">
            </div>
        `);
    }

    
    // 🔹 Render hourly labels below timeline (06:00 → 23:00)
    for (let h = 6; h <= 23; h++) {
        let hour12 = (h % 12 === 0) ? 12 : h % 12;  // convert 13→1, 14→2, ...
        let label = hour12 + ":00";
        labelContainer.append(`<span class="fs-10">${label}</span>`);
    }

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

// Badge helper for status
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
//show attendace list table
function loadAttendance(fromDate = null, toDate = null, status = null, sortBy = "Descending") {
    $.ajax({
        url: '/Attendance/GetAttendanceSummary',
        type: 'GET',
        dataType: 'json',
        data: {
            fromDate: fromDate,
            toDate: toDate,
            status: status,
            sortBy: sortBy
        },
        success: function (attendanceList) {
            let table = $("#AttendaceTable").DataTable();
            table.clear();

            if (attendanceList.length === 0) {
                table.row.add([
                    `<div class="text-center">No attendanceords found</div>`, "", "", "", "", "", "", ""
                ]).draw();
                return;
            }

            $.each(attendanceList, function (i, attendance ) {
                table.row.add([
                    attendance.date || "",
                    attendance.checkIn || "-",
                    getAttendanceStatusBadge(attendance.status),
                    attendance.checkOut || "-",
                    attendance.break || "-",
                    attendance.late || "-",
                    attendance.overtime || "-",
                    getProductionBadge(attendance.productionHours)
                ]);
            });

            table.draw();
        },
        error: function (xhr) {
            console.error("Error loading attendance.", xhr.responseText);
        }
    });
}

// Get current filters
function getCurrentFilters() {
    let status = $(".status-dropdown .dropdown-toggle").data("value") || null;
    let sortBy = $(".sort-dropdown .dropdown-toggle").data("value") || "Descending";
    let fromDate = $(".date-range").data("from") || null;
    let toDate = $(".date-range").data("to") || null;

    return { fromDate, toDate, status, sortBy };
}

// Status filter
$(".status-dropdown .dropdown-item").on("click", function () {
    let selectedValue = $(this).text().trim();
    let selectedId = $(this).data("value");
    $(".status-dropdown .dropdown-toggle").text(selectedValue).data("value", selectedId);

    let { fromDate, toDate, status, sortBy } = getCurrentFilters();
    loadAttendance(fromDate, toDate, status, sortBy);
});

// Sort filter
$(".sort-dropdown .dropdown-item").on("click", function () {
    let selectedValue = $(this).text().trim();
    let selectedSort = $(this).data("value");
    $(".sort-dropdown .dropdown-toggle").text("Sort By : " + selectedValue).data("value", selectedSort);

    let { fromDate, toDate, status, sortBy } = getCurrentFilters();
    loadAttendance(fromDate, toDate, status, sortBy);
});

// Date apply
$(".date-range").on("apply.daterangepicker", function (ev, picker) {
    let fromDate = picker.startDate.format("YYYY-MM-DD");
    let toDate = picker.endDate.format("YYYY-MM-DD");
    $(this).val(picker.startDate.format("DD/MM/YYYY") + " - " + picker.endDate.format("DD/MM/YYYY"))
        .data("from", fromDate).data("to", toDate);

    let { status, sortBy } = getCurrentFilters();
    loadAttendance(fromDate, toDate, status, sortBy);
});

// Date clear
$(".date-range").on("cancel.daterangepicker", function () {
    $(this).val("").data("from", null).data("to", null);

    let { status, sortBy } = getCurrentFilters();
    loadAttendance(null, null, status, sortBy);
});

// ✅ Default Load
$(".sort-dropdown .dropdown-toggle").text("Sort By : Descending").data("value", "Descending");
loadAttendance(null, null, null, "Descending");



function initializeAttendance(punchIn, hasCheckedOut) {
    punchInTime = punchIn ? new Date(punchIn) : null;

    if (!hasCheckedOut) {
        startTimer(); // only if not checked out
    } else {
        stopTimer(); // just to be safe
    }

    $(document).on("click", "#btnCheckIn", function () {
        $.post("/Attendance/CheckIn", {}, function (res) {
            if (res.success) location.reload();
        });
    });

    $(document).on("click", "#btnCheckOut", function () {
        $.post("/Attendance/CheckOut", {}, function (res) {
            if (res.success) location.reload();
        });
    });
}

function startTimer() {
    stopTimer(); // stop any existing timer
    if (!punchInTime) return;

    timer = setInterval(() => {
        let now = new Date();
        let diffMs = now - punchInTime; // milliseconds difference
        let totalMinutes = Math.floor(diffMs / 1000 / 60); // total minutes worked

        // Subtract dynamic break minutes if available
        let breakMinutes = typeof currentBreakMinutes !== 'undefined' ? currentBreakMinutes : 0;
        let productiveMinutes = totalMinutes - breakMinutes;

        if (productiveMinutes < 0) productiveMinutes = 0;

        // Convert to hours and minutes (HH.MM like SP)
        let hours = Math.floor(productiveMinutes / 60);
        let minutes = productiveMinutes % 60;

        // Convert minutes > 59 into decimal fraction of hour
        let decimalHours = hours + (minutes / 60);

        // Convert to HH.MM where 0.60 = 60 minutes
        let decimalHHMM = hours + (minutes / 100);

        // Round to 2 decimals
        decimalHHMM = Math.round(decimalHHMM * 100) / 100;

        document.getElementById("production").innerText =
            `Production : ${decimalHHMM.toFixed(2)} h`;
    }, 1000);
}







function stopTimer() {
    if (timer) clearInterval(timer);
}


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
        doc.text("EMployee Attendace Report", 15, 15);   // Title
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
