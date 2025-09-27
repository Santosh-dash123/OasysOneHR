$(document).ready(function () {
    loadProjectTaskReport();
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

    // Helpers for Badges
    function getPriorityBadge(priority) {
        if (!priority) return "";
        let color = "secondary";
        if (priority.toLowerCase() === "low") color = "success";
        if (priority.toLowerCase() === "medium") color = "warning";
        if (priority.toLowerCase() === "high") color = "danger";
        return `<span class="badge bg-${color}">${priority}</span>`;
    }
    function getStatusBadge(status) {
        if (!status) return "";
        let style = "background-color: #6c757d;"; //white
        if (status.toLowerCase() === "inprogress") style = "background-color: #AB47BC;"; // purple
        if (status.toLowerCase() === "completed") style = "background-color: #03C95A;"; //  green
        if (status.toLowerCase() === "pending") style = "background-color: #0DCAF0;"; // sky blue
        if (status.toLowerCase() === "onhold") style = "background-color: #FFC107;"; // yellow
        return `<span class="badge text-white" style="${style}">${status}</span>`;
    }
    // Load tasks into DataTable
    function loadTasks(fromDate = null, toDate = null, priority = null, status = null, sortBy = "Recently Added") {
        $.ajax({
            url: '/Task/GetTaskReportList',
            type: 'GET',
            dataType: 'json',   // 🔑 ensure jQuery parses response as JSON
            data: {
                fromDate: fromDate,
                toDate: toDate,
                priority: priority,
                status: status,
                sortBy: sortBy
            },
            success: function (tasks) {
                let table = $(".datatable").DataTable();
                table.clear();
                console.log(tasks);

                if (!tasks || tasks.length === 0) {
                    table.row.add([
                        `<div class="text-center">No records found</div>`,
                        "", "", "", "", "", ""
                    ]).draw();
                    return;
                }
                $.each(tasks, function (i, task) {
                    table.row.add([
                        `<span class="d-block text-center">${i + 1}</span>`,
                        task.taskName || "",
                        task.projectName || "",
                        task.createdDateFormat || "",
                        task.dueDateFormat || "",
                        getPriorityBadge(task.priority),
                        getStatusBadge(task.status)
                    ]);
                });
                table.draw();
            },
            error: function (xhr) {
                console.error("Error loading tasks.", xhr.responseText);
            }
        });
    }
    // Get Current Filters
    function getCurrentFilters() {
        let priority = $(".priority-dropdown .dropdown-toggle").data("id") || null;
        let status = $(".status-dropdown .dropdown-toggle").data("id") || null;
        let sortBy = $(".sort-dropdown .dropdown-toggle").data("value") || "Ascending";
        let fromDate = $(".date-range").data("from") || null;
        let toDate = $(".date-range").data("to") || null;
        return { fromDate, toDate, priority, status, sortBy };
    }
    // Filters (Priority, Status, Sort)
    $(".priority-dropdown .dropdown-item").on("click", function () {
        let selectedValue = $(this).text().trim();
        let selectedId = $(this).data("id");

        $(".priority-dropdown .dropdown-toggle")
            .text(selectedValue || "Select Priority")
            .data("id", selectedId);

        let { fromDate, toDate, priority, status, sortBy } = getCurrentFilters();
        loadTasks(fromDate, toDate, priority, status, sortBy);
    });
    //  Status Filter
    $(".status-dropdown .dropdown-item").on("click", function () {
        let selectedValue = $(this).text().trim();
        let selectedId = $(this).data("id");
        $(".status-dropdown .dropdown-toggle")
            .text(selectedValue || "Select Status")
            .data("id", selectedId);
        // Always get all filters
        let { fromDate, toDate, priority, status, sortBy } = getCurrentFilters();
        loadTasks(fromDate, toDate, priority, status, sortBy);
    });
    // Sort Filter
    $(".sort-dropdown .dropdown-item").on("click", function () {
        let selectedValue = $(this).text().trim();
        let selectedSort = $(this).data("value");
        $(".sort-dropdown .dropdown-toggle")
            .text("Sort By : " + selectedValue)
            .data("value", selectedSort);  // store sort value
        // Always get all filters
        let { fromDate, toDate, priority, status, sortBy } = getCurrentFilters();
        loadTasks(fromDate, toDate, priority, status, sortBy);
    });
    // When user clicks Apply
    $(".date-range").on("apply.daterangepicker", function (ev, picker) {
        let fromDate = picker.startDate.format("YYYY-MM-DD"); // 👈 send in SQL format
        let toDate = picker.endDate.format("YYYY-MM-DD");
        $(this)
            .val(picker.startDate.format("DD/MM/YYYY") + " - " + picker.endDate.format("DD/MM/YYYY"))
            .data("from", fromDate)
            .data("to", toDate);
        // Always get all filters together
        let { priority, status, sortBy } = getCurrentFilters();
        loadTasks(fromDate, toDate, priority, status, sortBy);
    });
    // When user clicks Clear
    $(".date-range").on("cancel.daterangepicker", function (ev, picker) {
        $(this).val("").data("from", null).data("to", null);
        let { priority, status, sortBy } = getCurrentFilters();
        loadTasks(null, null, priority, status, sortBy);
    });
    // Default Load
    $(".sort-dropdown .dropdown-toggle").text("Sort By : Ascending");
    loadTasks(null, null, null, null, "Ascending");
});

function loadProjectTaskReport() {
    $.ajax({
        url: '/Task/GetProjectTaskReport',
        type: 'GET',
        dataType: 'json',
        success: function (projects) {
            let container = $("#projectTaskReportContainer");
            container.empty();

            if (!projects || projects.length === 0) {
                container.append(`<div class="col-12"><p>No projects found.</p></div>`);
                return;
            }

            let validProjects = projects.filter(p => (p.totalTasks || 0) > 0);
            if (validProjects.length === 0) {
                container.append(`<div class="col-12"><p>No projects with tasks found.</p></div>`);
                return;
            }

            // Sort by total tasks (descending)
            validProjects.sort((a, b) => (b.totalTasks || 0) - (a.totalTasks || 0));

            let selected = validProjects.slice(0, 4);

            $.each(selected, function (i, project) {
                let completed = project.completedTasks || 0;
                let total = project.totalTasks || 0;
                let percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
                let card = `
            <div class="col-lg-6 col-md-6 d-flex mb-3">
                <div class="card shadow-sm border-0 flex-fill rounded-3">
                    <div class="card-body">
                        <div class="d-flex align-items-center mb-2">
                            <!-- Logo -->
                            <div class="me-3">
                                <div class="d-flex align-items-center justify-content-center bg-light rounded-circle overflow-hidden" style="width:55px; height:55px;">
                                    <img src="${project.projectImage ? project.projectImage : '/uploads/Hospital.jpg'}"
                                         alt="Project Logo"
                                         style="width:100%; height:100%; object-fit:cover;">
                                </div>
                            </div>                       
                            <!-- Project Title + Total Tasks + Percentage -->
                            <div class="flex-grow-1">
                                <h6 class="fw-bold mb-1 text-truncate">${project.projectName}</h6>
                                <div class="d-flex justify-content-between align-items-center">
                                    <small class="text-muted">Total Tasks: ${total}</small>                      
                               </div>
                            </div>
                        </div>
                        <!-- Progress Info -->
                        <p class="mb-1">
                            <span class="text-success fw-semibold">${completed}</span> / 
                            <span class="fw-semibold">${total}</span> completed
                        </p>        
                        <!-- Progress Bar (always green) -->
                        <div class="progress" style="height:6px;">
                            <div class="progress-bar bg-success" role="progressbar" 
                                 style="width: ${percentage}%;" 
                                 aria-valuenow="${percentage}" aria-valuemin="0" aria-valuemax="100"></div>
                        </div>
                    </div>
                </div>
            </div>`;
            
              container.append(card);
             });
            // ---------- RIGHT SIDE: Dropdown + Chart ----------
            let dropdown = $("#taskDropdownMenu");
            dropdown.empty();
            $.each(validProjects, function (i, project) {
                dropdown.append(`
               <li>
                   <a href="javascript:void(0);" 
                      class="dropdown-item rounded-1 project-option" 
                      data-id="${project.projectId}" 
                      data-name="${project.projectName}">
                      ${project.projectName}
                   </a>
               </li>
             `);
            });
            // Set first project as selected
            if (validProjects.length > 0) {
                let firstProject = validProjects[0];
                $("#selectedProjectName").text(firstProject.projectName);
                bindTaskReport(firstProject.projectId, firstProject.projectName);
            }
            // Handle selection click
            $(document).on("click", ".project-option", function () {
                let projectId = $(this).data("id");
                let projectName = $(this).data("name");

                // Update dropdown label
                $("#selectedProjectName").text(projectName);

                // Call your binding function
                bindTaskReport(projectId, projectName);
            });
        },
        error: function (xhr) {
            console.error("Error loading project task report.", xhr.responseText);
        }
    });
}
function bindTaskReport(projectId, projectName) {
    $.ajax({
        url: '/Task/GetProjectTaskReport',
        type: 'GET',
        dataType: 'json',
        success: function (projects) {
            let project = projects.find(p => p.projectId == projectId);
            if (!project) return;
            // Update dropdown button text
            $("#selectedProjectName").text(projectName);
            // Extract counts
            let total = project.totalTasks || 0;
            let completed = project.completedTasks || 0;
            let pending = project.pendingTasks || 0;
            let inprogress = project.inprogressTasks || 0;
            let onhold = project.onholdTasks || 0;
            // Calculate percentages
            let completedPct = total > 0 ? Math.round((completed / total) * 100) : 0;
            let pendingPct = total > 0 ? Math.round((pending / total) * 100) : 0;
            let inprogressPct = total > 0 ? Math.round((inprogress / total) * 100) : 0;
            let onholdPct = total > 0 ? Math.round((onhold / total) * 100) : 0;
            //  Update right side HTML values
            $("#completedPercent").text(completedPct + "%");
            $("#pendingPercent").text(pendingPct + "%");
            $("#inprogressPercent").text(inprogressPct + "%");
            $("#onholdPercent").text(onholdPct + "%");
            //  Find max status
            let maxStatus = [
                { name: "Completed", value: completedPct, color: "#03C95A" },
                { name: "Pending", value: pendingPct, color: "#0DCAF0" },
                { name: "Inprogress", value: inprogressPct, color: "#AB47BC" },
                { name: "On Hold", value: onholdPct, color: "#FFC107" }
            ].sort((a, b) => b.value - a.value)[0];
            //  Update center text
            $("#mainStatusName").text(maxStatus.name);
            $("#mainStatusPercent")
                .text(maxStatus.value + "%")
                .attr("style", "color:" + maxStatus.color + " !important");
            //  Clear chart container before rendering new chart
            $("#task-reports").empty();
            //  Render ApexCharts donut
            let options = {
                chart: {
                    type: 'donut',
                    height: 180   //  smaller donut
                },
                series: [completedPct, pendingPct, inprogressPct, onholdPct],
                labels: ["Completed", "Pending", "Inprogress", "On Hold"],
                colors: ["#03C95A", "#0DCAF0", "#AB47BC", "#FFC107"],
                plotOptions: {
                    pie: {
                        donut: {
                            size: '80%',
                            //labels: {
                            //    show: false,
                            //    name: {
                            //        show: true,
                            //        formatter: () => maxStatus.name
                            //    },
                            //    value: {
                            //        show: false,
                            //        formatter: () => maxStatus.value + "%"
                            //    },
                            //    total: {
                            //        show: false //  disable total
                            //    }
                            //}
                        }
                    }
                },
                dataLabels: {
                    enabled: false //  hide labels on slices
                },
                tooltip: {
                    enabled: true,
                    y: {
                        formatter: function (val) {
                            return val + "%"; //  show % only on hover
                        }
                    }
                },
                legend: {
                    show: false,
                }
            };
            // Destroy previous chart if exists
            if (window.taskDonut) {
                window.taskDonut.destroy();
            }
            window.taskDonut = new ApexCharts(document.querySelector("#task-reports"), options);
            window.taskDonut.render();
        },
        error: function (xhr) {
            console.error("Error binding task report.", xhr.responseText);
        }
    });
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

        doc.autoTable({
            head: [headers],
            body: data,
            startY: 25 // push table down to avoid overlapping date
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
