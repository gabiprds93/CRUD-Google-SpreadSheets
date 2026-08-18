const config = window.APP_CONFIG || {};
const script_url = config.scriptUrl;
const spreadsheetId = config.spreadsheetId;
const apiKey = config.apiKey;
let provinces = [];
let districts = [];
let schools = [];

$(document).ready(function() {
  $("#female").attr('checked', true);
  $("#4to").attr('checked', true);
  fillFirstSelect();
  getProvinces();
  getDistricts();
  getSchools();
});

function sheetValuesUrl(range) {
  return `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}` +
    `/values/${encodeURIComponent(range)}?key=${encodeURIComponent(apiKey)}`;
}

// Make an AJAX call to Google Script
function insertValue(event) {
  event.preventDefault();

  const data = {};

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

  const params = new URLSearchParams();
  Object.keys(data).forEach(key => params.set(key, data[key] == null ? '' : data[key]));
  params.set('action', 'insert');

  fetch(`${script_url}?${params.toString()}`, {
    method: 'GET',
    mode: 'no-cors'
  }).catch(err => {
    console.log(err);
  }).then(() => {
    window.location.href = '/CRUD-Google-SpreadSheets/thanksPage.html';
  });
}

async function fillFirstSelect(){
  const departments =  await getDepartments();
  fillDepartments(departments);
}

function getDepartments(){
  const range = 'DEPARTAMENTOS!A2:Z100';

  return fetch(sheetValuesUrl(range))
  .then((response) => {
    return response.json()
  }).then((data) => {
    return departments = data.values
  }).catch(err => {
    console.log(err);
  })
}

function getProvinces(){
  const range = 'PROVINCIAS!A2:Z200';

  fetch(sheetValuesUrl(range))
  .then((response) => {
    return response.json()
  }).then((data) => {
    provinces = data.values
  }).catch(err => {
    console.log(err);
  })
}

function getDistricts(){
  const range = 'DISTRITOS!A2:Z1800';

  fetch(sheetValuesUrl(range))
  .then((response) => {
    return response.json()
  }).then((data) => {
    districts = data.values
  }).catch(err => {
    console.log(err);
  })
}

function getSchools(){
  const range = 'COLEGIOS!A2:Z28600';

  fetch(sheetValuesUrl(range))
  .then((response) => {
    return response.json()
  }).then((data) => {
    schools = data.values
  }).catch(err => {
    console.log(err);
  })
}

function fillDepartments(departments){
  let selectDepartments = document.getElementById("departments");
  if(departments){
    departments.forEach(item => {
      let option = document.createElement("option");
      option.text = item[1];
      option.value = item[1];
      selectDepartments.add(option);
    });
  }
}

function fillProvinces(){
  const departmentSelected = $("select[name=departments]").val();
  let selectProvinces = document.getElementById("provinces");
  let selectDistricts = document.getElementById("districts");
  let selectSchools = document.getElementById("schools");

  selectProvinces.innerHTML = '<option value="">Lista desplegable</option>';
  selectDistricts.innerHTML = '<option value="">Lista desplegable</option>';
  selectSchools.innerHTML = '<option value="">Lista desplegable</option>';

  if(provinces){
    provinces.forEach(item => {
      if(item[1] === departmentSelected){
        let option = document.createElement("option");
        option.text = item[2];
        option.value = item[2];
        selectProvinces.add(option);
      }
    })
  }
}

function fillDistricts(){
  const provinceSelected = $("select[name=provinces]").val();
  let selectDistricts = document.getElementById("districts");
  let selectSchools = document.getElementById("schools");

  selectDistricts.innerHTML = '<option value="">Lista desplegable</option>';
  selectSchools.innerHTML = '<option value="">Lista desplegable</option>';

  if(districts){
    districts.forEach(item => {
      if(item[1] === provinceSelected){
        let option = document.createElement("option");
        option.text = item[2];
        option.value = item[2];
        selectDistricts.add(option);
      }
    })
  }
}

function fillShools(){
  const districtSelected = $("select[name=districts]").val();
  let selectSchools = document.getElementById("schools");

  selectSchools.innerHTML = '<option value="">Lista desplegable</option>';

  if(schools){
    schools.forEach(item => {
      if(item[1] === districtSelected){
        let option = document.createElement("option");
        option.text = item[2];
        option.value = item[3];
        selectSchools.add(option);
      }
    })
  }
}