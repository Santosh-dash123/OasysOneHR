$(document).ready(function () {
    //Load Master Data on page load
    loadCompanies();
    loadIndustries();
    loadCurrencies();
    loadLanguages();
    loadCountries();
    $("#address-tab, #social-profile-tab, #access-tab").addClass("disabled").attr("disabled", true);
    $(".nav-link.disabled").on("click", function (e) {
        e.preventDefault();
        return false;
    });
    attachValidationHandlers();

    loadContacts();

});
function bindDropdown(elementId, data, valueField, textField) {
    var $dropdown = $("#" + elementId);
    $dropdown.empty(); 
    $dropdown.append('<option value="">--Select--</option>');

    $.each(data, function (i, item) {
        $dropdown.append('<option value="' + item[valueField] + '">' + item[textField] + '</option>');
    });
}

function loadCompanies() {
    $.ajax({
        url: '/Master/GetCompanies',
        type: 'GET',
        success: function (data) {
            bindDropdown("Company", data, "id", "name");
            bindDropdown("CompanyEdit", data, "id", "name");
        }
    });
}

function loadIndustries() {
    $.ajax({
        url: '/Master/GetIndustries',
        type: 'GET',
        success: function (data) {
            bindDropdown("Industry", data, "id", "industryName");
            bindDropdown("IndustryEdit", data, "id", "industryName");
        }
    });
}

function loadCurrencies() {
    $.ajax({
        url: '/Master/GetCurrencies',
        type: 'GET',
        success: function (data) {
            bindDropdown("Currency", data, "id", "currencyName");
            bindDropdown("CurrencyEdit", data, "id", "currencyName");
        }
    });
}

function loadLanguages() {
    $.ajax({
        url: '/Master/GetLanguages',
        type: 'GET',
        success: function (data) {
            bindDropdown("Language", data, "id", "languageName");
            bindDropdown("LanguageEdit", data, "id", "languageName");
        }
    });
}

function loadCountries() {
    $.ajax({
        url: '/Master/GetCountries',
        type: 'GET',
        success: function (data) {
            bindDropdown("Country", data, "id", "countryName");
            bindDropdown("CountryEdit", data, "id", "countryName");
        }
    });
}

$("#Country").change(function () {
    var countryId = $(this).val();
    if (countryId) {
        $.ajax({
            url: '/Master/GetStates',
            type: 'GET',
            data: { countryId: countryId },
            success: function (data) {
                bindDropdown("State", data, "stateId", "stateName");
                $("#City").empty().append('<option value="">--Select City--</option>'); // reset city
            }
        });
    }
});

$("#State").change(function () {
    var stateId = $("#State").val();
    if (stateId) {
        $.ajax({
            url: '/Master/GetCities',
            type: 'GET',
            data: { stateId: stateId },
            success: function (data) {
                bindDropdown("City", data, "cityId", "cityName");
            }
        });
    }
});

function attachValidationHandlers() {
    $("#FirstName, #LastName, #JobTitle, #Email, #PhoneNumber, #dob, #ratings,#AddressValue,#Country,#State,#City,#Zipcode")
        .on("input", function () {
            if ($(this).val().trim()) {
                clearError($(this));
            }
        });

    $("#Company, #Industry, #Currency, #Language, #Status")
        .on("change", function () {
            if ($(this).val()) {
                clearError($(this));
            }
        });
}

function showError(input, message) {
    $(input).addClass("is-invalid");
    if (!$(input).next(".invalid-feedback").length) {
        $(input).after('<div class="invalid-feedback">' + message + '</div>');
    }
}

function clearError(input) {
    $(input).removeClass("is-invalid");
    $(input).next(".invalid-feedback").remove();
}

function enableTab(tabId) {
    $("#" + tabId).removeClass("disabled").attr("disabled", false);
}

function goToTab(tabId) {
    var tabTrigger = new bootstrap.Tab(document.querySelector("#" + tabId));
    tabTrigger.show();
}

function ValidateBasicInfoTab() {
    let isValid = true;

    ["#FirstName", "#JobTitle","#Email", "#PhoneNumber", "#dob", "#ratings"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val().trim()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });

    let $email = $("#Email");
    if (!$email.val().trim()) {
        showError($email, "This field is required");
        isValid = false;
    }
    else if($email.val().trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($email.val())) {
        showError($email, "Enter a valid email");
        isValid = false;
    } else {
        clearError($email);
    }

    let $phone = $("#PhoneNumber");
    if (!$phone.val().trim()) {
        showError($phone, "This field is required");
        isValid = false;
    } else if ($phone.val().length !== 10) {
        showError($phone, "Phone number must be 10 digits");
        isValid = false;
    } else {
        clearError($phone);
    }


    let $ratings = $("#ratings");
    if (!$ratings.val().trim()) {
        showError($ratings, "This field is required");
        isValid = false;
    } else {
        let num = parseInt($ratings.val());
        if (num < 1 || num > 5) {
            showError($ratings, "Ratings must be between 1 and 5");
            isValid = false;
        } else {
            clearError($ratings);
        }
    }


    let $dob = $("#dob");
    if (!$dob.val().trim()) {
        showError($dob, "This field is required");
        isValid = false;
    } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test($dob.val())) {
        showError($dob, "Enter DOB in dd/mm/yyyy format");
        isValid = false;
    } else {
        clearError($dob);
    }


    ["#Company", "#Industry", "#Currency", "#Language"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });

    if (isValid) {
        enableTab("address-tab");
        goToTab("address-tab");
    }
}

$("#PhoneNumber").on("input", function () {
    let val = $(this).val().replace(/\D/g, ""); 
    if (val.length > 10) val = val.substring(0, 10);
    $(this).val(val);
});

$("#ratings").on("input", function () {
    let val = $(this).val().replace(/[^0-9.]/g, ""); 

    if ((val.match(/\./g) || []).length > 1) {
        val = val.substring(0, val.length - 1);
    }
    let num = parseFloat(val);
    if (!isNaN(num)) {
        if (num < 0) num = 0;
        if (num > 5) num = 5;
        $(this).val(val);
        if (parseFloat(val) !== num) {
            $(this).val(num);
        }
    } else {
        $(this).val("");
    }
});

//Dob On Input
$("#dob").on("input", function () {
    let val = $(this).val().replace(/\D/g, "");
    if (val.length > 8) val = val.substring(0, 8);

    if (val.length > 4) {
        val = val.replace(/(\d{2})(\d{2})(\d{1,4})/, "$1/$2/$3");
    } else if (val.length > 2) {
        val = val.replace(/(\d{2})(\d{1,2})/, "$1/$2");
    }
    $(this).val(val);
});


function ValidateAddressTab() {
    let isValid = true;

    $("#address input, #address select").each(function () {
        if (!$(this).val().trim()) {
            showError(this, "This field is required");
            isValid = false;
        } else {
            clearError(this);
        }
    });

    if (isValid) {
        enableTab("social-profile-tab");
        goToTab("social-profile-tab");
    }
}

function ValidateSocialProfileTab() {
    enableTab("access-tab");
    goToTab("access-tab");
}

function ValidateAccessTab() {
    let status = $("#access select").val();
    if (!status) {
        showError($("#access select"), "Status is required");
        return;
    }
    SaveContact();
}
function SaveContact() {
    var formData = new FormData();

    // Collect Basic Info
    formData.append("FirstName", $("#FirstName").val());
    formData.append("LastName", $("#LastName").val());
    formData.append("JobTitle", $("#JobTitle").val());
    formData.append("CompanyId", $("#Company").val());
    formData.append("Email", $("#Email").val());
    formData.append("PhoneNumber", $("#PhoneNumber").val());
    formData.append("DateOfBirth", $("#dob").val());
    formData.append("Ratings", $("#ratings").val());
    formData.append("IndustryId", $("#Industry").val());
    formData.append("CurrencyId", $("#Currency").val());
    formData.append("LanguageId", $("#Language").val());

    formData.append("Address", $("#AddressValue").val());
    formData.append("CountryId", $("#Country").val());
    formData.append("StateId", $("#State").val());
    formData.append("CityId", $("#City").val());
    formData.append("Zipcode", $("#Zipcode").val());

    formData.append("Facebook", $("#facebookurl").val());
    formData.append("Twitter", $("#twitterurl").val());
    formData.append("LinkedIn", $("#linkedinurl").val());
    formData.append("Whatsapp", $("#whatsappurl").val());
    formData.append("Instagram", $("#instagramurl").val());

    var visibility = $("input[name='flexRadioDefault']:checked").attr("id") === "flexRadioDefault1" ? true : false;
    formData.append("Visibility", visibility);
    formData.append("Status", $("#Status option:selected").val());

    formData.append("Action", "INSERT");

    var fileInput = $("#contactImage")[0].files[0];
    if (fileInput) {
        formData.append("contactImage", fileInput);  
    }

    $.ajax({
        url: '/Contact/SaveContact',   
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            alert("Contact Saved Successfully!");
            $("#add_contact").modal("hide");
            window.location.reload(); 
        },
        error: function (err) {
            console.log(err);
            alert("Error while saving contact");
        }
    });
}

$(document).on("click", ".filter-status", function () {
    var selectedStatus = $(this).data("status") === "" ? null : $(this).data("status");
    loadContacts(null,selectedStatus);
});

$(document).on("click", ".filter-sort", function () {
    var selectedSort = $(this).data("sort") || null;
    loadContacts(selectedSort,null);
});

function loadContacts(sortBy = null, status = null) {
    $.ajax({
        url: '/Contact/GetCrmContactList',
        type: 'GET',
        data: { sortBy: sortBy, status: status },
        dataType: 'json',
        success: function (data) {
            let tbody = $("#contactsTable tbody");
            tbody.empty();

            if (data.length === 0) {
                tbody.append(`<tr><td colspan="8" class="text-center">No records found</td></tr>`);
                return;
            }

            $.each(data, function (i, contact) {
                let slno = i + 1; 
                let profileImage = contact.contactImage && contact.contactImage !== ""
                    ? contact.contactImage
                    : "../assets/img/profiles/avatar-30.jpg";

                tbody.append(`
                    <tr>
                        <td>${slno}</td>
                        <td>
                            <div class="d-flex align-items-center file-name-icon">
                                <a href="#" class="avatar avatar-md border rounded-circle">
                                    <img src="${profileImage}" class="img-fluid" alt="img">
                                </a>
                                <div class="ms-2">
                                    <h6 class="fw-medium"><a href="#">${contact.firstName} ${contact.lastName}</a></h6>
                                </div>
                            </div>
                        </td>
                        <td>${contact.email || "N/A"}</td>
                        <td>${contact.phoneNumber || "N/A"}</td>
                        <td>${new Date(contact.createdDate).toLocaleDateString()}</td>
                        <td>
                            <span class="badge badge-${contact.status ? "success" : "danger"} d-inline-flex align-items-center badge-xs">
                                <i class="ti ti-point-filled me-1"></i>${contact.status ? "Active" : "Inactive"}
                            </span>
                        </td>
                        <td>
                            <div class="action-icon d-inline-flex">
                                <a href="javascript:void(0);" class="me-2" onclick="viewContact(${contact.id})">
                                    <i class="ti ti-eye"></i>
                                </a>
                                <a href="javascript:void(0);" class="me-2" onclick="editContact(${contact.id})">
                                    <i class="ti ti-edit"></i>
                                </a>
                                <a href="javascript:void(0);" class="delete-btn" onclick="deleteContact(${contact.id})">
                                    <i class="ti ti-trash"></i>
                                </a>
                            </div>
                        </td>
                    </tr>
                `);
            });
        },
        error: function (xhr, status, error) {
            console.error("Error loading contacts:", error);
        }
    });
}

//EDIT CONTACT MODAL
let editingContactId = null;
let viewingContactId = null;

$(document).ready(function () {
    initializeEditModal();
});

function initializeEditModal() {
    $("#address-tab-edit, #social-profile-tab-edit, #access-tab-edit").addClass("disabled").attr("disabled", true);

    $(".nav-link.disabled").on("click", function (e) {
        e.preventDefault();
        return false;
    });

    attachValidationHandlersEdit();

    $("#CountryEdit").change(function () {
        var countryId = $(this).val();
        if (countryId) {
            $.ajax({
                url: '/Master/GetStates',
                type: 'GET',
                data: { countryId: countryId },
                success: function (data) {
                    bindDropdown("StateEdit", data, "stateId", "stateName");
                    $("#CityEdit").empty().append('<option value="">--Select City--</option>');
                }
            });
        }
    });

    $("#StateEdit").change(function () {
        var stateId = $(this).val();
        if (stateId) {
            $.ajax({
                url: '/Master/GetCities',
                type: 'GET',
                data: { stateId: stateId },
                success: function (data) {
                    bindDropdown("CityEdit", data, "cityId", "cityName");
                }
            });
        }
    });

    $("#PhoneNumberEdit").on("input", function () {
        let val = $(this).val().replace(/\D/g, "");
        if (val.length > 10) val = val.substring(0, 10);
        $(this).val(val);
    });

    $("#ratingsEdit").on("input", function () {
        let val = $(this).val().replace(/[^0-9.]/g, "");
        if ((val.match(/\./g) || []).length > 1) {
            val = val.substring(0, val.length - 1);
        }
        let num = parseFloat(val);
        if (!isNaN(num)) {
            if (num < 0) num = 0;
            if (num > 5) num = 5;
            $(this).val(val);
            if (parseFloat(val) !== num) {
                $(this).val(num);
            }
        } else {
            $(this).val("");
        }
    });
    $("#dobEdit").on("input", function () {
        let val = $(this).val().replace(/\D/g, "");
        if (val.length > 8) val = val.substring(0, 8);
        if (val.length > 4) {
            val = val.replace(/(\d{2})(\d{2})(\d{1,4})/, "$1/$2/$3");
        } else if (val.length > 2) {
            val = val.replace(/(\d{2})(\d{1,2})/, "$1/$2");
        }
        $(this).val(val);
    });
}

// Edit Contact Function - Called when edit button is clicked
function editContact(id) {
    editingContactId = id;

    $.ajax({
        url: '/Contact/GetCrmContactList',
        type: 'GET',
        data: { id: id },
        success: function (contact) {
            if (contact) {
                populateEditForm(contact);
                $('#edit_contact').modal('show');
            } else {
                alert('Contact not found');
            }
        },
        error: function (xhr, status, error) {
            console.error("Error fetching contact:", error);
            alert('Error loading contact data');
        }
    });
}

// Load master data for edit modal
function loadEditMasterData() {
    $.ajax({
        url: '/Master/GetCompanies',
        type: 'GET',
        success: function (data) {
            bindDropdown("CompanyEdit", data, "id", "name");
        }
    });

    $.ajax({
        url: '/Master/GetIndustries',
        type: 'GET',
        success: function (data) {
            bindDropdown("IndustryEdit", data, "id", "industryName");
        }
    });

    $.ajax({
        url: '/Master/GetCurrencies',
        type: 'GET',
        success: function (data) {
            bindDropdown("CurrencyEdit", data, "id", "currencyName");
        }
    });

    $.ajax({
        url: '/Master/GetLanguages',
        type: 'GET',
        success: function (data) {
            bindDropdown("LanguageEdit", data, "id", "languageName");
        }
    });

    $.ajax({
        url: '/Master/GetCountries',
        type: 'GET',
        success: function (data) {
            bindDropdown("CountryEdit", data, "id", "countryName");
        }
    });
}

function populateEditForm(contactList) {
    var contact = contactList[0]; 
    $("#FirstNameEdit").val(contact.firstName || "");
    $("#LastNameEdit").val(contact.lastName || "");
    $("#JobTitleEdit").val(contact.jobTitle || "");
    $("#EmailEdit").val(contact.email || "");
    $("#PhoneNumberEdit").val(contact.phoneNumber || "");
    $("#dobEdit").val(contact.dateOfBirth ? formatDateForInput(contact.dateOfBirth) : "");
    $("#ratingsEdit").val(contact.ratings || "");

    if (contact.contactImage) {
        $("#editcompanyimage").attr("src", contact.contactImage);
    }

    $("#CompanyEdit").val(contact.companyId || "");
    $("#IndustryEdit").val(contact.industryId || "");
    $("#CurrencyEdit").val(contact.currencyId || "");
    $("#LanguageEdit").val(contact.languageId || "");
    $("#CountryEdit").val(contact.countryId || "");

    if (contact.countryId) {
        loadStatesForEdit(contact.countryId, contact.stateId, contact.cityId);
    }

    $("#AddressValueEdit").val(contact.address || "");
    $("#ZipcodeEdit").val(contact.zipcode || "");

    $("#facebookurlEdit").val(contact.facebook || "");
    $("#twitterurlEdit").val(contact.twitter || "");
    $("#linkedinurlEdit").val(contact.linkedIn || "");
    $("#whatsappurlEdit").val(contact.whatsapp || "");
    $("#instagramurlEdit").val(contact.instagram || "");

    $("#StatusEdit").val(contact.status ? "true" : "false");

    if (contact.visibility) {
        $("#flexRadioDefault1Edit").prop("checked", true);
    } else {
        $("#flexRadioDefault2Edit").prop("checked", true);
    }
}

function loadStatesForEdit(countryId, selectedStateId, selectedCityId) {
    $.ajax({
        url: '/Master/GetStates',
        type: 'GET',
        data: { countryId: countryId },
        success: function (data) {
            bindDropdown("StateEdit", data, "stateId", "stateName");
            if (selectedStateId) {
                $("#StateEdit").val(selectedStateId);
                loadCitiesForEdit(selectedStateId, selectedCityId);
            }
        }
    });
}

function loadCitiesForEdit(stateId, selectedCityId) {
    $.ajax({
        url: '/Master/GetCities',
        type: 'GET',
        data: { stateId: stateId },
        success: function (data) {
            bindDropdown("CityEdit", data, "cityId", "cityName");
            if (selectedCityId) {
                $("#CityEdit").val(selectedCityId);
            }
        }
    });
}

function attachValidationHandlersEdit() {
    $("#FirstNameEdit, #LastNameEdit, #JobTitleEdit, #EmailEdit, #PhoneNumberEdit, #dobEdit, #ratingsEdit, #AddressValueEdit, #CountryEdit, #StateEdit, #CityEdit, #ZipcodeEdit")
        .on("input", function () {
            if ($(this).val().trim()) {
                clearError($(this));
            }
        });

    $("#CompanyEdit, #IndustryEdit, #CurrencyEdit, #LanguageEdit, #StatusEdit")
        .on("change", function () {
            if ($(this).val()) {
                clearError($(this));
            }
        });
}

function enableTabEdit(tabId) {
    $("#" + tabId).removeClass("disabled").attr("disabled", false);
}

function goToTabEdit(tabId) {
    var tabTrigger = new bootstrap.Tab(document.querySelector("#" + tabId));
    tabTrigger.show();
}

// Validate Basic Info Tab for Edit
function ValidateBasicInfoTabEdit() {
    let isValid = true;

    ["#FirstNameEdit", "#JobTitleEdit", "#EmailEdit", "#PhoneNumberEdit", "#dobEdit", "#ratingsEdit"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val().trim()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });

    let $email = $("#EmailEdit");
    if (!$email.val().trim()) {
        showError($email, "This field is required");
        isValid = false;
    } else if ($email.val().trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($email.val())) {
        showError($email, "Enter a valid email");
        isValid = false;
    } else {
        clearError($email);
    }

    let $phone = $("#PhoneNumberEdit");
    if (!$phone.val().trim()) {
        showError($phone, "This field is required");
        isValid = false;
    } else if ($phone.val().length !== 10) {
        showError($phone, "Phone number must be 10 digits");
        isValid = false;
    } else {
        clearError($phone);
    }

    let $ratings = $("#ratingsEdit");
    if (!$ratings.val().trim()) {
        showError($ratings, "This field is required");
        isValid = false;
    } else {
        let num = parseFloat($ratings.val());
        if (num < 0 || num > 5) {
            showError($ratings, "Ratings must be between 0 and 5");
            isValid = false;
        } else {
            clearError($ratings);
        }
    }

    let $dob = $("#dobEdit");
    if (!$dob.val().trim()) {
        showError($dob, "This field is required");
        isValid = false;
    } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test($dob.val())) {
        showError($dob, "Enter DOB in dd/mm/yyyy format");
        isValid = false;
    } else {
        clearError($dob);
    }
    ["#CompanyEdit", "#IndustryEdit", "#CurrencyEdit", "#LanguageEdit"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });

    if (isValid) {
        enableTabEdit("address-tab-edit");
        goToTabEdit("address-tab-edit");
    }
}
function ValidateAddressTabEdit() {
    let isValid = true;

    ["#AddressValueEdit", "#CountryEdit", "#StateEdit", "#CityEdit", "#ZipcodeEdit"].forEach(function (id) {
        let $el = $(id);
        if (!$el.val() || !$el.val().trim()) {
            showError($el, "This field is required");
            isValid = false;
        } else {
            clearError($el);
        }
    });

    if (isValid) {
        enableTabEdit("social-profile-tab-edit");
        goToTabEdit("social-profile-tab-edit");
    }
}
function ValidateSocialProfileTabEdit() {
    enableTabEdit("access-tab-edit");
    goToTabEdit("access-tab-edit");
}

function ValidateAccessTabEdit() {
    let status = $("#StatusEdit").val();
    if (!status) {
        showError($("#StatusEdit"), "Status is required");
        return;
    }

    UpdateContact();
}

// Update Contact Function
function UpdateContact() {
    if (!editingContactId) {
        alert("No contact selected for editing");
        return;
    }

    let formData = new FormData();
    formData.append("Id", editingContactId);
    formData.append("FirstName", $("#FirstNameEdit").val().trim());
    formData.append("LastName", $("#LastNameEdit").val().trim());
    formData.append("JobTitle", $("#JobTitleEdit").val().trim());
    formData.append("CompanyId", $("#CompanyEdit").val());
    formData.append("Email", $("#EmailEdit").val().trim());
    formData.append("PhoneNumber", $("#PhoneNumberEdit").val().trim());
    formData.append("DateOfBirth", $("#dobEdit").val());
    formData.append("Ratings", $("#ratingsEdit").val());
    formData.append("IndustryId", $("#IndustryEdit").val());
    formData.append("CurrencyId", $("#CurrencyEdit").val());
    formData.append("LanguageId", $("#LanguageEdit").val());

    formData.append("Address", $("#AddressValueEdit").val().trim());
    formData.append("CountryId", $("#CountryEdit").val());
    formData.append("StateId", $("#StateEdit").val());
    formData.append("CityId", $("#CityEdit").val());
    formData.append("Zipcode", $("#ZipcodeEdit").val().trim());

    formData.append("Facebook", $("#facebookurlEdit").val());
    formData.append("Twitter", $("#twitterurlEdit").val());
    formData.append("LinkedIn", $("#linkedinurlEdit").val());
    formData.append("Whatsapp", $("#whatsappurlEdit").val());
    formData.append("Instagram", $("#instagramurlEdit").val());


    var visibility = $("input[name='flexRadioDefaultEdit']:checked").attr("id") === "flexRadioDefault1Edit" ? true : false;
    formData.append("Visibility", visibility);
    formData.append("Status", $("#StatusEdit option:selected").val());

    formData.append("Action", "EDIT");

    var fileInput = $("#contactImageEdit")[0].files[0];
    if (fileInput) {
        formData.append("ContactImage", fileInput);
    }

    $.ajax({
        url: '/Contact/SaveContact',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            alert("Contact Edit Successfully!");
            $("#edit_contact").modal("hide");
            window.location.reload(); 
        },
        error: function (err) {
            console.log(err);
            alert("Error while edit contact");
        }
    });
}

//View Functionality
function viewContact(id) {
    viewingContactId = id;

    $.ajax({
        url: '/Contact/GetCrmContactList',
        type: 'GET',
        data: { id: id },
        dataType: 'json',
        success: function (data) {
            if (data && data.length > 0) {
                const contact = data[0]; 
                populateViewModal(contact);
                $('#view_contact').modal('show');
            } else {
                alert('Contact not found');
            }
        },
        error: function (xhr, status, error) {
            console.error("Error loading contact:", error);
            alert('Error loading contact data');
        }
    });
}

// Function to populate view modal with contact data
function populateViewModal(contact) {
    const profileImage = contact.contactImage && contact.contactImage !== "" ?
        contact.contactImage : "../assets/img/profiles/avatar-30.jpg";
    $("#viewContactImage").attr("src", profileImage);
    $("#viewFullName").text(`${contact.firstName || ''} ${contact.lastName || ''}`.trim() || 'N/A');
    $("#viewJobTitle").text(contact.jobTitle || 'N/A');

    $("#viewFirstName").text(contact.firstName || '-');
    $("#viewLastName").text(contact.lastName || '-');
    $("#viewJobTitleText").text(contact.jobTitle || '-');
    $("#viewEmail").text(contact.email || '-');
    $("#viewPhoneNumber").text(contact.phoneNumber || '-');

    $("#viewCompanyName").text(contact.companyName || '-');
    $("#viewIndustry").text(contact.industryName || '-');
    $("#viewCurrency").text(contact.currencyName || '-');
    $("#viewLanguage").text(contact.languageName || '-');
    $("#viewCountry").text(contact.countryName || '-');
    $("#viewState").text(contact.stateName || '-');
    $("#viewCity").text(contact.cityName || '-');

    if (contact.dateOfBirth && contact.dateOfBirth !== '0001-01-01T00:00:00') {
        const dob = new Date(contact.dateOfBirth);
        $("#viewDateOfBirth").text(dob.toLocaleDateString('en-GB'));
    } else {
        $("#viewDateOfBirth").text('-');
    }

    if (contact.ratings && contact.ratings > 0) {
        const rating = parseFloat(contact.ratings);
        const stars = '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));
        $("#viewRatings").html(`${rating}/5 <span class="text-warning">${stars}</span>`);
    } else {
        $("#viewRatings").text('-');
    }

    $("#viewAddress").text(contact.address || '-');
    $("#viewZipcode").text(contact.zipcode || '-');

    setupSocialProfileView('Facebook', contact.facebook, 'viewFacebook', 'viewFacebookLink');
    setupSocialProfileView('Twitter', contact.twitter, 'viewTwitter', 'viewTwitterLink');
    setupSocialProfileView('LinkedIn', contact.linkedIn, 'viewLinkedIn', 'viewLinkedInLink');
    setupSocialProfileView('WhatsApp', contact.whatsapp, 'viewWhatsapp', 'viewWhatsappLink');
    setupSocialProfileView('Instagram', contact.instagram, 'viewInstagram', 'viewInstagramLink');

    const visibilityBadge = contact.visibility ?
        '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Public</span>' :
        '<span class="badge badge-secondary d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Private</span>';
    $("#viewVisibility").html(visibilityBadge);

    const statusBadge = contact.status ?
        '<span class="badge badge-success d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Active</span>' :
        '<span class="badge badge-danger d-inline-flex align-items-center badge-xs"><i class="ti ti-point-filled me-1"></i>Inactive</span>';
    $("#viewStatus").html(statusBadge);

    if (contact.createdDate) {
        const createdDate = new Date(contact.createdDate);
        $("#viewCreatedDate").text(createdDate.toLocaleDateString('en-GB') + ' ' + createdDate.toLocaleTimeString('en-GB'));
    } else {
        $("#viewCreatedDate").text('-');
    }
}

function setupSocialProfileView(platform, url, textElementId, linkElementId) {
    const textElement = $(`#${textElementId}`);
    const linkElement = $(`#${linkElementId}`);

    if (url && url.trim() !== '') {
        textElement.text(url);

        let fullUrl = url;
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            if (platform === 'WhatsApp') {
                fullUrl = `https://wa.me/${url.replace(/\D/g, '')}`;
            } else {
                fullUrl = `https://${url}`;
            }
        }

        linkElement.attr('href', fullUrl).removeClass('d-none');
    } else {
        textElement.text('-');
        linkElement.addClass('d-none');
    }
}


//Code For Delete Contact
function deleteContact(id) {
    var isConfirm = confirm("Are you sure you want to delete this contact?");
    if( !isConfirm) {
        return; 
    }
    let formData = new FormData();
    formData.append("Id", id);
    formData.append("Action", "DELETE");
    $.ajax({
        url: '/Contact/SaveContact',
        type: 'POST',
        data: formData,
        processData: false,
        contentType: false,
        success: function (response) {
            alert("Contact Deleted Successfully!");
            window.location.reload(); 
        },
        error: function (err) {
            console.log(err);
            alert("Error while edit contact");
        }
    });
}


//Code For Export File To Excel Or Pdf
var ExportUtils = {
    exportTableToPDF: function (tableId) {
        const { jsPDF } = window.jspdf;
        var doc = new jsPDF();
        var table = document.getElementById(tableId);

        var data = [];
        var headers = [];
        table.querySelectorAll("thead tr th").forEach(th => headers.push(th.innerText));
        data.push(headers);
        table.querySelectorAll("tbody tr").forEach(tr => {
            var row = [];
            tr.querySelectorAll("td").forEach(td => row.push(td.innerText));
            data.push(row);
        });

        doc.autoTable({
            head: [headers],
            body: data.slice(1),
        });

        doc.save(tableId + ".pdf");
    },

    exportTableToExcel: function (tableId) {
        var table = document.getElementById(tableId);
        var html = table.outerHTML.replace(/ /g, '%20');

        var a = document.createElement('a');
        a.href = 'data:application/vnd.ms-excel,' + html;
        a.download = tableId + '.xls';
        a.click();
    }
};
