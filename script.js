
// Load saved students and attendance
let students = JSON.parse(localStorage.getItem("students")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || {};

// HTML elements
const studentName = document.getElementById("studentName");
const rollNumber = document.getElementById("rollNumber");
const addStudentBtn = document.getElementById("addStudentBtn");

const studentList = document.getElementById("studentList");
const attendanceList = document.getElementById("attendanceList");

const attendanceDate = document.getElementById("attendanceDate");
const monthPicker = document.getElementById("monthPicker");

const reportBody = document.getElementById("reportBody");
const message = document.getElementById("message");


// Set today's date
const today = new Date();

const todayString =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

attendanceDate.value = todayString;
monthPicker.value = todayString.substring(0, 7);


// Save data
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("attendance", JSON.stringify(attendance));
}


// ADD STUDENT
function addStudent() {

    const name = studentName.value.trim();
    const roll = rollNumber.value.trim();

    if (name === "" || roll === "") {
        message.textContent = "Please enter student name and roll number.";
        return;
    }

    const exists = students.some(
        student => student.roll.toLowerCase() === roll.toLowerCase()
    );

    if (exists) {
        message.textContent = "This roll number already exists!";
        return;
    }

    students.push({
        name: name,
        roll: roll
    });

    saveData();

    studentName.value = "";
    rollNumber.value = "";

    message.textContent = "Student added successfully!";

    displayStudents();
    displayAttendance();
    displayReport();
}


// DISPLAY STUDENT LIST
function displayStudents() {

    studentList.innerHTML = "";

    if (students.length === 0) {
        studentList.textContent = "No students added yet.";
        return;
    }

    students.forEach((student, index) => {

        const div = document.createElement("div");
        div.className = "student-row";

        const info = document.createElement("div");
        info.className = "student-info";

        const name = document.createElement("strong");
        name.textContent = (index + 1) + ". " + student.name;

        const roll = document.createElement("p");
        roll.textContent = "Roll Number: " + student.roll;

        info.appendChild(name);
        info.appendChild(roll);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete";

        deleteBtn.addEventListener("click", function() {
            deleteStudent(student.roll);
        });

        div.appendChild(info);
        div.appendChild(deleteBtn);

        studentList.appendChild(div);
    });
}


// MARK INDIVIDUAL ATTENDANCE
function setAttendance(roll, status) {

    const date = attendanceDate.value;

    if (!date) {
        alert("Please select a date.");
        return;
    }

    if (!attendance[date]) {
        attendance[date] = {};
    }

    // Only update the selected student's record
    attendance[date][roll] = status;

    saveData();

    displayAttendance();
    displayReport();
}


// DISPLAY DAILY ATTENDANCE
function displayAttendance() {

    attendanceList.innerHTML = "";

    if (students.length === 0) {
        attendanceList.textContent = "Please add students first.";
        return;
    }

    const date = attendanceDate.value;
    const dailyData = attendance[date] || {};

    students.forEach(student => {

        const status = dailyData[student.roll] || "Not Marked";

        const row = document.createElement("div");
        row.className = "student-row";

        const info = document.createElement("div");
        info.className = "student-info";

        const name = document.createElement("strong");
        name.textContent = student.name;

        const roll = document.createElement("p");
        roll.textContent = "Roll Number: " + student.roll;

        const currentStatus = document.createElement("p");
        currentStatus.textContent = "Status: " + status;

        info.appendChild(name);
        info.appendChild(roll);
        info.appendChild(currentStatus);

        const presentBtn = document.createElement("button");
        presentBtn.textContent = "Present";
        presentBtn.className = "present";

        const absentBtn = document.createElement("button");
        absentBtn.textContent = "Absent";
        absentBtn.className = "absent";

        if (status === "Present") {
            presentBtn.classList.add("selected");
        }

        if (status === "Absent") {
            absentBtn.classList.add("selected");
        }

        presentBtn.addEventListener("click", function() {
            setAttendance(student.roll, "Present");
        });

        absentBtn.addEventListener("click", function() {
            setAttendance(student.roll, "Absent");
        });

        row.appendChild(info);
        row.appendChild(presentBtn);
        row.appendChild(absentBtn);

        attendanceList.appendChild(row);
    });
}


// DELETE STUDENT
function deleteStudent(roll) {

    if (!confirm("Do you want to delete this student?")) {
        return;
    }

    students = students.filter(student => student.roll !== roll);

    Object.keys(attendance).forEach(date => {
        delete attendance[date][roll];

        if (Object.keys(attendance[date]).length === 0) {
            delete attendance[date];
        }
    });

    saveData();

    displayStudents();
    displayAttendance();
    displayReport();
}


// MONTHLY ATTENDANCE REPORT
function displayReport() {

    reportBody.innerHTML = "";

    const selectedMonth = monthPicker.value;

    if (!selectedMonth) return;

    students.forEach(student => {

        let present = 0;
        let absent = 0;

        Object.keys(attendance).forEach(date => {

            if (date.startsWith(selectedMonth)) {

                const status = attendance[date][student.roll];

                if (status === "Present") {
                    present++;
                }

                if (status === "Absent") {
                    absent++;
                }
            }
        });

        const total = present + absent;

        const percentage = total > 0
            ? (present / total) * 100
            : 0;

        const row = document.createElement("tr");

        const values = [
            student.roll,
            student.name,
            present,
            absent,
            percentage.toFixed(2) + "%"
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        reportBody.appendChild(row);
    });
}


// BUTTON EVENTS
addStudentBtn.addEventListener("click", addStudent);

attendanceDate.addEventListener("change", displayAttendance);

monthPicker.addEventListener("change", displayReport);


// INITIAL DISPLAY
displayStudents();
displayAttendance();
displayReport();
