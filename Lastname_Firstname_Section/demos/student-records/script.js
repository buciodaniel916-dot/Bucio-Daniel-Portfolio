/* Student Records Viewer - script
   FULL NAME: Your Full Name Here
   Uses fetch(), .filter(), .sort() and DOM manipulation (vanilla JavaScript only).
   Challenge activity included: pagination (5 students per page).
*/

// ---------- Variables ----------
const PAGE_SIZE = 5;

let students = [];   // the ORIGINAL records loaded from the JSON file (never modified)
let currentPage = 1;

const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const programFilter = document.getElementById("programFilter");
const yearFilter = document.getElementById("yearFilter");
const resetButton = document.getElementById("resetButton");
const tableBody = document.getElementById("studentTableBody");
const recordCount = document.getElementById("recordCount");
const message = document.getElementById("message");
const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");
const pageInfo = document.getElementById("pageInfo");

// ---------- Step 1: Load the data ----------
// Makes sure every record has the same property names and types, so the rest of
// the program works even if the JSON uses slightly different key names
// (e.g. first_name, "First Name", course, year ...).
function normalizeStudent(raw) {
  const clean = {};
  Object.keys(raw).forEach(function (key) {
    clean[key.toLowerCase().replace(/[^a-z]/g, "")] = raw[key];
  });

  const first = clean.firstname ?? clean.first ?? clean.fname ?? "";
  const middle = clean.middleinitial ?? clean.middlename ?? clean.mi ?? clean.middle ?? "";
  const last = clean.lastname ?? clean.last ?? clean.surname ?? clean.lname ?? "";
  const program = clean.program ?? clean.course ?? "";
  const year = clean.yearlevel ?? clean.year ?? clean.yearlvl ?? 0;

  return {
    firstName: String(first).trim(),
    middleInitial: String(middle).trim(),
    lastName: String(last).trim(),
    program: String(program).trim(),
    yearLevel: Number(String(year).replace(/\D/g, ""))
  };
}

async function loadStudents() {
  try {
    const response = await fetch("students_25.json");
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }

    const data = await response.json();
    const list = Array.isArray(data) ? data : Object.values(data).find(Array.isArray);
    if (!list) {
      throw new Error("The JSON file does not contain a list of students.");
    }

    students = list.map(normalizeStudent);
    updateTable();
  } catch (error) {
    showLoadError(error);
  }
}

function showLoadError(error) {
  console.error("Could not load students_25.json:", error);
  recordCount.textContent = "Showing 0 records";
  message.textContent =
    "Could not load students_25.json. Make sure the file is in the same folder and run " +
    "the page with a local server (for example, the VS Code Live Server extension).";
  message.className = "message error";
  message.hidden = false;
  prevButton.disabled = true;
  nextButton.disabled = true;
}

// ---------- Step 2: Render the table ----------
function renderTable(records) {
  tableBody.innerHTML = "";                       // 1. clear the existing table body

  records.forEach(function (student) {            // 2. go through the supplied records
    const row = document.createElement("tr");     // 3. create a row for each student

    const values = [                              // 4. insert the values into the cells
      student.firstName,
      student.middleInitial,
      student.lastName,
      student.program,
      student.yearLevel
    ];
    values.forEach(function (value) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    tableBody.appendChild(row);
  });
}

function updateRecordCount(total, start, shown) {  // 5. update the displayed record count
  const label = total === 1 ? " record" : " records";
  if (total === 0) {
    recordCount.textContent = "Showing 0 records";
  } else if (shown === 1) {
    recordCount.textContent = "Showing " + (start + 1) + " of " + total + label;
  } else {
    recordCount.textContent =
      "Showing " + (start + 1) + "\u2013" + (start + shown) + " of " + total + label;
  }
}

// ---------- Step 3: Search and filters ----------
function getFilteredRecords() {
  const query = searchInput.value.trim().toLowerCase();   // case-insensitive search
  const program = programFilter.value;
  const year = yearFilter.value;

  return students.filter(function (student) {
    const searchableValues = [
      student.firstName,
      student.middleInitial,
      student.lastName,
      student.program,
      student.firstName + " " + student.lastName,
      student.firstName + " " + student.middleInitial + " " + student.lastName
    ];

    const matchesSearch =
      query === "" ||
      searchableValues.some(function (value) {
        return value.toLowerCase().includes(query);
      });

    const matchesProgram =
      program === "all" || student.program.toUpperCase() === program;

    const matchesYear = year === "all" || student.yearLevel === Number(year);

    return matchesSearch && matchesProgram && matchesYear;
  });
}

// ---------- Step 4: Sorting ----------
function getSortedRecords(records) {
  const sorted = [...records];   // sort a COPY so the original array is never changed

  switch (sortSelect.value) {
    case "first-asc":
      sorted.sort((a, b) => a.firstName.localeCompare(b.firstName));
      break;
    case "first-desc":
      sorted.sort((a, b) => b.firstName.localeCompare(a.firstName));
      break;
    case "last-asc":
      sorted.sort((a, b) => a.lastName.localeCompare(b.lastName));
      break;
    case "last-desc":
      sorted.sort((a, b) => b.lastName.localeCompare(a.lastName));
      break;
    case "year-asc":
      sorted.sort((a, b) => a.yearLevel - b.yearLevel);   // numeric, not alphabetical
      break;
    case "year-desc":
      sorted.sort((a, b) => b.yearLevel - a.yearLevel);
      break;
    default:
      break;   // "Default order" keeps the order from the JSON file
  }

  return sorted;
}

// ---------- Step 5: Update the interface ----------
function updateTable() {
  const filtered = getFilteredRecords();       // search + filters first
  const sorted = getSortedRecords(filtered);   // then sort the result

  // Pagination: 5 students per page
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  if (currentPage > totalPages) {
    currentPage = totalPages;
  }
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageRecords = sorted.slice(start, start + PAGE_SIZE);

  renderTable(pageRecords);
  updateRecordCount(sorted.length, start, pageRecords.length);

  if (sorted.length === 0) {
    message.textContent = "No matching records found.";
    message.className = "message";
    message.hidden = false;
  } else {
    message.hidden = true;
  }

  pageInfo.textContent = "Page " + currentPage + " of " + totalPages;
  prevButton.disabled = currentPage <= 1;
  nextButton.disabled = currentPage >= totalPages;
}

// Any change to search, sort or filters goes back to page 1
function handleControlChange() {
  currentPage = 1;
  updateTable();
}

function resetAll() {
  searchInput.value = "";
  sortSelect.value = "default";
  programFilter.value = "all";
  yearFilter.value = "all";
  currentPage = 1;
  updateTable();
}

// ---------- Event listeners ----------
searchInput.addEventListener("input", handleControlChange);
sortSelect.addEventListener("change", handleControlChange);
programFilter.addEventListener("change", handleControlChange);
yearFilter.addEventListener("change", handleControlChange);
resetButton.addEventListener("click", resetAll);

prevButton.addEventListener("click", function () {
  if (currentPage > 1) {
    currentPage--;
    updateTable();
  }
});

nextButton.addEventListener("click", function () {
  currentPage++;       // updateTable() keeps this within the last page
  updateTable();
});

// ---------- Start ----------
loadStudents();
