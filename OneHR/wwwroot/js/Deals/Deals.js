$(function () {
    loadDealPipeline();
    loadDealStatus();
    loadProjects();
    loadSources();
    loadPriorities();
    loadCurrencies();

    attachValidationHandlers(); //This Method Call For Remove Error Message On Typing In the time INSERT
    attachValidationHandlersOnEdit(); //This Method Call For Remove Error Message On Typing In the time EDIT

    loadDeals();

});
let editingDealId = null; //This Is Used For Edit Time
// Common Method for all dropdowns
function bindDropdown(elementClassName, data, valueField, textField) {
    var $dropdown = $("." + elementClassName);
    $dropdown.empty();
    $dropdown.append('<option value="">--Select--</option>');

    $.each(data, function (i, item) {
        $dropdown.append('<option value="' + item[valueField] + '">' + item[textField] + '</option>');
    });
}

function loadDealPipeline() {
    $.ajax({
        url: '/Master/GetDealPipelines',
        type: 'GET',
        success: function (data) {
            bindDropdown("dealPipeline", data, "id", "name");
        }
    });
}

function loadDealStatus() {
    $.ajax({
        url: '/Master/GetDealStatus',
        type: 'GET',
        success: function (data) {
            bindDropdown("dealStatus", data, "id", "name");
        }
    });
}

function loadProjects() {
    $.ajax({
        url: '/Master/GetProjects',
        type: 'GET',
        success: function (data) {
            bindDropdown("projects", data, "id", "name");
        }
    });
}

function loadSources() {
    $.ajax({
        url: '/Master/GetSources',
        type: 'GET',
        success: function (data) {
            bindDropdown("sources", data, "id", "name");
        }
    });
}

function loadPriorities() {
    $.ajax({
        url: '/Master/GetPriorities',
        type: 'GET',
        success: function (data) {
            bindDropdown("priority", data, "id", "name");
        }
    });
}

function loadCurrencies() {
    $.ajax({
        url: '/Master/GetCurrencies',
        type: 'GET',
        success: function (data) {
            bindDropdown("currency", data, "id", "currencyName");
        }
    });
}

function attachValidationHandlers() {
    $("#stageName,#pipelineName,#dealName,#dealValue,#period,#periodValue,#contacts,#assignee,#tags,#description")
        .on("input", function () {
            if ($(this).val().trim()) {
                clearError($(this));
            }
        });

    $("#dealPipeline,#dealStatusId,#currencyId,#projectId,#sourceId,#priorityId")
        .on("change", function () {
            if ($(this).val()) {
                clearError($(this));
            }
        });

    $("#dueDate,#expectedClosingDate,#followUpDate")
        .on("click", function () {
            if ($(this).val()) {
                clearError($(this));
            }
        });

    $("#assignee,#assigneeEdit")
        .on("keypress", function () {
            if ($(this).val()) {
                clearError($(this));
            }
        });
}

function attachValidationHandlersOnEdit() {
    $("#dealNameEdit", "#dealValueEdit", "#periodEdit","#periodValueEdit", "#contactId", "#assigneeEdit","#tagsEdit", "#descriptionId")
        .on("input", function () {
            if ($(this).val().trim()) {
                clearError($(this));
            }
        });

    $("#projectIdEdit", "#dealPipelineEdit", "#dealStatusIdEdit", "#currencyIdEdit", "#projectIdEdit", "#sourceIdEdit", "#priorityIdEdit")
        .on("change", function () {
            if ($(this).val()) {
                clearError($(this));
            }
        });

    $("#expectedClosingDateEdit,#dueDateEdit,#followUpDateEdit")
        .on("click", function () {
            if ($(this).val()) {
                clearError($(this));
            }
        });
    $("#assignee")
        .on("keypresss", function () {
            if ($(this).val()) {
                clearError($(this));
            }
        });
}

//Error Message Show Call This Method 
function showError($el, message) {
    clearError($el);
    $el.addClass("is-invalid");
    $el.after(`<div class="invalid-feedback">${message}</div>`);
}

//Error Message Clear Call This Method
function clearError($el) {
    $el.removeClass("is-invalid");
    $el.siblings(".invalid-feedback").remove();
}

//Add Pipeline
function addPipeline() {
    let $pipelineName = $("#pipelineName");
    let pipelineName = $pipelineName.val().trim();
    let isValid = true;

    if (!pipelineName) {
        showError($pipelineName, "Pipeline name is required");
        isValid = false;
    } else {
        clearError($pipelineName);
    }

    let stages = [];
    $("#stagesContainer .stage-item").each(function () {
        stages.push({ Name: $(this).find(".stage-name").text() }); 
    });

    if (stages.length === 0) {
        showError($("#stagesContainer"), "At least one stage is required");
        isValid = false;
    } else {
        clearError($("#stagesContainer"));
    }

    if (!isValid) return;

    let pipelineData = {
        Name: pipelineName,
        Stages: stages
    };

    $.ajax({
        url: '/Deals/InsertPipelinesWithStages', 
        type: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(pipelineData), 
        success: function (response) {
            showAlert("Success", response.message, "success");
            $("#add_pipeline").modal("hide");
            loadDealPipeline();
            $("#add_deals").modal("show");
        },
        error: function (err) {
            console.log(err);
            showAlert("Failure", response.message, "error");
        }
    });
}


//Cancel Stage
function cancelStage() {
    $("#add_pipeline").modal("show");
}

//Add Stage

let stageCounter = 0;
function addStage() {
    let $stageName = $("#stageName");
    let stageName = $stageName.val().trim();
    let isValid = true;

    if (!stageName) {
        showError($stageName, "Stage name is required");
        isValid = false;
    } else {
        clearError($stageName);
    }

    if (!isValid) return;

    stageCounter++;

    let stageHtml = `
            <div class="p-3 border border-gray br-5 mb-2 stage-item" data-id="${stageCounter}">
                <div class="d-flex align-items-center justify-content-between">
                    <div class="d-flex align-items-center">
                        <span class="me-2"><i class="ti ti-grip-vertical"></i></span>
                        <h6 class="fs-14 fw-normal stage-name">${stageName}</h6>
                    </div>
                    <div class="d-flex align-items-center">
                        <a href="#" class="text-default edit-stage me-2" onclick="editStage(this)"><i class="ti ti-edit"></i></a>
                        <a href="#" class="text-default delete-stage" onclick="deleteStage(this)"><i class="ti ti-trash"></i></a>
                    </div>
                </div>
            </div>`;

    $("#stagesContainer").append(stageHtml);

    $("#stageName").val("");
    $("#add_stage").modal("hide");
    $("#add_pipeline").modal("show");
}
function editStage(el) {
    let stageItem = $(el).closest(".stage-item");
    let stageName = stageItem.find(".stage-name").text();
    $("#stageName").val(stageName);
    stageItem.remove();
    $("#add_stage").modal("show");
}

function deleteStage(el) {
    $(el).closest(".stage-item").remove();
}

//Method For Validate Deal Form Submit
function validateDealForm() {
    let isValid = true;
    //Add Error Message For Required Input Fields
    ["#dealName", "#dealValue", "#period", "#periodValue", "#contacts", "#dueDate",
        "#expectedClosingDate", "#assignee", "#tags", "#followUpDate", "#description"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val().trim()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });
    //Add Error Message For Required Selected Fields
    ["#dealPipeline", "#dealStatusId", "#currencyId", "#projectId", "#sourceId", "#priorityId"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });
    if (isValid) {
        SaveDeal();
    }
    
}
function validateDealFormOnEdit() {
    let isValid = true;
    //Add Error Message For Required Input Fields
    ["#dealNameEdit", "#dealValueEdit", "#periodEdit",
        "#periodValueEdit", "#contactId", "#dueDateEdit", "#expectedClosingDateEdit", "#assigneeEdit",
        "#tagsEdit", "#followUpDateEdit", "#descriptionId"].forEach(function (id) {
            let $el = $(id);
            if (!$el.val().trim()) {
                showError($el, "This field is required");
                isValid = false;
            } else {
                clearError($el);
            }
        });
    //Add Error Message For Required Selected Fields
    ["#projectIdEdit", "#dealPipelineEdit", "#dealStatusIdEdit", "#currencyIdEdit", "#sourceIdEdit", "#priorityIdEdit"].forEach(function (id) {
            let $el = $(id);
            if (!$el.val()) {
                showError($el, "This field is required");
                isValid = false;
            } else {
                clearError($el);
            }
        });
    if (isValid) {
        UpdateDeal();
    }
}

//Method For Add Deals
function SaveDeal() {
    var formData = new FormData();
    formData.append("DealName", $("#dealName").val());
    formData.append("PipelineId", $("#dealPipeline").val());
    formData.append("DealStatusId", $("#dealStatusId").val());
    formData.append("DealValue", $("#dealValue").val());
    formData.append("CurrencyId", $("#currencyId").val());
    formData.append("Period", $("#period").val());
    formData.append("PeriodValue", $("#periodValue").val());
    formData.append("Contact", $("#contacts").val());
    formData.append("ProjectId", $("#projectId").val());
    formData.append("DueDate", $("#dueDate").val());
    formData.append("ExpectedClosingDate", $("#expectedClosingDate").val());
    formData.append("Assignee", $("#assignee").val());
    formData.append("Tags", getTagifyInputIds("tags"));
    formData.append("FollowupDate", $("#followUpDate").val());
    formData.append("SourceId", $("#sourceId").val());
    formData.append("PriorityId", $("#priorityId").val());
    formData.append("Description", $("#description").val());
    formData.append("Action", "INSERT");

    $.ajax({
        url: '/Deals/SaveDeal',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            showAlert("Success", response.message, "success");
            $("#add_deals").modal("hide");
            window.location.reload();
        },
        error: function (err) {
            console.log(err);
            showAlert("Failure", response.message, "error");
        }
    });
}

//Update Deal
function UpdateDeal() {
    var formData = new FormData();
    formData.append("Id", editingDealId);
    formData.append("DealName", $("#dealNameEdit").val());
    formData.append("PipelineId", $("#dealPipelineEdit").val());
    formData.append("DealStatusId", $("#dealStatusIdEdit").val());
    formData.append("DealValue", $("#dealValueEdit").val());
    formData.append("CurrencyId", $("#currencyIdEdit").val());
    formData.append("Period", $("#periodEdit").val());
    formData.append("PeriodValue", $("#periodValueEdit").val());
    formData.append("Contact", $("#contactId").val());
    formData.append("ProjectId", $("#projectIdEdit").val());
    formData.append("DueDate", $("#dueDateEdit").val());
    formData.append("ExpectedClosingDate", $("#expectedClosingDateEdit").val());
    formData.append("Assignee", $("#assigneeEdit").val());
    formData.append("Tags", getTagifyInputIds("tagsEdit"));
    formData.append("FollowupDate", $("#followUpDateEdit").val());
    formData.append("SourceId", $("#sourceIdEdit").val());
    formData.append("PriorityId", $("#priorityIdEdit").val());
    formData.append("Description", $("#descriptionId").val());
    formData.append("Action", "UPDATE");

    $.ajax({
        url: '/Deals/SaveDeal',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            showAlert("Success", response.message, "success");
            $("#edit_deals").modal("hide");
            loadDeals();
        },
        error: function (err) {
            console.log(err);
            showAlert("Failure", response.message, "error");
        }
    });
}

//Load Deals Based Upon Sorting
$(document).on("click", ".filter-sort", function () {
    var selectedSort = $(this).data("sort") || null;
    loadDeals(selectedSort);
});

//Load Deals In Grid
function loadDeals(sortBy) {
    $.ajax({
        url: "/Deals/GetCrmDealListForGrid",
        type: "GET",
        data: { sortBy: sortBy },
        success: function (data) {
            let boardHtml = "";

            const statusColors = {
                "Open": "purple",
                "In Progress": "skyblue",
                "Negotiation": "warning",
                "Closed Won": "success",
                "Closed Lost": "info"
            };

            data.forEach(group => {
                let dealCount = group.deals.length;
                let totalValue = group.deals.reduce((sum, d) => sum + d.dealValue, 0);

                let color = statusColors[group.statusName] || "gray";

                boardHtml += `
						<div class="kanban-list-items bg-white me-3">
							<div class="card mb-0">
								<div class="card-body">
									<div class="d-flex justify-content-between align-items-center">
										<div>
											<h4 class="fw-medium d-flex align-items-center mb-1">
												<i class="ti ti-circle-filled fs-8 text-${color} me-2"></i>${group.statusName}
											</h4>
											<span class="fw-normal text-default">${dealCount} Deals - ₹${totalValue.toLocaleString()}</span>
										</div>
									</div>
								</div>
							</div>
							<div class="kanban-drag-wrap pt-4">`;

                group.deals.forEach(deal => {
                    boardHtml += `
							<div class="card kanban-card mb-3">
								<div class="card-body">
									<div class="border-${color} border border-2 mb-3"></div>
									<div class="d-flex align-items-center mb-3">
										<a href="#" class="avatar avatar-lg bg-gray flex-shrink-0 me-2">
											<span class="avatar-title text-dark">${deal.dealName.substring(0, 2).toUpperCase()}</span>
										</a>
										<h6 class="fw-medium">
											<a href="#">${deal.dealName}</a>
										</h6>
									</div>
									<div class="mb-3 d-flex flex-column">
										<p class="text-default d-inline-flex align-items-center mb-2">
											₹ ${deal.dealValue.toLocaleString()}
										</p>
										<p class="text-default d-inline-flex align-items-center mb-2 text-dark">
											<i class="ti ti-mail text-dark me-2"></i>${deal.contact || "N/A"}
										</p>
									</div>
									<div class="mb-3 d-flex justify-content-between align-items-center">
										<div class="d-flex align-items-center">
											<i class="ti ti-map-pin-2  me-2"></i>
											<a href="javascript:void(0);" class="text-dark">${deal.assignee || "Unassigned"}</a>
										</div>
									</div>
                                    <div class="d-flex justify-content-between align-items-center">
										<div class="d-flex align-items-center">
											<span><small class="text-dark">Project Name</small></span>: &nbsp; 
											<a href="javascript:void(0);" class="text-dark">${deal.projectName || ""}</a>
										</div>
									</div>
									<div class="d-flex align-items-center justify-content-between border-top pt-3 mt-3">
										<span class="text-dark">
											<i class="ti ti-calendar-due text-gray-5"></i> 
											${deal.expectedClosingDate ? new Date(deal.expectedClosingDate).toLocaleDateString() : "No Date"}
										</span>
                                        <div class="d-flex  align-items-center">
								            <a href="javascript:void(0);" class="me-2" onclick="viewDeal(${deal.id})">
                                                <i class="ti ti-eye"></i>
                                            </a>
                                            <a href="javascript:void(0);" class="me-2" onclick="editDeal(${deal.id})">
                                                <i class="ti ti-edit"></i>
                                            </a>
                                            <a href="javascript:void(0);" class="delete-btn" onclick="deleteDeal(${deal.id})">
                                                <i class="ti ti-trash"></i>
                                            </a>
							            </div>
									</div>
								</div>
							</div>`;
                });

                boardHtml += `</div></div>`;
            });
            if (boardHtml == "" || boardHtml == null) {
                $("#kanbanBoard").html("<h5 class='text-center text-muted mt-5'>No Deals Is Present ...</h5>");
            }
            else {
                $("#kanbanBoard").html(boardHtml);
            }
        }
    });
}

function editDeal(id) {
    editingDealId = id;

    $.ajax({
        url: '/Deals/GetCrmDealListForGrid',   
        type: 'GET',
        data: { id: id },
        success: function (deals) {
            if (deals) {
                //loadDealDropdowns()
                //    .then(() => {
                //        populateEditDealForm(deals);
                //        $('#edit_deals').modal('show');
                //    })
                //    .catch(() => {
                //        showAlert("Error", "Dropdowns failed to load", "error");
                //    });
                populateEditDealForm(deals);
                $('#edit_deals').modal('show');
            } else {
                showAlert("Not Found", "Deal not found", "warning");
            }
        },
        error: function (xhr, status, error) {
            console.error("Error fetching deal:", error);
            showAlert("Error", "Error loading deal data", "error");
        }
    });
}
function populateEditDealForm(deals) {
    var deal = deals[0].deals[0];
    $("#dealNameEdit").val(deal.dealName || "");
    $("#dealPipelineEdit").val(deal.pipelineId || "");
    $("#dealStatusIdEdit").val(deal.dealStatusId || "");
    $("#dealValueEdit").val(deal.dealValue || "");
    $("#currencyIdEdit").val(deal.currencyId || "");
    $("#periodEdit").val(deal.period || "");
    $("#periodValueEdit").val(deal.periodValue || "");

    //Add Contact On Tags Input
    $('#contactId').tagsinput('removeAll');
    if (deal.contact) {
        let contact = deal.contact.split(',');
        contact.forEach(contact => {
            $('#contactId').tagsinput('add', contact.trim());
        });
    }

    $("#projectIdEdit").val(deal.projectId || "");
    $("#dueDateEdit").val(deal.dueDate ? formatDateForInput(deal.dueDate) : "");
    $("#expectedClosingDateEdit").val(deal.expectedClosingDate ? formatDateForInput(deal.expectedClosingDate) : "");
  
    //Add Assignee On Tags Input
    $('#assigneeEdit').tagsinput('removeAll');
    if (deal.assignee) {
        let assignee = deal.assignee.split(',');
        assignee.forEach(assignee => {
            $('#assigneeEdit').tagsinput('add', assignee.trim());
        });
    }

    // --- TAGS (NOW Tagify instead of tagsinput)
    var input = document.querySelector("#tagsEdit");
    if (input) {
        if (input.tagify) {
            input.tagify.destroy();
        }

        var tagify = new Tagify(input, {
            enforceWhitelist: true,
            dropdown: {
                enabled: 1,
                fuzzySearch: true,
                position: "all"
            }
        });

        if (deal.tags && deal.tagsName) {
            let ids = deal.tags.split(',');
            let names = deal.tagsName.split(',');

            let tagObjs = ids.map((id, i) => ({
                id: id.trim(),
                value: names[i].trim()
            }));

            tagify.addTags(tagObjs);
        }
        input.tagify = tagify;
    }

    $("#followUpDateEdit").val(deal.followupDate ? formatDateForInput(deal.followupDate) : "");
    $("#sourceIdEdit").val(deal.sourceId || "");
    $("#priorityIdEdit").val(deal.priorityId || "");
    $("#descriptionId").val(deal.description || "");
}

//Code For Delete Deal
function deleteDeal(id) {
    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {
            let formData = new FormData();
            formData.append("Id", id);
            formData.append("Action", "DELETE");
            $.ajax({
                url: '/Deals/SaveDeal',
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function (response) {
                    showAlert("Success", response.message, "success");
                    loadDeals();
                },
                error: function (err) {
                    showAlert("Error", err.message, "error");
                }
            });
        }
    });
}

//View Functionality
function viewDeal(id) {
    $.ajax({
        url: '/Deals/GetCrmDealListForGrid',
        type: 'GET',
        data: { id: id },
        dataType: 'json',
        success: function (data) {
            if (data) {
                const dealWrapper = data[0]; 
                const deal = dealWrapper.deals[0];
                populateViewModal(deal);
                $('#view_deals').modal('show');
            } else {
                showAlert("Error", "Deal Not Found", "error");
            }
        },
        error: function (xhr, status, error) {
            showAlert("Error", "Deal Not Found", "error");
        }
    });
}
function populateViewModal(deal) {
    $("#viewDealName").text(deal.dealName || 'N/A');
    $("#viewPipeline").text(deal.pipelineName || '-');
    $("#viewStatus").text(deal.dealStatusName || '-');
    $("#viewDealValue").text(deal.dealValue || '-');
    $("#viewCurrency").text(deal.currencyName || '-');
    $("#viewPeriod").text(deal.period || '-');
    $("#viewPeriodValue").text(deal.periodValue || '-');
    $("#viewProjectName").text(deal.projectName || '-');
    $("#viewDueDate").text(formatDateForInput(deal.dueDate) || '-');
    $("#viewExpectedClosingDate").text(formatDateForInput(deal.expectedClosingDate) || '-');
    $("#viewAssignee").text(deal.assignee || '-');
    $("#viewTags").text(deal.tagsName || '-');
    $("#viewFollowupDate").text(formatDateForInput(deal.followupDate) || '-');
    $("#viewSourceName").text(deal.sourceName || '-');
    $("#viewPriorityName").text(deal.priorityName || '-');
    $("#viewContacts").text(deal.contact || '-');
    $("#viewDescription").text(deal.description || '-');
}

// Load tags on DOM ready
document.addEventListener("DOMContentLoaded", function () {
    fetch("/Master/GetTags")
        .then(res => res.json())
        .then(data => {
            let whitelist = data.map(t => ({ value: t.name, id: t.id }));
            bindTagify("#tags", whitelist);
            bindTagify("#tagsEdit", whitelist);
        });
});