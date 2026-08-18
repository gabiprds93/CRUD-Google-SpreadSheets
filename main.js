let script_url = "https://script.google.com/macros/s/AKfycbwb7sMr9uweR-7d2jxzCYvXMtEBYDuwkG7UQiRlExNeKEttgpJg/exec";
const spreadsheetId = '1CzuQjA9sxFsENY0_ahL6Uf3Lg08NLqueLOvtpS6qqd0';
const apiKey = 'AIzaSyAisKX0e_9w72XfhRtSIyJA75RvDSTkHgk'; 
let provinces = [];
let districts = [];
let schools = [];

const RANGES = {
  departments: 'DEPARTAMENTOS!A2:Z100',
  provinces: 'PROVINCIAS!A2:Z200',
  districts: 'DISTRITOS!A2:Z1800',
  schools: 'COLEGIOS!A2:Z28600'
};

$(document).ready(function() {
  $("#female").attr('checked', true);
  $("#4to").attr('checked', true);
  loadSheetData();
});

function showMessage(message) {
  const element = document.getElementById("message");
  if (element) {
    element.textContent = message;
    element.hidden = false;
  }
}

function clearMessage() {
  const element = document.getElementById("message");
  if (element) {
    element.textContent = '';
    element.hidden = true;
  }
}

// Make an AJAX call to Google Script
function insertValue(event) {
  event.preventDefault();

  let data = {};
  let url = '';

  data.lastNameTutor = $("#lastNameTutor").val();
  data.nameTutor = $("#nameTutor").val();
  data.dniTutor =	$("#dniTutor").val();
  data.cellphoneTutor =	$("#cellphoneTutor").val();

  data.lastNameStudent = $("#lastNameStudent").val();
  data.mothersLastNameStudent = $("#mothersLastNameStudent").val();
  data.nameStudent = $("#nameStudent").val();
  data.dniStudent =	$("#dniStudent").val();
  data.genderStudent = $('input:radio[name=genderStudent]:checked').val();
  data.gradeStudent = $('input:radio[name=gradeStudent]:checked').val();
  data.sectionStudent = $("#sectionStudent").val();
  data.department =	$("select[name=departments]").val();
  data.province =	$("select[name=provinces]").val();
  data.district =	$("select[name=districts]").val();
  data.school =	$("select[name=schools] option:selected").text();
  data.schoolId =	$("select[name=schools]").val();

  url = `${script_url}?lastNameTutor=${data.lastNameTutor}&nameTutor=${data.nameTutor}&dniTutor=${data.dniTutor}
    &cellphoneTutor=${data.cellphoneTutor}&lastNameStudent=${data.lastNameStudent}&mothersLastNameStudent=${data.mothersLastNameStudent}
    &nameStudent=${data.nameStudent}&dniStudent=${data.dniStudent}&genderStudent=${data.genderStudent}&gradeStudent=${data.gradeStudent}
    &sectionStudent=${data.sectionStudent}&department=${data.department}&province=${data.province}&district=${data.district}
    &school=${data.school}&schoolId=${data.schoolId}&action=insert`;

  const submitButton = $("button[type=submit]");
  submitButton.prop("disabled", true);
  clearMessage();

  jQuery.ajax({
    crossDomain: true,
    url: url ,
    method: "GET",
    dataType: "jsonp"
  }).done(function() {
    window.location.href = '/CRUD-Google-SpreadSheets/thanksPage.html';
  }).fail(function(jqXHR, textStatus, errorThrown) {
    console.error("El registro no se pudo enviar:", textStatus, errorThrown);
    showMessage("No se pudo enviar el registro. Verifique su conexión e intente nuevamente.");
    submitButton.prop("disabled", false);
  });
}

async function loadSheetData() {
  try {
    const [departmentsData, provincesData, districtsData, schoolsData] = await Promise.all([
      getRangeValues(RANGES.departments),
      getRangeValues(RANGES.provinces),
      getRangeValues(RANGES.districts),
      getRangeValues(RANGES.schools)
    ]);

    provinces = provincesData;
    districts = districtsData;
    schools = schoolsData;

    fillDepartments(departmentsData);
    clearMessage();
  } catch (err) {
    console.error("No se pudieron cargar los datos de la hoja de cálculo:", err);
    showMessage("No se pudieron cargar los datos del formulario. Recargue la página e intente nuevamente.");
    $("button[type=submit]").prop("disabled", true);
  }
}

async function getRangeValues(range) {
  const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?access_token=${apiKey}&key=${apiKey}`);

  if (!response.ok) {
    throw new Error(`La petición del rango "${range}" falló con estado ${response.status} ${response.statusText}`);
  }

  const data = await response.json();

  if (!Array.isArray(data.values)) {
    throw new Error(`La respuesta del rango "${range}" no contiene valores`);
  }

  return data.values;
}

function fillDepartments(departments){
  let selectDepartments = document.getElementById("departments");
  departments.forEach(item => {
    let option = document.createElement("option");
    option.text = item[1];
    option.value = item[1];
    selectDepartments.add(option);
  });
}

function fillProvinces(){
  const departmentSelected = $("select[name=departments]").val();
  let selectProvinces = document.getElementById("provinces");
  let selectDistricts = document.getElementById("districts");
  let selectSchools = document.getElementById("schools");

  selectProvinces.innerHTML = '<option value="">Lista desplegable</option>';
  selectDistricts.innerHTML = '<option value="">Lista desplegable</option>';
  selectSchools.innerHTML = '<option value="">Lista desplegable</option>';

  provinces.forEach(item => {
    if(item[1] === departmentSelected){
      let option = document.createElement("option");
      option.text = item[2];
      option.value = item[2];
      selectProvinces.add(option);
    }
  })
}

function fillDistricts(){
  const provinceSelected = $("select[name=provinces]").val();
  let selectDistricts = document.getElementById("districts");
  let selectSchools = document.getElementById("schools");

  selectDistricts.innerHTML = '<option value="">Lista desplegable</option>';
  selectSchools.innerHTML = '<option value="">Lista desplegable</option>';

  districts.forEach(item => {
    if(item[1] === provinceSelected){
      let option = document.createElement("option");
      option.text = item[2];
      option.value = item[2];
      selectDistricts.add(option);
    }
  })
}

function fillShools(){
  const districtSelected = $("select[name=districts]").val();
  let selectSchools = document.getElementById("schools");

  selectSchools.innerHTML = '<option value="">Lista desplegable</option>';

  schools.forEach(item => {
    if(item[1] === districtSelected){
      let option = document.createElement("option");
      option.text = item[2];
      option.value = item[3];
      selectSchools.add(option);
    }
  })
}
