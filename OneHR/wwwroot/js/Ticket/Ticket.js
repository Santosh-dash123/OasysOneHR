$(function () {
    attachTicketValidationHandlers();
    loadTicketStatuses();
    // Load employees when modal opens
    $('#add_ticket').on('shown.bs.modal', function () {
        loadEmployees();
        loadTicketCategories();
    });
    //  Add Ticket
    $("#addTicketForm").submit(function (e) {
        e.preventDefault();
        if (!validateTicketForm("addTicketForm")) return;
        saveTicket();
    });

    //  Reset forms when modal closes
    $('#add_ticket, #edit_ticket').on('hidden.bs.modal', function () {
        let $form = $(this).find('form');
        $form[0].reset();
        clearTicketFormErrors($form);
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


// Load employees into dropdown
function loadEmployees() {
    $.getJSON('/Master/GetITEmployee', function (data) {
        let ddl = $("#ticketAssignTo"); //  fix: match your input id (ticketAssignTo)
        ddl.empty();
        ddl.append('<option value="">-- Select IT Employee --</option>');

        $.each(data, function (i, emp) {
            ddl.append(`<option value="${emp.emailId}">${emp.fullName}</option>`);
        });
    });
}

// Load ticket statuses into dropdown
function loadTicketStatuses() {
    $.ajax({
        url: '/Master/GetTicketStatus',
        type: 'GET',
        success: function (data) {
            bindDropdown("ticketStatus", data, "name", "name");
        },
        error: function () {
            console.error("Error loading ticket statuses");
        }
    });
}

// Load ticket categories into dropdown
function loadTicketCategories() {
    $.ajax({
        url: '/Master/GetTicketCategory',
        type: 'GET',
        success: function (data) {
            bindDropdown("ticketEventCategory", data, "id", "categoryName");
        },
        error: function () {
            console.error("Error loading ticket categories");
        }
    });
}

function saveTicket() {
    let formData = new FormData($("#addTicketForm")[0]);
    formData.append("Action", "INSERT");

    // Hide modal
    $("#add_ticket").modal("hide");

    // Add simple loader
    $("body").append(`
        <div id="pageLoader" style="
            position:fixed;top:0;left:0;width:100%;height:100%;
            background:rgba(0,0,0,0.4);display:flex;justify-content:center;align-items:center;z-index:9999;">
            <div style="
                width:40px;height:40px;border:4px solid #f3f3f3;
                border-top:4px solid #0d6efd;border-radius:50%;
                animation:spin 1s linear infinite;">
            </div>
        </div>
        <style>
            @keyframes spin {0%{transform:rotate(0deg);}100%{transform:rotate(360deg);}}
        </style>
    `);

    $.ajax({
        url: '/Ticket/SaveTicket',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (res) {
            $("#pageLoader").remove();
            Swal.fire(res.success ? "Success" : "Error", res.message, res.success ? "success" : "error")
                .then(() => { if (res.success) location.reload(); });
        },
        error: function () {
            $("#pageLoader").remove();
            Swal.fire("Error", "Something went wrong", "error");
        }
    });
}
 
//view ticket
function viewTicket(ticketId) {
    $.get("/Ticket/GetTicketById", { id: ticketId }, function (res) {
        if (res) {
            $("#viewTicketTitle").val(res.title);
            $("#viewTicketEventCategory").val(res.categoryName);
            $("#viewTicketSubject").val(res.subject);
            $("#viewTicketAssignTo").val(res.assignTo);
            $("#viewTicketDesc").val(res.ticketDescription);
            $("#viewTicketPriority").val(res.priority);
            $("#viewTicketStatus").val(res.status);

            $("#view_ticket").modal("show");
        }
    });
}

//  Validation
function validateTicketForm(formId) {
    let isValid = true;
    let selectors = formId === "addTicketForm"
        ? ["#ticketTitle", "#ticketEventCategory", "#ticketSubject", "#ticketAssignTo", "#ticketPriority", "#ticketStatus", "#ticketDesc"]
        : ["#editTicketTitle", "#editTicketEventCategory", "#editTicketSubject", "#editTicketAssignTo", "#editTicketPriority", "#editTicketStatus", "#editTicketDesc"];

    selectors.forEach(function (id) {
        let $el = $(id);
        if (!$el.val() || !$el.val().trim()) {
            showTicketError($el, "This field is required");
            isValid = false;
        } else {
            clearTicketError($el);
        }
    });

    return isValid;
}

function attachTicketValidationHandlers() {
    $("#ticketTitle, #ticketEventCategory, #ticketSubject, #ticketAssignTo, #ticketPriority, #ticketStatus, #ticketDesc, " +
        "#editTicketTitle, #editTicketEventCategory, #editTicketSubject, #editTicketAssignTo, #editTicketPriority, #editTicketStatus, #editTicketDesc")
        .on("input change blur", function () {
            if ($(this).val() && $(this).val().trim() !== "") {
                clearTicketError($(this));
            }
        });
}

function showTicketError($el, message) {
    clearTicketError($el);
    $el.addClass("is-invalid");
    let $error = $("<span class='text-danger error-msg'>" + message + "</span>");
    $el.after($error);
}

function clearTicketError($el) {
    $el.removeClass("is-invalid");
    $el.next(".error-msg").remove();
}

function clearTicketFormErrors($form) {
    $form.find(".is-invalid").removeClass("is-invalid");
    $form.find(".error-msg").remove();
}


//for downlord pdf and excel
var TicketExportUtils = {
    exportTableToPDF: function (containerId) {
        const { jsPDF } = window.jspdf;
        let doc = new jsPDF();
        let today = new Date().toLocaleDateString();

        let activeContainer = document.querySelector("#listViewContainer:not(.d-none)")
            || document.querySelector("#gridViewContainer:not(.d-none)");

        let cards = activeContainer.querySelectorAll(".ticket-card");
        let rows = [];

        cards.forEach(card => {
            let id = card.querySelector(".badge-info")?.innerText.trim() ||
                card.querySelector(".card-body span.badge.text-dark")?.innerText.trim() || "";

            let title = card.querySelector(".card-body a.fw-semibold")?.innerText.trim() || "";

            let category = card.querySelector(".card-header h5.text-info")?.innerText.trim() ||
                card.querySelector(".card-body h5.text-info")?.innerText.trim() || "";

            let priority = card.querySelector(".priority")?.innerText.trim() ||
                card.querySelector(".card-body .badge.fs-9")?.innerText.trim() || "";

            let status = card.querySelector(".ticket-status")?.innerText.trim() || "";

            let assigned = card.querySelector(".card-body p span.text-dark")?.innerText.trim() ||
                card.querySelector(".card-body p strong + text")?.textContent?.trim() || "";

            rows.push([id, title, category, priority, status, assigned]);
        });

        // Header
        doc.setFontSize(14);
        doc.text("Tickets Report", 14, 15);
        doc.setFontSize(10);
        doc.text("Generated on: " + today, 14, 22);

        // Table
        doc.autoTable({
            startY: 28,
            head: [["Ticket ID", "Title", "Category", "Priority", "Status", "Assigned To"]],
            body: rows,
            theme: "grid",
            styles: { fontSize: 9, cellPadding: 2 },   // smaller text
            margin: { left: 10, right: 10 },
            pageBreak: "avoid" 
          });

        doc.save(`tickets_${today}.pdf`);
    },

    exportTableToExcel(containerId) {
        let today = new Date().toLocaleDateString().replace(/\//g, "-");
        let activeContainer = document.querySelector("#listViewContainer:not(.d-none), #gridViewContainer:not(.d-none)");
        let cards = activeContainer.querySelectorAll(".ticket-card");

        let data = [["Ticket ID", "Title", "Category", "Priority", "Status", "Assigned To"]];
        cards.forEach(card => {
            data.push([
                card.querySelector(".badge-info")?.innerText.trim() || "",
                card.querySelector(".card-body a.fw-semibold")?.innerText.trim() || "",
                card.querySelector(".card-header h5.text-info, .card-body h5.text-info")?.innerText.trim() || "",
                card.querySelector(".priority, .card-body .badge.fs-9")?.innerText.trim() || "",
                card.querySelector(".ticket-status")?.innerText.trim() || "",
                card.querySelector(".card-body p span.text-dark")?.innerText.trim() || ""
            ]);
        });

        let ws = XLSX.utils.aoa_to_sheet(data);

        // Auto column width
        let colWidths = data[0].map((_, i) => ({
            wch: Math.max(...data.map(row => (row[i] ? row[i].toString().length : 0))) + 2
        }));
        ws['!cols'] = colWidths;

        let wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Tickets");
        XLSX.writeFile(wb, `tickets_${today}.xlsx`);
    }
};


// filter for priority
$(document).on("click", ".filter-priority", function (e) {
    e.preventDefault();
    var priority = $(this).data("priority"); // "High", "Medium", "Low" or ""

    // List view
    $("#listViewContainer .ticket-card").each(function () {
        var cardPriority = $(this).find(".badge").first().text().trim();
        if (priority === "" || cardPriority === priority) {
            $(this).removeClass("d-none");
        } else {
            $(this).addClass("d-none");
        }
    });

    // Grid view 
    $("#gridViewContainer .ticket-card").each(function () {
        var cardPriority = $(this).find(".badge").first().text().trim();
        if (priority === "" || cardPriority === priority) {
            $(this).parent().removeClass("d-none");
        } else {
            $(this).parent().addClass("d-none");
        }
    });

});


//filter for status
$(document).on("click", ".filter-status", function (e) {
    e.preventDefault();
    var status = $(this).data("status");

    // List view
    $("#listViewContainer .ticket-card").each(function () {
        var cardStatus = $(this).find(".ticket-status").contents().last().text().trim(); 
        if (status === "" || cardStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });

    // Grid view
    $("#gridViewContainer .col-12, #gridViewContainer .col-sm-6, #gridViewContainer .col-md-4, #gridViewContainer .col-lg-3").each(function () {
        var cardStatus = $(this).find(".mt-auto .ticket-status").contents().last().text().trim(); 
        if (status === "" || cardStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
});


//show list and grid view
$(document).ready(function () {
    $("#listViewBtn").click(function () {
        $("#listViewContainer").removeClass("d-none");
        $("#gridViewContainer").addClass("d-none");
        $(this).addClass("bg-primary text-white active");
        $("#gridViewBtn").removeClass("bg-primary text-white active");
    });

    $("#gridViewBtn").click(function () {
        $("#gridViewContainer").removeClass("d-none");
        $("#listViewContainer").addClass("d-none");
        $(this).addClass("bg-primary text-white active");
        $("#listViewBtn").removeClass("bg-primary text-white active");
    });
});


$(document).on("click", "#toggleCategories", function () {
    $("#categoriesBody").slideToggle(200);
    $(this).find("i").toggleClass("ti-chevron-up ti-chevron-down");
});


// ------------------- SORT TICKETS -------------------
document.querySelectorAll(".ticket-filter-sort").forEach(btn => {
    btn.addEventListener("click", function () {
        let sortBy = this.getAttribute("data-filter");
        document.getElementById("ticketSortDrp").innerText = "Sort By: " + this.innerText;

        // Destroy old data
        let listContainer = document.getElementById("listViewContainer");
        let gridContainer = document.getElementById("gridViewContainer");
        listContainer.innerHTML = "";
        gridContainer.innerHTML = "";

        // Fetch sorted tickets
        fetch(`/Ticket/GetTickets?sortBy=${sortBy}`)
            .then(res => res.json())
            .then(tickets => {
                if (!Array.isArray(tickets) || tickets.length === 0) {
                    listContainer.innerHTML = "<p>No tickets found</p>";
                    return;
                }

                tickets.forEach(ticket => {

                    let createdDate = "";
                    if (ticket.createdOn) {
                        let d = new Date(ticket.createdOn);
                        createdDate = d.toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short", // "Sep"
                            year: "numeric"
                        });
                    }
                    // LIST VIEW CARD (same design as Razor)
                    let listCard = `
                        <div class="card ticket-card mb-3">
                            <div class="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
                                <h5 class="text-info fw-medium">${ticket.categoryName}</h5>
                                <div class="d-flex align-items-center">
                                    <span class="badge px-2 py-1 fw-semibold"
                                          style="${ticket.priority === "High" ? "background-color:#dc3545;color:#fff;" :
                            ticket.priority === "Medium" ? "background-color:#ffc107;color:#000;" :
                                ticket.priority === "Low" ? "background-color:#198754;color:#fff;" :
                                    "background-color:#6c757d;color:#fff;"}">
                                        <i class="ti ti-circle-filled fs-6 me-1"></i>${ticket.priority}
                                    </span>
                                </div>
                            </div>
                            <div class="card-body">
                                <span class="badge badge-info rounded-pill mb-2">${ticket.tickets_id ?? ""}</span>
                                <div class="d-flex align-items-center mb-2">
                                   <a href="/Ticket/TicketDetails?id=${ticket.id}" class="fw-semibold me-2">
										${ticket.title}
									</a>
                                    <span class="badge d-flex align-items-center ms-1 ticket-status"
                                          style="${ticket.status === "Closed" ? "border:1px solid #dc3545;color:#dc3545;" :
                                                   ticket.status === "Reopened" ? "border:1px solid #fd7e14;color:#fd7e14;" :
                                                   ticket.status === "Inprogress" ? "border:1px solid #17a2b8;color:#17a2b8;" :
                                                   (ticket.status === "Open") ? "border:1px solid #007bff;color:#007bff;" :
                                                   ticket.status === "NotRequired" ? "border:1px solid #6f42c1;color:#6f42c1;" :
                                                     "border:1px solid #6c757d;color:#6c757d;"}">
                                           <i class="ti ti-circle-filled fs-5 me-1"></i>${ticket.status}
                                    </span> 
                                </div>
                                <div class="d-flex align-items-center flex-wrap row-gap-2">
                                    <p class="d-flex align-items-center mb-0 me-2">
                                        <i class="ti ti-user me-1"></i>Assigned to 
                                        <span class="text-dark ms-1">${ticket.assignToName}</span>
                                    </p>
                                    <p class="d-flex align-items-center mb-0 me-2">
                                        <i class="ti ti-calendar-bolt me-1"></i>${ticket.createdOn}
                                    </p>
                                </div>
                            </div>
                        </div>
                    `;
                    listContainer.insertAdjacentHTML("beforeend", listCard);

                    // GRID VIEW CARD (same design as Razor)
                    let gridCard = `
                        <div class="col-12 col-sm-6 col-md-4 col-lg-3">
                            <div class="card h-100 shadow-sm border-0 text-center">
                                <div class="card-body pt-5 d-flex flex-column">
                                    <h5 class="text-info fw-medium">${ticket.categoryName}</h5>
                                    <a href="/Ticket/TicketDetails?id=@ticket.ID" class="fw-semibold me-2">
										${ticket.title}
									</a>
                                    <span class="badge bg-light text-dark fs-10 fw-medium mb-3">${ticket.priority}</span>
                                    <p class="mb-1"><strong>Status:</strong> ${ticket.status}</p>
                                    <p class="mb-1"><strong>Assigned:</strong> ${ticket.assignToName}</p>
                                    <p class="mb-0"><strong>Date:</strong> ${ticket.createdOn}</p>
                                    <div class="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
                                       <span class="badge d-flex align-items-center ms-1 ticket-status"
                                          style="${ticket.status === "Closed" ? "border:1px solid #dc3545;color:#dc3545;" :
                                                   ticket.status === "Reopened" ? "border:1px solid #fd7e14;color:#fd7e14;" :
                                                   ticket.status === "Inprogress" ? "border:1px solid #17a2b8;color:#17a2b8;" :
                                                   (ticket.status === "Open") ? "border:1px solid #007bff;color:#007bff;" :
                                                   ticket.status === "NotRequired" ? "border:1px solid #6f42c1;color:#6f42c1;" :
                                                   "border:1px solid #6c757d;color:#6c757d;"}">
                                           <i class="ti ti-circle-filled fs-5 me-1"></i>${ticket.status}
                                    </span>
                                        <button class="btn btn-sm btn-outline-primary" onclick="viewTicket(${ticket.id})">View</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                    gridContainer.insertAdjacentHTML("beforeend", gridCard);
                });
            })
            .catch(err => {
                console.error("Error fetching tickets", err);
                listContainer.innerHTML = "<p class='text-danger'>Error loading tickets!</p>";
            });
    });
});


function filterTickets(category, agent) {
    $(".ticket-card").each(function () {
        let $card = $(this);
        let $col = $card.closest(".col-12, .col-sm-6, .col-md-4, .col-lg-3");  

        let cardCategory = $card.data("category");
        let cardAgent = $card.data("agent");

        let matchCategory = !category || cardCategory === category;
        let matchAgent = !agent || cardAgent === agent;

        if (matchCategory && matchAgent) {
            if ($col.length) {
                $col.show();
            } else {
                $card.show();
            }
        } else {
            if ($col.length) {
                $col.hide();
            } else {
                $card.hide();
            }
        }
    });
}

// Click on category
$(".filter-category").on("click", function () {
    let category = $(this).data("category");
    filterTickets(category, null);
});

// Click on agent
$(".filter-agent").on("click", function () {
    let agent = $(this).data("agent");
    filterTickets(null, agent);
});


// Auto-fill subject when typing Title

$(document).on("input", "#ticketTitle", function () {
    $("#ticketSubject").val($(this).val());
});

// Ticket status card filter
$(document).on("click", ".ticket-status-card", function () {
    let status = $(this).data("status");  

    // List view
    $("#listViewContainer .ticket-card").each(function () {
        let cardStatus = $(this).find(".ticket-status").text().trim();
        if (status === "" || cardStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });

    // Grid view
    $("#gridViewContainer .col-12, #gridViewContainer .col-sm-6, #gridViewContainer .col-md-4, #gridViewContainer .col-lg-3").each(function () {
        let cardStatus = $(this).find(".mt-auto .badge").text().trim(); // bottom badge is status
        if (status === "" || cardStatus === status) {
            $(this).show();
        } else {
            $(this).hide();
        }
    });
}); 
function sortTickets() {
    const priorityOrder = { "High": 1, "Medium": 2, "Low": 3 };

    $("#listViewContainer .ticket-card").sort(function (a, b) {
        let aPriority = $(a).find(".badge").first().text().trim();
        let bPriority = $(b).find(".badge").first().text().trim();
        return (priorityOrder[aPriority] || 4) - (priorityOrder[bPriority] || 4);
    }).appendTo("#listViewContainer"); // re-append in sorted order
}

sortTickets();







