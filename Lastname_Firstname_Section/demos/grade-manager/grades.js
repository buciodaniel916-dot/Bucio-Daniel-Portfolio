/* JavaScript Lab Exercise: Array Manipulation
   Student Grade Management System
   FULL NAME: Your Full Name Here
*/

// ---------- Initial array (given in the lab) ----------
let grades = [85, 92, 78, 88, 95];

// ---------- Output helper ----------
// Prints to the browser console AND to the matching <pre id="task1"> ... <pre id="task5">
// on index.html (if the page is open). Also works when run with Node.js.
function print(taskId, text) {
  console.log(text);
  if (typeof document !== "undefined") {
    const box = document.getElementById(taskId);
    if (box) {
      box.textContent += text + "\n";
    }
  }
}

// ======================================================
// Task 1: Display the Grades
// ======================================================
function task1() {
  print("task1", "Grades (with index):");
  for (let i = 0; i < grades.length; i++) {
    print("task1", "  Index " + i + ": " + grades[i]);
  }
  print("task1", "Total number of grades: " + grades.length);
}

// ======================================================
// Task 2: Add and Remove Grades
// ======================================================
function task2() {
  print("task2", "Original array: [" + grades.join(", ") + "]");

  // push(): adds 90 to the END of the array
  grades.push(90);
  print("task2", "After push(90):       [" + grades.join(", ") + "]");

  // pop(): removes the LAST element (the 90 we just added)
  const removed = grades.pop();
  print("task2", "After pop() (removed " + removed + "): [" + grades.join(", ") + "]");

  // splice(index, deleteCount, item): inserts 80 at index 2, deleting nothing
  grades.splice(2, 0, 80);
  print("task2", "After splice(2, 0, 80): [" + grades.join(", ") + "]");
}

// ======================================================
// Task 3: Sort and Filter Grades
// ======================================================
function task3() {
  // sort() changes the array it is called on, so a copy ([...grades]) is sorted
  // to keep the original order of `grades` intact for the other tasks.
  // (a, b) => a - b is the numeric comparison function (default sort() is alphabetical!)
  const ascending = [...grades].sort((a, b) => a - b);
  print("task3", "Lowest to highest: [" + ascending.join(", ") + "]");

  // filter(): keeps only the grades that pass the test (>= 85)
  const highGrades = grades.filter((grade) => grade >= 85);
  print("task3", "Grades >= 85:      [" + highGrades.join(", ") + "]");

  const descending = [...grades].sort((a, b) => b - a);
  print("task3", "Descending order:  [" + descending.join(", ") + "]");
}

// ======================================================
// Task 4: Calculate Grade Statistics
// ======================================================
function task4() {
  // reduce(): adds every grade into one running total (starting at 0)
  const sum = grades.reduce((total, grade) => total + grade, 0);
  const average = sum / grades.length;
  const highest = Math.max(...grades);
  const lowest = Math.min(...grades);

  print("task4", "Sum:           " + sum);
  print("task4", "Average:       " + average.toFixed(2));
  print("task4", "Highest grade: " + highest);
  print("task4", "Lowest grade:  " + lowest);
}

// ======================================================
// Task 5: Convert Grades to Remarks
// ======================================================
function getRemark(grade) {
  if (grade >= 90) {
    return "Excellent";
  } else if (grade >= 85) {
    return "Very Good";
  } else if (grade >= 80) {
    return "Good";
  } else if (grade >= 75) {
    return "Passed";
  } else {
    return "Failed";
  }
}

function task5() {
  // map(): builds a NEW array (one remark per grade); `grades` is not modified
  const remarks = grades.map((grade) => getRemark(grade));

  for (let i = 0; i < grades.length; i++) {
    print("task5", grades[i] + " -> " + remarks[i]);
  }
  print("task5", "Remarks array: [" + remarks.join(", ") + "]");
  print("task5", "Original grades unchanged: [" + grades.join(", ") + "]");
}

// ---------- Run all tasks in order ----------
task1();
task2();
task3();
task4();
task5();
