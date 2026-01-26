// ==============================
// 📦 Load saved data from localStorage
// ==============================

// List of current habits (array)
let habits = JSON.parse(localStorage.getItem("habits")) || [];

// Record of completed days (object keyed by date)
let completedDays = JSON.parse(localStorage.getItem("completedDays")) || {};

// Best streak ever achieved
let bestStreak = parseInt(localStorage.getItem("bestStreak")) || 0;

// Date when the app was last opened
let lastOpenedDate = localStorage.getItem("lastOpenedDate") || "";

// Today's date key in yyyy-m-d format
const todayKey =
  (new Date()).getFullYear() + "-" +
  ((new Date()).getMonth() + 1) + "-" +
  (new Date()).getDate();

// Tracks which calendar day modal is currently open
let currentModalKey = "";

// Tracks which habit is being edited
let editingId = null;


// ==============================
// 🔄 Reset habits if a new day starts
// ==============================

function checkDayReset() {
  // If today is different from last opened date
  if (lastOpenedDate !== todayKey) {

    // Mark all habits as incomplete
    for (let i = 0; i < habits.length; i++) {
      habits[i].completed = false;
    }

    // Save reset habits and update last opened date
    localStorage.setItem("habits", JSON.stringify(habits));
    localStorage.setItem("lastOpenedDate", todayKey);
  }
}


// ==============================
// 📊 Update today's progress record
// ==============================

function updateTodayRecord() {

  // If no habits exist, remove today's record entirely
  if (habits.length === 0) {
    delete completedDays[todayKey];
  } else {

    // Count completed habits
    let done = 0;
    for (let i = 0; i < habits.length; i++) {
      if (habits[i].completed) done++;
    }

    // Calculate completion percentage
    const percent = Math.round((done / habits.length) * 100);

    // Preserve existing note if it exists
    let existingNote = "";
    if (completedDays[todayKey] && completedDays[todayKey].note) {
      existingNote = completedDays[todayKey].note;
    }

    // Save today's data (deep copy habits to preserve history)
    completedDays[todayKey] = {
      percent: percent,
      tasks: JSON.parse(JSON.stringify(habits)),
      note: existingNote
    };
  }

  // Save updated history and refresh stats
  localStorage.setItem("completedDays", JSON.stringify(completedDays));
  updateStats();
}


// ==============================
// 🧾 Render habit list and progress
// ==============================

function renderHabits() {
  const list = document.getElementById("habit-list");

  // Store previous progress (used for confetti trigger)
  const progressBar = document.getElementById("progress-fill");
  const previousPercent = parseFloat(progressBar.style.width) || 0;

  list.innerHTML = "";
  let doneCount = 0;

  habits.forEach(function (habit) {
    if (habit.completed) doneCount++;

    const item = document.createElement("div");

    // --------------------------
    // ✏️ Editing mode
    // --------------------------
    if (editingId === habit.id) {

      item.className = "habit-item editing";
      item.innerHTML =
        '<div class="edit-group">' +
        '<input type="text" class="edit-input" id="edit-name-' + habit.id + '" value="' + habit.name + '">' +
        '<div style="display: flex; gap: 10px; align-items: center;">' +
        '<label style="font-size: 14px; color: #666;">Tag:</label>' +
        '<select id="edit-tag-' + habit.id + '" class="edit-select" style="flex: 1;">' +
        '<option value="General" ' + (habit.tag === 'General' ? 'selected' : '') + '>General</option>' +
        '<option value="Health" ' + (habit.tag === 'Health' ? 'selected' : '') + '>Health</option>' +
        '<option value="Study" ' + (habit.tag === 'Study' ? 'selected' : '') + '>Study</option>' +
        '<option value="Work" ' + (habit.tag === 'Work' ? 'selected' : '') + '>Work</option>' +
        '</select>' +
        '</div>' +
        '<div class="edit-controls">' +
        '<button class="cancel-edit-btn">Cancel</button>' +
        '<button class="save-edit-btn">Save Changes</button>' +
        '</div>' +
        '</div>';

      // Cancel editing
      item.querySelector(".cancel-edit-btn").addEventListener("click", function () {
        editingId = null;
        renderHabits();
      });

      // Save edited habit
      item.querySelector(".save-edit-btn").addEventListener("click", function () {
        const newName = document.getElementById("edit-name-" + habit.id).value;
        const newTag = document.getElementById("edit-tag-" + habit.id).value;

        if (newName.trim() !== "") {
          habit.name = newName.trim();
          habit.tag = newTag;
          editingId = null;
          updateTodayRecord();
          saveAndRender();
        }
      });

    } else {

      // --------------------------
      // ✅ Normal display mode
      // --------------------------
      item.className = "habit-item" + (habit.completed ? " completed" : "");
      const tick = habit.completed ? '<span class="tick-icon">✓</span>' : '';

      item.innerHTML =
        '<input type="checkbox" class="habit-checkbox" ' + (habit.completed ? "checked" : "") + '> ' +
        '<span class="habit-info">' + habit.name + tick +
        ' <small class="tag-badge">' + (habit.tag || "Gen") + '</small></span>' +
        '<button class="delete-btn">Delete</button>';

      // Toggle completion
      item.querySelector("input").addEventListener("change", function (e) {
        habit.completed = e.target.checked;
        updateTodayRecord();
        saveAndRender();
      });

      // Enter edit mode
      item.querySelector(".habit-info").addEventListener("click", function () {
        editingId = habit.id;
        renderHabits();
      });

      // Delete habit
      item.querySelector(".delete-btn").addEventListener("click", function () {
        habits = habits.filter(function (h) { return h.id !== habit.id; });
        updateTodayRecord();
        saveAndRender();
      });
    }

    list.appendChild(item);
  });

  // Update progress bar
  const percent = habits.length > 0
    ? Math.round((doneCount / habits.length) * 100)
    : 0;

  progressBar.style.width = percent + "%";
  document.getElementById("progress-text").textContent =
    doneCount + "/" + habits.length + " Done";

  // Toggle UI elements
  document.getElementById("progress-container").classList.toggle("hidden", habits.length === 0);
  document.getElementById("all-done").classList.toggle("hidden", percent < 100 || habits.length === 0);

  // Update streak display
  document.getElementById("streak-count").textContent = calculateStreak();

  // 🎉 Confetti when hitting 100% for first time
  if (percent === 100 && previousPercent < 100 && habits.length > 0) {
    triggerConfetti();
  }

  renderCalendar();
}


// ==============================
// 🎉 Confetti animation
// ==============================

function triggerConfetti() {
  const colors = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#4caf50', '#ffeb3b', '#ff9800'];

  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + 'vw';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDuration = (Math.random() * 2 + 1) + 's';
    confetti.style.opacity = Math.random();

    document.body.appendChild(confetti);

    // Remove confetti after animation
    setTimeout(function () {
      confetti.remove();
    }, 3000);
  }
}


// ==============================
// 💾 Save habits & re-render
// ==============================

function saveAndRender() {
  localStorage.setItem("habits", JSON.stringify(habits));
  renderHabits();
}


// ==============================
// ⏱️ Pomodoro timer logic
// ==============================

let timerInterval;
let timeLeft = 25 * 60;
let isTimerRunning = false;

function updateTimerDisplay() {
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  document.getElementById("timer-display").textContent =
    (mins < 10 ? "0" + mins : mins) + ":" +
    (secs < 10 ? "0" + secs : secs);
}
// ==============================
// ▶️ Start the focus timer
// ==============================

document.getElementById("start-timer").addEventListener("click", function () {

  // Prevent multiple timers from running
  if (isTimerRunning) return;

  isTimerRunning = true;
  document.getElementById("timer-status").textContent = "Focusing...";

  // Countdown every second
  timerInterval = setInterval(function () {
    timeLeft--;
    updateTimerDisplay();

    // When time runs out
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      isTimerRunning = false;
      alert("Time is up!");

      // Reset timer to 25 minutes
      timeLeft = 25 * 60;
      updateTimerDisplay();
    }
  }, 1000);
});


// ==============================
// ⏸️ Pause the timer
// ==============================

document.getElementById("pause-timer").addEventListener("click", function () {
  clearInterval(timerInterval);
  isTimerRunning = false;
  document.getElementById("timer-status").textContent = "Paused";
});


// ==============================
// 🔄 Reset the timer
// ==============================

document.getElementById("reset-timer").addEventListener("click", function () {
  clearInterval(timerInterval);
  isTimerRunning = false;
  timeLeft = 25 * 60;
  updateTimerDisplay();
  document.getElementById("timer-status").textContent = "Ready?";
});


// ==============================
// 📈 Update statistics section
// ==============================

function updateStats() {

  let totalDone = 0;
  let percentSum = 0;
  let dayCount = 0;

  // Loop through all recorded days
  for (let key in completedDays) {
    const dayData = completedDays[key];

    percentSum += (dayData.percent || 0);
    dayCount++;

    // Count total completed tasks across all days
    (dayData.tasks || []).forEach(function (t) {
      if (t.completed) totalDone++;
    });
  }

  // Update UI stats
  document.getElementById("total-completed-alltime").textContent = totalDone;
  document.getElementById("avg-progress").textContent =
    (dayCount > 0 ? Math.round(percentSum / dayCount) : 0) + "%";

  // Update best streak if current streak is higher
  const currentStreak = calculateStreak();
  if (currentStreak > bestStreak) {
    bestStreak = currentStreak;
    localStorage.setItem("bestStreak", bestStreak);
  }

  document.getElementById("best-streak-display").textContent = bestStreak;
}


// ==============================
// 🔥 Calculate current streak
// ==============================

function calculateStreak() {

  let streak = 0;
  let d = new Date();

  // If today is not 100%, start checking from yesterday
  if (!completedDays[todayKey] || completedDays[todayKey].percent < 100) {
    d.setDate(d.getDate() - 1);
  }

  // Count consecutive full-completion days
  while (true) {
    const key =
      d.getFullYear() + "-" +
      (d.getMonth() + 1) + "-" +
      d.getDate();

    if (completedDays[key] && completedDays[key].percent === 100) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}


// ==============================
// 📤 Export history as CSV
// ==============================

document.getElementById("export-btn").addEventListener("click", function () {

  // CSV header row
  let csv = "Date,Habit Name,Tag,Status,Daily Progress %,Note\n";

  // Export days in chronological order
  Object.keys(completedDays).sort().forEach(function (date) {

    const dayData = completedDays[date];
    const note = (dayData.note || "").replace(/,/g, " ");

    (dayData.tasks || []).forEach(function (t) {
      csv +=
        date + "," +
        t.name + "," +
        (t.tag || "Gen") + "," +
        (t.completed ? "Done" : "Missed") + "," +
        dayData.percent + "%," +
        note + "\n";
    });
  });

  // Create and download CSV file
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'habit_report.csv';
  a.click();
});


// ==============================
// 🧹 Reset all history
// ==============================

document.getElementById("reset-history-btn").addEventListener("click", function () {
  if (confirm("Reset history?")) {
    completedDays = {};
    localStorage.setItem("completedDays", "{}");
    updateStats();
    renderCalendar();
  }
});


// ==============================
// ➕ Toggle add-habit form
// ==============================

document.querySelector(".add-btn").addEventListener("click", function () {
  document.getElementById("add-habit-form").classList.toggle("hidden");
});


// ==============================
// 💾 Save new habit
// ==============================

document.getElementById("save-habit-btn").addEventListener("click", function () {

  const nameInput = document.getElementById("new-habit-input");
  const name = nameInput.value.trim();

  // Validation: empty habit name
  if (!name) {

    // Show error animation
    nameInput.classList.add("input-error");

    // Remove error class after animation
    setTimeout(function () {
      nameInput.classList.remove("input-error");
    }, 400);

    return;
  }

  // Add new habit to list
  habits.push({
    id: Date.now(),
    name: name,
    completed: false,
    tag: document.getElementById("habit-tag").value
  });

  updateTodayRecord();
  saveAndRender();

  // Reset form
  nameInput.value = "";
  nameInput.classList.remove("input-error");
  document.getElementById("add-habit-form").classList.add("hidden");
});


// ==============================
// ✏️ Clear error when typing
// ==============================

document.getElementById("new-habit-input").addEventListener("input", function () {
  this.classList.remove("input-error");
});


// ==============================
// ❌ Close history modal & save note
// ==============================

document.getElementById("close-modal").addEventListener("click", function () {

  // Save note if modal has valid date
  if (currentModalKey && completedDays[currentModalKey]) {
    completedDays[currentModalKey].note =
      document.getElementById("daily-note").value;

    localStorage.setItem("completedDays", JSON.stringify(completedDays));
  }

  document.getElementById("history-modal").classList.add("hidden");
});


// ==============================
// 🗓️ Calendar rendering logic
// ==============================

let viewDate = new Date();

function renderCalendar() {
  const grid = document.getElementById("calendar-grid");
  grid.innerHTML = "";
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  document.getElementById("calendar-title").textContent =
    viewDate.toLocaleString("default", { month: "long", year: "numeric" });

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.className = "empty-cell";
    grid.appendChild(empty);
  }

  // --- LOGIC START: Find the oldest day in local storage ---
  const historyKeys = Object.keys(completedDays);
  let oldestDate = new Date();
  oldestDate.setHours(0, 0, 0, 0);

  if (historyKeys.length > 0) {
    historyKeys.sort(); // Keys are yyyy-m-d, sorting gives earliest
    const p = historyKeys[0].split("-");
    oldestDate = new Date(p[0], p[1] - 1, p[2]);
    oldestDate.setHours(0, 0, 0, 0);
  }
  const todayAtMidnight = new Date();
  todayAtMidnight.setHours(0, 0, 0, 0);
  // --- LOGIC END ---

  for (let day = 1; day <= totalDays; day++) {
    const cell = document.createElement("div");
    cell.textContent = day;
    cell.className = "calendar-day";

    const key = year + "-" + (month + 1) + "-" + day;
    const data = completedDays[key];
    const cellDate = new Date(year, month, day);
    cellDate.setHours(0, 0, 0, 0);

    // Check if day should be red: it's after oldest day, before today, and has no/zero data
    if (data) {
      if (data.percent === 100) cell.classList.add("done");
      else if (data.percent > 0) cell.classList.add("partial");
      else cell.classList.add("missed");
    } else if (cellDate < todayAtMidnight && cellDate >= oldestDate && habits.length > 0) {
      cell.classList.add("missed");
    }

    if (key === todayKey) cell.classList.add("today");

    cell.addEventListener("click", function () {
      currentModalKey = key;
      const hData = completedDays[key];
      document.getElementById("modal-date").textContent = day + "-" + (month + 1) + "-" + year;
      document.getElementById("daily-note").value = (hData && hData.note) ? hData.note : "";

      // Fallback to current habits if the day is 'missed' and has no historical data
      const tasksToShow = hData ? hData.tasks : (cellDate < todayAtMidnight && cellDate >= oldestDate ? habits : null);
      
      let historyHtml = "";
      if (tasksToShow) {
        tasksToShow.forEach(function (t) {
          const isDone = hData ? t.completed : false;
          const symbol = isDone ? "✓" : "✗";
          const color = isDone ? "#4caf50" : "#f44336";
          historyHtml += '<div class="history-row"><span>' + t.name + '</span><strong style="color:' + color + '">' + symbol + '</strong></div>';
        });
      }

      document.getElementById("modal-habit-list").innerHTML = historyHtml || "No habits recorded.";
      document.getElementById("history-modal").classList.remove("hidden");
    });

    grid.appendChild(cell);
  }

  // Padding for calendar grid
  const totalCellsUsedSoFar = firstDay + totalDays;
  const cellsNeededToFinishRow = (7 - (totalCellsUsedSoFar % 7)) % 7;
  for (let j = 0; j < cellsNeededToFinishRow; j++) {
    const endEmptyCell = document.createElement("div");
    endEmptyCell.className = "empty-cell";
    grid.appendChild(endEmptyCell);
  }
}


// ==============================
// ⏮️⏭️ Calendar navigation
// ==============================

document.getElementById("prev-month").addEventListener("click", function () {
  viewDate.setMonth(viewDate.getMonth() - 1);
  renderCalendar();
});

document.getElementById("next-month").addEventListener("click", function () {
  viewDate.setMonth(viewDate.getMonth() + 1);
  renderCalendar();
});


// ==============================
// 🚀 App initialization
// ==============================

checkDayReset();
renderHabits();
updateStats();
updateTimerDisplay();