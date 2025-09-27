function signIn() {
    let $btn = $("#btnSignIn");
    let companyCode = $("#companyCode").val().trim();
    let email = $("#email").val().trim();
    let password = $("#password").val().trim();

    if (!companyCode || !email || !password) {
        showAlert("Warning","All fields are required!","warning");
        return;
    }

    let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        showAlert("Warning", "Give Valid Email Address", "warning");
        return;
    }

    $btn.prop("disabled", true).text("Signing in...");

    let formData = new FormData();
    formData.append("companyCode", companyCode);
    formData.append("email", email);
    formData.append("password", password);

    $.ajax({
        url: '/Auth/Login',
        type: 'POST',
        data: formData,
        processData: false,  
        contentType: false,  
        success: function (res) {
            if (res.success) {
                window.location.href = "/Home/Index";
            } else {
                showAlert("Error", res.message, "error");
                $btn.prop("disabled", false).text("Sign In");
            }
        },
        error: function () {
            alert("Something went wrong!");
        },
        complete: function () {
            $btn.prop("disabled", false).text("Sign In");
        }
    });
}

function verifyUser() {
    let companyCode = $("#fpCompanyCode").val().trim();
    let email = $("#fpEmail").val().trim();

    if (!companyCode || !email) {
        showAlert("Warning", "Company Code & Email required", "warning");
        return;
    }

    $.ajax({
        url: '/Auth/VerifyUser',
        type: 'POST',
        data: { companyCode, email },
        success: function (res) {
            if (res.success) {
                $("#step1").hide();
                $("#step2").show();
            } else {
                showAlert("Error", res.message, "error");
            }
        }
    });
}

function resetPassword() {
    let pass = $("#fpPassword").val().trim();
    let confirm = $("#fpConfirmPassword").val().trim();

    if (!pass || !confirm) {
        showAlert("Warning", "Both fields required", "warning");
        return;
    }
    if (pass !== confirm) {
        showAlert("Error", "Passwords do not match", "error");
        return;
    }

    $.ajax({
        url: '/Auth/ResetPassword',
        type: 'POST',
        data: { newPassword: pass },
        success: function (res) {
            if (res.success) {
                showAlert("Success", "Password reset successfully", "success");
                $("#forgotPasswordModal").modal("hide");
            } else {
                showAlert("Error", res.message, "error");
            }
        }
    });
}
