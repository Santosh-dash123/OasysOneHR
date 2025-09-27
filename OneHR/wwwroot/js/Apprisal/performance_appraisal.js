let employeeData = [];

$(document).ready(function () {
    loadgoal();

    $("#EmpAddDropdown").on("change", function () {
        let selectedId = $(this).val();
        if (selectedId) {
            let emp = employeeData.find(x => x.id == selectedId);
            if (emp) {
                // These will now be NAMES, not IDs
                $("#Department").val(emp.department || "");
                $("#Designation").val(emp.designation || "");
            }
        } else {
            $("#Department").val("");
            $("#Designation").val("");
        }
    });
});

function loadgoal() {
    $.get('/Master/GetEmployeeIdName', function (data) {
        employeeData = data;
        bindDropdown("EmpAddDropdown", data, "id", "name");
        bindDropdown("EmpTypeEditDropdown", data, "id", "name");
    });
}

function bindDropdown(elementId, data, valueField, textField) {
    let $dropdown = $("#" + elementId);
    $dropdown.empty();
    $dropdown.append($("<option />").val("").text("-- Select --"));
    $.each(data, function (i, item) {
        $dropdown.append($("<option />").val(item[valueField]).text(item[textField]));
    });
}
