$(document).ready(function () {
	loadDepartments();
	loadDesignations();
	GetAllEmployees(selectedStatus, selectedFilter, selectedDesignation);
	loadEmployeeCounts();
	loadShiftRadios();

	// Show list view by default
	// Show list view by default
	$('#employeelist').show();
	$('#employeegrid').hide();

	// Handle list view button clickselectedStatus
	$('#listViewBtn').on('click', function () {
		$('#employeelist').show();
		$('#employeegrid').hide();

		$('#listViewBtn').addClass('bg-primary text-white');
		$('#gridViewBtn').removeClass('bg-primary text-white');
	});

	// Handle grid view button click
	$('#gridViewBtn').on('click', function () {
		$('#employeegrid').show();
		$('#employeelist').hide();

		$('#gridViewBtn').addClass('bg-primary text-white');
		$('#listViewBtn').removeClass('bg-primary text-white');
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

// Load Departments
function loadDepartments() {
	$.ajax({
		url: '/Master/GetDepartment',
		type: 'GET',
		success: function (data) {
			bindDropdown("DepartmentId", data, "id", "departmentName");
		},
		error: function (xhr, status, error) {
			console.error("Error loading departments: ", error);
		}
	});
}


// Load Designations
function loadDesignations() {
	$.ajax({
		url: '/Master/GetDesignation',
		type: 'GET',
		success: function (data) {
			bindDropdown("DesignationId", data, "id", "designationName");
		},
		error: function (xhr, status, error) {
			console.error("Error loading designations: ", error);
		}
	});
}


// Load Shifts
//function loadShifts(selectedValue = null, elementId = "scheduleShiftId") {
//	$.ajax({
//		url: '/Master/GetShift',
//		type: 'GET',
//		success: function (data) {
//			bindDropdown(elementId, data, "id", "shiftName", selectedValue);
//		},
//		error: function () {
//			console.error("Error loading shifts.");
//		}
//	});
//}
function loadShiftRadios(selectedValue = null, elementId = "shiftRadioGroup") {
	$.ajax({
		url: '/Master/GetShift',
		type: 'GET',
		success: function (data) {
			var container = $("#" + elementId);
			container.empty();

			$.each(data, function (index, shift) {
				var isChecked = "";

				// If selectedValue provided, check that one
				if (selectedValue && shift.id === selectedValue) {
					isChecked = "checked";
				}
				// Else default MorningShift
				else if (!selectedValue && shift.shiftName.toLowerCase().includes("morning")) {
					isChecked = "checked";
				}

				var radioHtml = `
                    <div class="form-check form-check-inline">
                        <input class="form-check-input" type="radio" 
                               name="ShiftId" 
                               id="Shift_${shift.id}" 
                               value="${shift.id}" ${isChecked}>
                        <label class="form-check-label" for="Shift_${shift.id}">
                            ${shift.shiftName}
                        </label>
                    </div>
                `;

				container.append(radioHtml);
			});
		},
		error: function () {
			console.error("Error loading shifts.");
		}
	});
}

// Live preview when employee profile file is selected
$("#EmployeeProfile").on("change", function () {
	var file = this.files[0];
	if (file) {
		var reader = new FileReader();
		reader.onload = function (e) {
			$("#employeeProfilePreview").attr("src", e.target.result); // show preview
		};
		reader.readAsDataURL(file);
	}
});


//Saave Employee
function SaveEmployee() {
	// --- Validation ---
	let firstName = $("#FirstName").val().trim();
	let empId = $("#EmpId").val().trim();
	let joiningDate = $("#JoiningDate").val();
	let userName = $("#UserName").val().trim();
	let email = $("#EmailId").val().trim();
	let password = $("#Password").val();
	let confirmPassword = $("#ConfirmPassword").val();
	let phone = $("#PhoneNumber").val().trim();
	let aadhaar = $("#AadhaarNumber").val().trim();
	let deptId = $("#DepartmentId").val();
	let designationId = $("#DesignationId").val();

	if (firstName === "") {
		alert("First Name is required");
		return;
	}
	if (empId === "") {
		alert("Employee ID is required");
		return;
	}
	if (joiningDate === "") {
		alert("Joining Date is required");
		return;
	}
	if (userName === "") {
		alert("Username is required");
		return;
	}
	if (email === "" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		alert("Valid Email is required");
		return;
	}
	if (password === "") {
		alert("Password is required");
		return;
	}
	if (confirmPassword !== password) {
		alert("Passwords do not match");
		return;
	}
	if (phone === "" || !/^[0-9]{10}$/.test(phone)) {
		alert("Valid 10-digit Phone Number is required");
		return;
	}
	if (aadhaar === "" || !/^[0-9]{12}$/.test(aadhaar)) {
		alert("Valid 12-digit Aadhaar Number is required");
		return;
	}
	if (deptId === "" || designationId === "") {
		alert("Department and Designation are required");
		return;
	}

	// --- Prepare FormData (all in same format) ---
	var formData = new FormData();
	formData.append("FirstName", $("#FirstName").val());
	formData.append("LastName", $("#LastName").val());
	formData.append("EmpId", $("#EmpId").val());
	formData.append("JoiningDate", $("#JoiningDate").val());
	formData.append("UserName", $("#UserName").val());
	formData.append("EmailId", $("#EmailId").val());
	formData.append("Password", $("#Password").val());
	formData.append("PhoneNumber", $("#PhoneNumber").val());
	formData.append("AadharCard", $("#AadhaarNumber").val());
	formData.append("Company", $("#CompanyName").val() || "");
	formData.append("CompanyName", $("#CompanyName").val());
	formData.append("DepartmentId", $("#DepartmentId").val());
	formData.append("DesignationId", $("#DesignationId").val());
	formData.append("ShiftId", $("input[name='ShiftId']:checked").val());
	formData.append("About", $("#About").val());
	formData.append("IsActive", true);
	formData.append("Action", "INSERT");

	// Profile image
	var profileFile = $("#EmployeeProfile")[0].files[0];
	if (profileFile) {
		formData.append("EmployeeProfile", profileFile);
	}

	// --- AJAX ---
	$.ajax({
		url: '/Employee/SaveEmployee',
		type: 'POST',
		data: formData,
		processData: false,
		contentType: false,
		success: function (response) {
			if (response.success) {
				alert(response.message);
				$("#add_employee").modal("hide");
				window.location.reload();
			} else {
				alert(response.message || "Something went wrong");
			}
		},
		error: function (err) {
			console.log(err);
			alert("Error while saving employee");
		}
	});
}


function loadEmployeeCounts() {
	$.ajax({
		url: '/Employee/GetEmployeeCounts',
		type: 'GET',
		success: function (data) {
			$('#totalEmp').text(data.TotalEmployees);
			$('#activeEmp').text(data.ActiveEmployees);
			$('#inactiveEmp').text(data.InactiveEmployees);
			$('#newEmp').text(data.NewJoiners);
		},
		error: function () {
			console.error("Error loading dashboard counts.");
		}
	});
}


//let selectedStatus = -1;
//let selectedFilter = null;
//let selectedDesignation = null;


//$(document).on("click", ".filter-status", function () {
//	selectedStatus = $(this).data("status");
//	GetAllEmployees(selectedStatus, selectedFilter);

//});

//$(document).on("click", ".filter-sort", function () {
//	selectedFilter = $(this).data("filter");
//	GetAllEmployees(selectedStatus, selectedFilter);
//});

//$(document).on("click", ".filter-designation", function () {
//	selectedDesignation = $(this).data("designation");
//	GetAllEmployees(selectedStatus, selectedFilter, selectedDesignation);
//});


//for date format change

function GetAllEmployees(status = -1, filter = null, designation = null, fromDate = null, toDate = null) {
	$.ajax({
		url: '/Employee/GetEmployees',
		type: 'GET',
		data: { status, filter, designation, fromDate, toDate },
		success: function (data) {
			let table = $("#employeetable").DataTable(); // get DataTable instance
			table.clear(); // clear old rows

			const $grid = $("#employeeGridContainer");
			$grid.empty(); // clear grid cards

			if (!data || data.length === 0) {
				// No employees → add a single row
				table.row.add([
					`<div class="text-center">No employees found</div>`,
					"", "", "", "", "", "", "", ""
				]).draw();
				return;
			}

			$.each(data, function (i, emp) {
				const statusClass = emp.IsActive ? "badge-success" : "badge-danger";
				const statusText = emp.IsActive ? "Active" : "Inactive";

				const profileImg = emp.EmployeeProfile && emp.EmployeeProfile !== ""
					? emp.EmployeeProfile
					: "/assets/img/users/default-avatar.jpg";

				function formatDate(dateString, style = "short") {
					if (!dateString) return "";
					const date = new Date(dateString);
					return style === "short"
						? date.toLocaleDateString("en-GB")
						: date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
				}

				// --- Table Row (DataTable expects an array of <td> contents) ---
				table.row.add([
					`<div class="form-check form-check-md">
                <input class="form-check-input" type="checkbox">
            </div>`,
					emp.EmpId || '',
					`<div class="d-flex align-items-center">
                <a href="/EmployeeDetails/EmployeeDetails?empId=${emp.Id}" class="avatar avatar-md border avatar-rounded">
                    <img src="${profileImg}" class="img-fluid" alt="img">
                </a>
                <div class="ms-2">
                    <h6 class="fw-medium"><a href="/EmployeeDetails/EmployeeDetails?empId=${emp.Id}">${emp.Name || ''}</a></h6>
                    <span class="fs-12 fw-normal">${emp.Designation || 'N/A'}</span>
                </div>
            </div>`,
					emp.EmailId || '',
					emp.PhoneNumber || '',
					emp.Designation || '',
					formatDate(emp.JoiningDate, "long"),
					`<span class="badge ${statusClass} d-inline-flex align-items-center badge-xs">
                <i class="ti ti-point-filled me-1"></i>${statusText}
            </span>`,
					`<div class="action-icon d-inline-flex">
                <a href="#" class="me-2 edit-employee" data-userid="${emp.Id}" data-bs-toggle="modal" data-bs-target="#edit_employee">
                    <i class="ti ti-edit"></i>
                </a>
            </div>`
				]);

				// --- Grid View Card ---
				const card = `
        <div class="col-xl-3 col-lg-4 col-md-6">
            <div class="card">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <div class="form-check form-check-md">
                            <input class="form-check-input" type="checkbox">
                        </div>
                        <div>
                            <a href="/EmployeeDetails/EmployeeDetails?empId=${emp.Id}" class="avatar avatar-xl avatar-rounded online border p-1 border-primary rounded-circle">
                                <img src="${profileImg}" class="img-fluid h-auto w-auto" alt="img">
                            </a>
                        </div>
                        <div class="dropdown">
                            <button class="btn btn-icon btn-sm rounded-circle" type="button" data-bs-toggle="dropdown">
                                <i class="ti ti-dots-vertical"></i>
                            </button>
                            <ul class="dropdown-menu dropdown-menu-end p-3">
                                <li><a class="dropdown-item edit-employee" data-userid="${emp.Id}" href="javascript:void(0);" data-bs-toggle="modal" data-bs-target="#edit_employee">
                                    <i class="ti ti-edit me-1"></i>Edit</a></li>
                            </ul>
                        </div>
                    </div>
                    <div class="text-center mb-3">
                        <h6 class="mb-1"><a href="/EmployeeDetails/EmployeeDetails?empId=${emp.Id}">${emp.Name}</a></h6>
                        <span class="badge bg-pink-transparent fs-10 fw-medium">${emp.Designation}</span>
                    </div>
                </div>
            </div>
        </div>`;
				$grid.append(card);
			});

			// finally draw the table
			table.draw();
		},

		//success: function (data) {
		//	//const $tableBody = $("#employeeTableBody");
		//	//const $grid = $("#employeeGridContainer");

		//	//$tableBody.empty();
		//	//$grid.empty();
		//	let table = $("#employeetable").DataTable(); // get DataTable instance
		//	table.clear(); // clear old rows

		//	const $grid = $("#employeeGridContainer");
		//	$grid.empty(); // clear grid cards

		//	if (!data || data.length === 0) {
		//		// No employees → add a single row
		//		table.row.add([
		//			`<div class="text-center">No employees found</div>`,
		//			"", "", "", "", "", "", "", ""
		//		]).draw();
		//		return;
		//	}
		//	$.each(data, function (i, emp) {
		//		const statusClass = emp.IsActive ? "badge-success" : "badge-danger";
		//		const statusText = emp.IsActive ? "Active" : "Inactive";

		//		//  Use EmployeeProfile field from DB
		//		const profileImg = emp.EmployeeProfile && emp.EmployeeProfile !== ""
		//			? emp.EmployeeProfile
		//			: "/assets/img/users/default-avatar.jpg"; // fallback image

		//		//  Date formatting helper
		//		function formatDate(dateString, style = "short") {
		//			if (!dateString) return "";
		//			const date = new Date(dateString);
		//			return style === "short"
		//				? date.toLocaleDateString("en-GB")
		//				: date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
		//		}

		//		//  Productivity color logic
		//		let progressClass = "bg-purple";
		//		let textClass = "text-purple";
		//		if (emp.Productivity >= 90) {
		//			progressClass = "bg-success";  // green
		//			textClass = "text-success";
		//		} else if (emp.Productivity >= 70) {
		//			progressClass = "bg-pink";     // pink
		//			textClass = "text-pink";
		//		} else if (emp.Productivity >= 50) {
		//			progressClass = "bg-warning";  // yellow
		//			textClass = "text-warning";
		//		} else {
		//			progressClass = "bg-danger";   // red
		//			textClass = "text-danger";
		//		}

		//		// --- List View Row ---
		//		const row = `
		//			<tr>
		//				<td>
		//					<div class="form-check form-check-md">
		//						<input class="form-check-input" type="checkbox">
		//					</div>
		//				</td>
		//				<td>${emp.EmpId || ''}</td>
		//				<td>
		//					<div class="d-flex align-items-center">
		//						<a href="/EmployeeDetails/EmployeeDetails?empId=${emp.Id}" class="avatar avatar-md border avatar-rounded">
		//							<img src="${profileImg}" class="img-fluid" alt="img">
		//						</a>
		//						<div class="ms-2">
		//							<h6 class="fw-medium"><a href="/EmployeeDetails/EmployeeDetails?empId=${emp.Id}">${emp.Name || ''}</a></h6>
		//							<span class="fs-12 fw-normal">${emp.Designation || 'N/A'}</span>
		//						</div>
		//					</div>
		//				</td>
		//				<td>${emp.EmailId || ''}</td>
		//				<td>${emp.PhoneNumber || ''}</td>
		//				<td>${emp.Designation || ''}</td>
		//				<td>${formatDate(emp.JoiningDate, "long")}</td>
		//				<td>
		//					<span class="badge ${statusClass} d-inline-flex align-items-center badge-xs">
		//						<i class="ti ti-point-filled me-1"></i>${statusText}
		//					</span>
		//				</td>
		//				<td>
		//					<div class="action-icon d-inline-flex">
		//						<a href="#" class="me-2 edit-employee" data-userid="${emp.Id}" data-bs-toggle="modal" data-bs-target="#edit_employee">
		//							<i class="ti ti-edit"></i>
		//						</a>

		//					</div>
		//				</td>
		//			</tr>
		//		`;
		//		$tableBody.append(row);

		//		// --- Grid View Card ---
		//		const card = `
		//		<div class="col-xl-3 col-lg-4 col-md-6">
		//			<div class="card">
		//				<div class="card-body">
		//					<div class="d-flex justify-content-between align-items-start mb-2">
		//						<div class="form-check form-check-md">
		//							<input class="form-check-input" type="checkbox">
		//						</div>
		//						<div>
		//							<a href="/EmployeeDetails/EmployeeDetails?empId=${emp.Id}" class="avatar avatar-xl avatar-rounded online border p-1 border-primary rounded-circle">
		//								<img src="${profileImg}" class="img-fluid h-auto w-auto" alt="img">
		//							</a>
		//						</div>
		//						<div class="dropdown">
		//							<button class="btn btn-icon btn-sm rounded-circle" type="button" data-bs-toggle="dropdown">
		//								<i class="ti ti-dots-vertical"></i>
		//							</button>
		//							<ul class="dropdown-menu dropdown-menu-end p-3">
		//								<li><a class="dropdown-item edit-employee" data-userid="${emp.Id}" href="javascript:void(0);" data-bs-toggle="modal" data-bs-target="#edit_employee">
		//									<i class="ti ti-edit me-1"></i>Edit</a></li>

		//							</ul>
		//						</div>
		//					</div>
		//					<div class="text-center mb-3">
		//						<h6 class="mb-1"><a href="/EmployeeDetails/EmployeeDetails?empId=${emp.Id}">${emp.Name}</a></h6>
		//						<span class="badge bg-pink-transparent fs-10 fw-medium">${emp.Designation}</span>
		//					</div>

		//					<div class="row text-center">
		//						<div class="col-4">
		//							<span class="fs-12">Projects</span>
		//							<h6 class="fw-medium">${emp.TotalProjects || 0}</h6>
		//						</div>
		//						<div class="col-4">
		//							<span class="fs-12">Done</span>
		//							<h6 class="fw-medium">${emp.CompletedProjects || 0}</h6>
		//						</div>
		//						<div class="col-4">
		//							<span class="fs-12">Progress</span>
		//							<h6 class="fw-medium">${emp.InProgressProjects || 0}</h6>
		//						</div>
		//					</div>

		//					<p class="mb-2 text-center">
		//						Productivity : <span class="${textClass}">${emp.Productivity || 0}%</span>
		//					</p>
		//					<div class="progress progress-xs mb-2">
		//						<div class="progress-bar ${progressClass}" role="progressbar" 
		//							 style="width: ${emp.Productivity || 0}%"></div>
		//					</div>                                
		//				</div>
		//			</div>
		//		</div>
		//		`;
		//		$grid.append(card);
		//	});

		//},

		error: function () {
			toastr.error("Failed to load employee data.");
		}
	});
}

// Filters (always call with 3 params)
let selectedStatus = -1;
let selectedFilter = null;
let selectedDesignation = null;

$(document).on("click", ".filter-status", function () {
	selectedStatus = $(this).data("status");
	GetAllEmployees(selectedStatus, selectedFilter, selectedDesignation);
});

$(document).on("click", ".filter-sort", function () {
	selectedFilter = $(this).data("filter");
	GetAllEmployees(selectedStatus, selectedFilter, selectedDesignation);
});

$(document).on("click", ".filter-designation", function () {
	selectedDesignation = $(this).data("designation");
	GetAllEmployees(selectedStatus, selectedFilter, selectedDesignation);
});

var ExportUtils = {
	exportTableToPDF: function (tableId, heading = "Employee List") {
		const { jsPDF } = window.jspdf;
		var doc = new jsPDF();
		var table = document.getElementById(tableId);

		// Get today's date (only date part)
		var today = new Date();
		var dateStr = today.toLocaleDateString();

		// Collect headers
		var headers = [];
		table.querySelectorAll("thead tr th").forEach(th => headers.push(th.innerText));

		// Collect rows
		var data = [];
		table.querySelectorAll("tbody tr").forEach(tr => {
			var row = [];
			tr.querySelectorAll("td").forEach(td => row.push(td.innerText));
			data.push(row);
		});


		doc.setFontSize(14);
		doc.text(heading, 14, 15);
		doc.setFontSize(10);
		doc.text("Date: " + dateStr, 14, 25);

		// Add table
		doc.autoTable({
			head: [headers],
			body: data,
			startY: 35
		});

		// Save with date in filename (yyyy-mm-dd)
		var fileName = heading.replace(/\s+/g, "_") + "_" + today.toISOString().split('T')[0] + ".pdf";
		doc.save(fileName);
	},

	exportTableToExcel: function (tableId, heading = "Employee List") {
		var table = document.getElementById(tableId).cloneNode(true);

		// Remove last column (if needed)
		for (var i = 0; i < table.rows.length; i++) {
			if (table.rows[i].cells.length > 0) {
				table.rows[i].deleteCell(-1);
			}
		}

		var html = table.outerHTML.replace(/ /g, '%20');

		var today = new Date();
		var fileName = heading.replace(/\s+/g, "_") + "_" + today.toISOString().split('T')[0] + ".xls";

		var a = document.createElement('a');
		a.href = 'data:application/vnd.ms-excel,' + html;
		a.download = fileName;
		a.click();
	}
};
