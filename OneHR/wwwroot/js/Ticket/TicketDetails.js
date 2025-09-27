// ------------------- INIT -------------------
$(function () { 
    let ticketId = $("#repliesContainer").data("ticket-id");
    if (ticketId) loadReplies(ticketId);

    // Clear reply textarea and error when modal is closed
    $('#replyModal').on('hidden.bs.modal', function () {
        $("#replyMessage").val('');
        $("#replyError").remove();
    });

}); 

// ------------------- VALIDATE REPLY -------------------
function validateReply() {
    let $reply = $("#replyMessage");
    let $error = $("#replyError");

    // Remove previous error
    $error?.remove();

    if (!$reply.val().trim()) {
        $reply.after('<span id="replyError" class="text-danger mt-1 d-block">Please enter a reply!</span>');
        $reply.focus();
        return false;
    }
    return true;
}

// ------------------- SUBMIT REPLY ------------------- 
function submitReply(ticketId) {
    if (!validateReply()) return;

    let replyMessage = $("#replyMessage").val().trim();

    $.post('/Ticket/SaveTicketReply', {
        data: {
            TicketId: ticketId,
            Message: replyMessage,
            RepliedBy: window.assignedToName
        },
        action: 'INSERT'
    }, function (res) {
        if (res.success) {
            // Clear input and hide modal
            $("#replyMessage").val('');
            $("#replyError").remove();
            $("#replyModal").modal('hide');

            // Show success Swal
            Swal.fire({
                icon: 'success',
                title: 'Reply Posted!',
                text: 'Your reply has been successfully submitted.', 
                showConfirmButton: true
            }).then(() => {
                // Optionally reload or append the new reply dynamically
                location.reload();
            });
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Oops!',
                text: res.message
            });
        }
    });
}


// ------------------- LOAD REPLIES -------------------
function loadReplies(ticketId) {
    $.get('/Ticket/GetReplies', { ticketId: ticketId }, function (replies) {
        let html = replies.length
            ? replies.map(r => `
                <div class="card shadow-sm border mb-3">
                    <div class="card-body p-3">
                        <div class="d-flex align-items-center mb-2">
                            <span class="avatar avatar-sm rounded-circle me-2" style="overflow:hidden;">
                                <img src="${r.AssignedToImage || '/assets/img/profiles/avatar-default.jpg'}" 
                                     class="w-100 h-100" alt="avatar">
                            </span>
                            <div>
                                <h6 class="fw-semibold mb-0">${r.AssignedToName}</h6>
                                <small class="text-muted">
                                    <i class="ti ti-calendar me-1"></i>
                                    ${r.RepliedOn ? new Date(r.RepliedOn).toLocaleString() : ''}
                                </small>
                            </div>
                        </div>
                        <p class="mb-2 text-dark">${r.Message}</p>
                        <div class="d-flex">
                            <a href="javascript:void(0);" class="text-primary me-3 d-flex align-items-center">
                                <i class="ti ti-arrow-forward-up me-1"></i>Reply
                            </a>
                            <a href="javascript:void(0);" class="text-muted d-flex align-items-center">
                                <i class="ti ti-message-circle me-1"></i>Comment
                            </a>
                        </div>
                    </div>
                </div>
            `).join('')
            : '<p class="text-muted">No replies yet.</p>';

        $("#repliesContainer").html(html);
    });
}

function exportPDF() {
    const { jsPDF } = window.jspdf;
    let doc = new jsPDF();
    let today = new Date().toLocaleDateString();

    doc.text("Tickets Report", 14, 15);
    doc.text("Generated on: " + today, 14, 22);

    // Collect all ticket cards (works for list or grid)
    const tickets = document.querySelectorAll(".card"); // adjust selector if your ticket cards have a specific class

    let bodyData = [];

    tickets.forEach(card => {
        let id = card.querySelector(".badge-info")?.innerText || "";
        let title = card.querySelector(".card-body h5.fw-semibold")?.innerText || "";
        let category = card.querySelector(".card-header h5.text-info")?.innerText || card.querySelector(".card-header h3")?.innerText || "";
        let priority = card.querySelector(".badge.bg-danger")?.innerText || "";
        let status = card.querySelector(".card-body .badge.bg-outline-pink")?.innerText || "";
        let assigned = card.querySelector(".card-body p span.text-dark")?.innerText || "";

        if (id || title) { // only include if ticket has data
            bodyData.push([id, title, category, priority, status, assigned]);
        }
    });

    if (bodyData.length === 0) {
        alert("No tickets found to export.");
        return;
    }

    doc.autoTable({
        startY: 28,
        head: [["ID", "Title", "Category", "Priority", "Status", "Assigned"]],
        body: bodyData,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [22, 160, 133] },
        theme: 'grid'
    });

    doc.save(`tickets_${today}.pdf`);
}


function exportExcel() {
    let today = new Date().toLocaleDateString();
    let id = document.querySelector(".badge-info")?.innerText || "";
    let title = document.querySelector(".card-body h5.fw-semibold")?.innerText || "";
    let category = document.querySelector(".card-header h5.text-info")?.innerText || "";
    let priority = document.querySelector(".badge.bg-danger")?.innerText || "";
    let status = document.querySelector(".card-body .badge.bg-outline-pink")?.innerText || "";
    let assigned = document.querySelector(".card-body p span.text-dark")?.innerText || "";

    let csv = "data:application/vnd.ms-excel,ID\tTitle\tCategory\tPriority\tStatus\tAssigned\n" +
        `${id}\t${title}\t${category}\t${priority}\t${status}\t${assigned}`;

    let a = document.createElement("a");
    a.href = encodeURI(csv);
    a.download = `tickets_${today}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}
