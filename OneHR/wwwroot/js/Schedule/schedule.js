$(document).ready(function () {
    loadDepartments();
    loadEmployees();
    loadShifts();
    function loadSchedules(fromDate = null, toDate = null, sortBy = "LAST7DAYS") {
    $.ajax({
        url: '/Schedule/GetScheduleList',
        type: 'GET',
        dataType: 'json',
        data: { fromDate, toDate, sortBy },
        success: function (schedules) {
            let scheduleTable = $("#scheduleTable").DataTable();
            scheduleTable.clear();

            if (!schedules || schedules.length === 0) {
                scheduleTable.row.add([
                    `<div class="text-center" colspan="5">No records found</div>`, "", "", "", ""
                ]).draw();
                return;
            }

            schedules.forEach((emp, index) => {
                let timingsHtml = "";
                if (emp.userAvailableTimings && emp.userAvailableTimings.length > 0) {
                    timingsHtml = emp.userAvailableTimings.map(t => `<p class="mb-0">${t}</p>`).join('');
                }

                // Build shift info
                let shiftsHtml = "";
                if (emp.shifts && emp.shifts.length > 0) {
                    shiftsHtml = emp.shifts.map(s => `
                        <div class="shift-block border rounded p-1 mb-1">
                            <strong>${s.shiftName || '-'}</strong><br/>
                            ${s.startTime || ''} - ${s.endTime || ''}<br/>
                            Break: ${s.breakTime || '-'}
                        </div>
                    `).join('');
                }

                scheduleTable.row.add([
                    index + 1,
                    `<div class="d-flex align-items-center file-name-icon">
                        <a href="#" class="avatar avatar-md border avatar-rounded">
                            <img src="${emp.employeeProfile || '../template/assets/img/users/user-32.jpg'}" class="img-fluid" alt="img">
                        </a>
                        <div class="ms-2">
                            <h6 class="fw-medium"><a href="#">${emp.fullName}</a></h6>
                        </div>
                    </div>`,
                    emp.departmentName || "-",
                    `<div>${timingsHtml}${shiftsHtml}</div>`,
                    `<div>
                        <a href="#" data-bs-toggle="modal" data-bs-target="#schedule_timing" class="btn btn-dark schedule-btn">Schedule Timing</a>
                    </div>`
                ]);
            });

            scheduleTable.draw();
        },
        error: function (xhr) {
            console.error("Error loading schedules.", xhr.responseText);
        }
    });
}

    //function loadSchedules(fromDate = null, toDate = null, sortBy = "LAST7DAYS") {
    //    $.ajax({
    //        url: '/Schedule/GetScheduleList',
    //        type: 'GET',
    //        dataType: 'json',
    //        data: { fromDate, toDate, sortBy },
    //        success: function (schedules) {
    //            //scheduleTable.clear();
    //            let scheduleTable = $("#scheduleTable").DataTable();
    //            scheduleTable.clear();
    //            if (!schedules || schedules.length === 0) {
    //                scheduleTable.row.add([
    //                    `<div class="text-center" colspan="5">No records found</div>`, "", "", "", ""
    //                ]).draw();
    //                return;
    //            }

    //            schedules.forEach((emp, index) => {
    //                let timings = Array.isArray(emp.userAvailableTimings) ? emp.userAvailableTimings : [emp.userAvailableTimings];
    //                let timingsHtml = timings.map(t => `<p class="mb-0">${t}</p>`).join('');

    //                scheduleTable.row.add([
    //                    index + 1,
    //                    `<div class="d-flex align-items-center file-name-icon">
    //                        <a href="#" class="avatar avatar-md border avatar-rounded">
    //                            <img src="${emp.employeeProfile || '../template/assets/img/users/user-32.jpg'}" class="img-fluid" alt="img">
    //                        </a>
    //                        <div class="ms-2">
    //                            <h6 class="fw-medium"><a href="#">${emp.fullName}</a></h6>
    //                        </div>
    //                    </div>`,
    //                    emp.departmentName || "-",
    //                    `<div>${timingsHtml}</div>`,
    //                    `<div>
    //                        <a href="#" data-bs-toggle="modal" data-bs-target="#schedule_timing" class="btn btn-dark schedule-btn">Schedule Timing</a>
    //                    </div>`
    //                ]);
    //            });

    //            scheduleTable.draw();
    //        },
    //        error: function (xhr) {
    //            console.error("Error loading schedules.", xhr.responseText);
    //        }
    //    });
    //}

    // Initial load
    loadSchedules();

    // Example: submit schedule form via AJAX
    $("#scheduleForm").submit(function (e) {
        e.preventDefault();
        var formData = $(this).serialize();

        $.post("/Schedule/ScheduleIUD", formData, action, function (res) {
            if (res.success) {
                alert(res.message);
                $("#schedule_timing").modal("hide");
                loadSchedules();
            } else {
                alert(res.message);
            }
        });
    });
});

function bindDropdown(elementId, data, valueField, textField, selectedValue = null) {
    var dropdown = $("#" + elementId);
    dropdown.empty();
    dropdown.append('<option value="">Select</option>');
    $.each(data, function (i, item) {
        dropdown.append('<option value="' + item[valueField] + '">' + item[textField] + '</option>');
    });

    if (selectedValue) {
        dropdown.val(selectedValue).trigger("change");
    }
}


// Load Departments
function loadDepartments() {
    $.get('/Master/GetDepartment', function (data) {
        bindDropdown("DepartmentDropdown", data, "id", "departmentName");
        //bindDropdown("DepartmentEditDropdown", data, "id", "departmentName");
    });
}

// Load Employees
function loadEmployees() {
    $.ajax({
        url: '/Master/GetEmployee',
        type: 'GET',
        success: function (data) {
            bindDropdown("employeeId", data, "id", "username");
            bindDropdown("editEmployeeId", data, "id", "username");

        }
    });
}

// Load Shifts
function loadShifts(selectedValue = null, elementId = "scheduleShiftId") {
   // GetTime();
    $.ajax({
        url: '/Master/GetShift',
        type: 'GET',
        success: function (data) {
            bindDropdown(elementId, data, "id", "shiftName", selectedValue);
            GetTime(selectedValue);
        },
        error: function () {
            console.error("Error loading shifts.");
        }
    });
}
// When employee changes
$("#employeeId").on('change',function () {
    var empId = $(this).val();

    if (empId) {
        $.ajax({
            url: '/Master/GetEmployeeShift',
            type: 'GET',
            data: { employeeId: empId },
            success: function (data) {
                if (data && data.shiftId) {
                    loadShifts(data.shiftId, "scheduleShiftId");
                    
                } else {
                    loadShifts(null, "scheduleShiftId");
                }
            },
            error: function () {
                console.error("Error fetching employee shift.");
            }
        });
    } else {
        loadShifts(null, "scheduleShiftId");
    }
});

//function GetTime(schedule) {
//    //console.log(schedule);
//    $.ajax({
//        url:'/'
//    })
//}

$('#scheduleShiftId').on('change', function () {
    var ShiftId = $(this).val();
    GetTime(ShiftId);
});
function GetTime(ShiftId) {
    $.ajax({
        url: '/Schedule/GetShiftTime',
        type: 'GET',
        data: { shiftId: ShiftId }, 
        success: function (shiftData) {
            if (shiftData.success && shiftData.data.length > 0) {
                var shift = shiftData.data[0];
                console.log("Shift Details:", shift);
                $('#startTime').val(shift.startTime);
                $('#endTime').val(shift.endTime);
                $('#minStartTime').val(shift.minStartTime);
                $('#maxStartTime').val(shift.maxStartTime);
                $('#minEndTime').val(shift.minEndTime);
                $('#maxEndTime').val(shift.maxEndTime);
                $('#breakTime').val(shift.breakTime);
            }
        },
        error: function (err) {
            console.error("Error fetching shift time", err);
        }
    });
}


//function loadShifts(selectedShiftId = null) {
//    $.ajax({
//        url: '/Master/GetShift', // or your endpoint
//        type: 'GET',
//        success: function (data) {
//            const $shiftDropdown = $("#scheduleShiftId");
//            $shiftDropdown.empty().append('<option value="">Select Shift</option>');

//            data.forEach(shift => {
//                const isSelected = selectedShiftId && shift.Id === selectedShiftId ? "selected" : "";
//                $shiftDropdown.append(`
//                    <option value="${shift.Id}" ${isSelected}
//                        data-minstart="${shift.MinStartTime}" 
//                        data-start="${shift.StartTime}" 
//                        data-maxstart="${shift.MaxStartTime}" 
//                        data-minend="${shift.MinEndTime}" 
//                        data-end="${shift.EndTime}" 
//                        data-maxend="${shift.MaxEndTime}" 
//                        data-breakstart="${shift.BreakStartTime}" 
//                        data-breaktime="${shift.BreakTime}" 
//                        data-breakend="${shift.BreakEndTime}">
//                        ${shift.ShiftName}
//                    </option>
//                `);
//            });

//            // If a shift was pre-selected, auto-fill the times
//            if (selectedShiftId) {
//                const selected = $shiftDropdown.find(":selected");
//                fillTimesFromShift(selected);
//            }
//        },
//        error: function () {
//            console.error("Error loading shifts.");
//        }
//    });
//}
function fillTimesFromShift(selected) {
    if (!selected.val()) return;

    $("#minStartTime").val(selected.data("minstart"));
    $("#startTime").val(selected.data("start"));
    $("#maxStartTime").val(selected.data("maxstart"));
    $("#minEndTime").val(selected.data("minend"));
    $("#endTime").val(selected.data("end"));
    $("#maxEndTime").val(selected.data("maxend"));
    $("#breakStartTime").val(selected.data("breakstart"));
    $("#breakTime").val(selected.data("breaktime"));
    $("#breakEndTime").val(selected.data("breakend"));
}

$(document).on("change", "#scheduleShiftId", function () {
    fillTimesFromShift($(this).find(":selected"));
});

$('#schedule_timing').on('shown.bs.modal', function () {
    const employeeId = $("#employeeId").val(); 
    if (!employeeId) return;

    $.get(`/Master/GetEmployee/${employeeId}`, function (emp) {
        // Pre-select department
        $("#DepartmentDropdown").val(emp.DepartmentId).trigger("change");

        // Pre-select shift and load its times
        loadShifts(emp.ShiftId);

        // Pre-fill date if needed
        if (emp.Date) $("#scheduleDate").val(emp.Date.split('T')[0]); // format date
    });
});


$("#scheduleForm").off("submit").on("submit", function (e) {
    e.preventDefault();

    // Validation
    let isValid = true;
    let message = "";

    if (!$("#DepartmentDropdown").val()) {
        isValid = false;
        message = "Please select a Department.";
    } else if (!$("#employeeId").val()) {
        isValid = false;
        message = "Please select an Employee.";
    } else if (!$("#scheduleShiftId").val()) {
        isValid = false;
        message = "Please select a Shift.";
    } else if (!$("#scheduleDate").val()) {
        isValid = false;
        message = "Please select a Date.";
    } else if (!$("#minStartTime").val()) {
        isValid = false;
        message = "Please enter Min Start Time.";
    } else if (!$("#startTime").val()) {
        isValid = false;
        message = "Please enter Start Time.";
    } else if (!$("#maxStartTime").val()) {
        isValid = false;
        message = "Please enter Max Start Time.";
    } else if (!$("#minEndTime").val()) {
        isValid = false;
        message = "Please enter Min End Time.";
    } else if (!$("#endTime").val()) {
        isValid = false;
        message = "Please enter End Time.";
    } else if (!$("#maxEndTime").val()) {
        isValid = false;
        message = "Please enter Max End Time.";
    } else if (!$("#breakStartTime").val()) {
        isValid = false;
        message = "Please enter Break Start Time.";
    } else if (!$("#breakTime").val()) {
        isValid = false;
        message = "Please enter Break Time.";
    } else if (!$("#breakEndTime").val()) {
        isValid = false;
        message = "Please enter Break End Time.";
    }

    if (!isValid) {
        alert(message); // show validation message
        return;
    }

    var formData = new FormData();
    formData.append("action", "INSERT");
    formData.append("DepartmentId", $("#DepartmentDropdown").val());
    formData.append("EmployeeId", $("#employeeId").val());
    formData.append("ShiftId", $("#scheduleShiftId").val());
    formData.append("Date", $("#scheduleDate").val());

    // Times
    formData.append("MinStartTime", $("#minStartTime").val());
    formData.append("StartTime", $("#startTime").val());
    formData.append("MaxStartTime", $("#maxStartTime").val());
    formData.append("MinEndTime", $("#minEndTime").val());
    formData.append("EndTime", $("#endTime").val());
    formData.append("MaxEndTime", $("#maxEndTime").val());
    formData.append("BreakStartTime", $("#breakStartTime").val());
    formData.append("BreakTime", $("#breakTime").val());
    formData.append("BreakEndTime", $("#breakEndTime").val());

    // Switches
    formData.append("ExtraHours", $("#customSwitch1").is(":checked"));
    formData.append("IsActive", $("#customSwitch2").is(":checked"));

    $.ajax({
        url: "/Schedule/ScheduleIUD",
        type: "POST",
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            if (res && res.success) {
                alert(res.message || "Schedule added successfully!");
                $("#schedule_timing").modal("hide");
                $("#scheduleForm")[0].reset();
                loadSchedules(); // refresh table
            } else {
                alert(res.message || "Error adding schedule");
            }
        },
        error: function (xhr) {
            alert("Error occurred: " + (xhr.responseText || xhr.statusText));
        }
    });
});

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