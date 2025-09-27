let defaultImage = "../assets/img/profiles/avatar-30.jpg";

function previewProfileImage(event) {
    const file = event.target.files[0];
    if (file) {
        if (file.size > 4 * 1024 * 1024) { 
            alert("Image size should be below 4 MB");
            event.target.value = "";
            return;
        }
        const reader = new FileReader();
        reader.onload = function (e) {
            document.getElementById("profilePreview").src = e.target.result;
        }
        reader.readAsDataURL(file);
    }
}

function resetProfileImage() {
    document.getElementById("profilePreview").src = defaultImage;
    document.querySelector(".image-sign").value = "";
}


function EditPreviewProfileImage(event) {
    const file = event.target.files[0];
    if (file) {
        if (file.size > 4 * 1024 * 1024) {
            alert("Image size should be below 4 MB");
            event.target.value = "";
            return;
        }
        const reader = new FileReader();
        reader.onload = function (e) {
            document.getElementById("editcompanyimage").src = e.target.result;
        }
        reader.readAsDataURL(file);
    }
}

function EditResetProfileImage() {
    document.getElementById("editcompanyimage").src = defaultImage;
    document.querySelector(".image-sign").value = "";
}

//Common Method For SweetAlert Success Message
function showAlert(title, text, icon) {
    Swal.fire({
        title: title || "Notification",
        text: text || "",
        icon: icon || "info",
        timer: 50000, //Time for auto close (5 Seconds)
        timerProgressBar: true,
        showConfirmButton: false 
    });
}



//Method For Format Date Input
function formatDateForInput(dateString) {
    try {
        let date = new Date(dateString);
        let day = String(date.getDate()).padStart(2, '0');
        let month = String(date.getMonth() + 1).padStart(2, '0');
        let year = date.getFullYear();
        return `${day}/${month}/${year}`;
    } catch (e) {
        return "";
    }
}

// Common Method to get Tag IDs from Tagify input
function getTagifyInputIds(inputId) {
    let tagsVal = $("#" + inputId).val();

    if (!tagsVal) return ""; 

    try {
        let parsedTags = JSON.parse(tagsVal);
        return parsedTags.map(t => t.id).join(",");
    } catch (e) {
        console.error("Invalid JSON in Tagify input:", e);
        return "";
    }
}

// Common method to bind Tagify
function bindTagify(selector, whitelist) {
    let input = document.querySelector(selector);
    if (input) {
        new Tagify(input, {
            whitelist: whitelist,
            enforceWhitelist: true,
            dropdown: {
                enabled: 1,
                fuzzySearch: true,
                position: "all"
            }
        });
    }
}