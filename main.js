let script_url = "https://script.google.com/macros/s/AKfycbwb7sMr9uweR-7d2jxzCYvXMtEBYDuwkG7UQiRlExNeKEttgpJg/exec";
const spreadsheetId = '1CzuQjA9sxFsENY0_ahL6Uf3Lg08NLqueLOvtpS6qqd0';
const apiKey = 'AIzaSyAisKX0e_9w72XfhRtSIyJA75RvDSTkHgk';

const PLACEHOLDER_OPTION = '<option value="">Lista desplegable</option>';

const SHEET_RANGES = {
  departments: 'DEPARTAMENTOS!A2:Z100',
  provinces: 'PROVINCIAS!A2:Z200',
  districts: 'DISTRITOS!A2:Z1800',
  schools: 'COLEGIOS!A2:Z28600'
};

let provinces = [];
let districts = [];
let schools = [];

$(document).ready(function() {
  $("#female").attr('checked', true);
  $("#4to").attr('checked', true);
  loadSheets();
});

// Reads a range of the spreadsheet and returns its rows.
function fetchSheetRows(range) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?access_token=${apiKey}&key=${apiKey}`;

  return fetch(url)
    .then((response) => response.json())
    .then((data) => data.values || [])
    .catch((err) => {
      console.log(err);
      return [];
    });
}

async function loadSheets() {
  fillSelect('departments', await fetchSheetRows(SHEET_RANGES.departments), { textIndex: 1, valueIndex: 1 });

  fetchSheetRows(SHEET_RANGES.provinces).then((rows) => { provinces = rows; });
  fetchSheetRows(SHEET_RANGES.districts).then((rows) => { districts = rows; });
  fetchSheetRows(SHEET_RANGES.schools).then((rows) => { schools = rows; });
}

// Resets the given selects back to their placeholder option.
function resetSelects(...selectIds) {
  selectIds.forEach((id) => {
    document.getElementById(id).innerHTML = PLACEHOLDER_OPTION;
  });
}

// Appends one option per row, optionally keeping only the rows matching a column.
function fillSelect(selectId, rows, { textIndex, valueIndex, filterIndex, filterValue }) {
  const select = document.getElementById(selectId);
  if (!rows) return;

  rows.forEach((row) => {
    if (filterIndex !== undefined && row[filterIndex] !== filterValue) return;

    const option = document.createElement("option");
    option.text = row[textIndex];
    option.value = row[valueIndex];
    select.add(option);
  });
}

function buildUrl(baseUrl, params) {
  return `${baseUrl}?${new URLSearchParams(params).toString()}`;
}

// Make an AJAX call to Google Script
function insertValue(event) {
  const data = {
    lastNameTutor: $("#lastNameTutor").val(),
    nameTutor: $("#nameTutor").val(),
    dniTutor: $("#dniTutor").val(),
    cellphoneTutor: $("#cellphoneTutor").val(),
    lastNameStudent: $("#lastNameStudent").val(),
    mothersLastNameStudent: $("#mothersLastNameStudent").val(),
    nameStudent: $("#nameStudent").val(),
    dniStudent: $("#dniStudent").val(),
    genderStudent: $('input:radio[name=genderStudent]:checked').val(),
    gradeStudent: $('input:radio[name=gradeStudent]:checked').val(),
    sectionStudent: $("#sectionStudent").val(),
    department: $("select[name=departments]").val(),
    province: $("select[name=provinces]").val(),
    district: $("select[name=districts]").val(),
    school: $("select[name=schools] option:selected").text(),
    schoolId: $("select[name=schools]").val(),
    action: 'insert'
  };

  jQuery.ajax({
    crossDomain: true,
    url: buildUrl(script_url, data),
    method: "GET",
    dataType: "jsonp"
  });
  window.location.href = '/CRUD-Google-SpreadSheets/thanksPage.html';
  event.preventDefault();
}

function fillProvinces() {
  resetSelects('provinces', 'districts', 'schools');
  fillSelect('provinces', provinces, {
    textIndex: 2,
    valueIndex: 2,
    filterIndex: 1,
    filterValue: $("select[name=departments]").val()
  });
}

function fillDistricts() {
  resetSelects('districts', 'schools');
  fillSelect('districts', districts, {
    textIndex: 2,
    valueIndex: 2,
    filterIndex: 1,
    filterValue: $("select[name=provinces]").val()
  });
}

function fillShools() {
  resetSelects('schools');
  fillSelect('schools', schools, {
    textIndex: 2,
    valueIndex: 3,
    filterIndex: 1,
    filterValue: $("select[name=districts]").val()
  });
}
