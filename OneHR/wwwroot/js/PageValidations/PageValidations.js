//Page Validations

// Add Company Validation
function CheckAllFieldOnAddCompany() {
    return validateForm("InsertCompanyForm");
}

// Edit Company Validation
function CheckAllFieldOnEditCompany() {
    return validateForm("EditCompanyForm");
}

function validateForm(formId) {
    let isValid = true;
    let form = document.getElementById(formId);

    if (!form) return true;

    form.querySelectorAll(".form-label").forEach(label => {
        if (label.querySelector(".text-danger")) {
            let input = label.parentElement.querySelector("input, select, textarea");

            if (input) {
                let errorSpan = label.parentElement.querySelector(".error-msg");

                if (!input.value.trim()) {
                    isValid = false;
                    if (!errorSpan) {
                        let span = document.createElement("span");
                        span.classList.add("error-msg", "text-danger", "fs-12");
                        span.innerText = label.innerText.replace("*", "").trim() + " is required";
                        label.parentElement.appendChild(span);
                    }
                } else {
                    if (errorSpan) {
                        errorSpan.remove();
                    }
                }

                input.addEventListener("input", function () {
                    let msg = label.parentElement.querySelector(".error-msg");
                    if (msg && input.value.trim()) {
                        msg.remove();
                    }
                });
            }
        }
    });

    return isValid;
}



//Toggle Password 
function togglePassword(icon) {
    let input = icon.parentElement.querySelector(".pass-input");
    if (input.type === "password") {
        input.type = "text";
        icon.classList.remove("ti-eye-off");
        icon.classList.add("ti-eye");
    } else {
        input.type = "password";
        icon.classList.remove("ti-eye");
        icon.classList.add("ti-eye-off");
    }
}
// Validate confirm password on typing
$("#ConfirmPassword").on("input", function () {
    let password = $("#Password").val();
    let confirmPassword = $(this).val();
    let errorMsg = $("#passwordError");

    if (confirmPassword !== password) {
        errorMsg.removeClass("d-none");
    } else {
        errorMsg.addClass("d-none");
    }
});