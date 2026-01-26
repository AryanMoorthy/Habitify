# 🌟 Habitify — Smart Habit Tracking Web App

Habitify is a modern, interactive habit-tracking web application built to help users develop consistency, stay productive, and reflect on their daily progress.  
The application runs **entirely on the client side** using browser storage and requires **no backend or database**.

---

## 🌐 Live Demo

Check out the live app here: [Habitify](https://aryanmoorthy.github.io/Habitify/)

---


## 📌 Project Overview

Habitify allows users to:
- Create and manage daily habits
- Track completion progress visually
- Maintain streaks for motivation
- Use a built-in focus (Pomodoro) timer
- View historical performance through a calendar
- Export habit data for external use

This project was developed as part of the **Web Dev II – Final Project (Batch 2029)**.

---

## 🚀 Features

### ✅ Habit Management
- Add, edit, and delete habits
- Inline editing without page reload
- Categorize habits (General, Health, Study, Work)
- Custom animated checkbox UI

### 📊 Insights Dashboard
- Total habits completed (all-time)
- Best streak achieved
- Average daily progress percentage
- Auto-updates from stored historical data

### 🔥 Streak Tracking
- Calculates consecutive 100% completion days
- Tracks best streak across sessions
- Updates dynamically as habits change

### 📈 Daily Progress Visualization
- Animated progress bar
- Displays completed vs total habits
- 🎉 Confetti celebration on full completion

### ⏱️ Focus Timer (Pomodoro)
- 25-minute focus session
- Start, pause, and reset functionality
- Live status feedback

### 🗓️ Calendar View
- Monthly calendar with color-coded days:
  - 🟢 Completed
  - 🟡 Partially completed
  - 🔴 Missed
- Click any date to view habit history
- Supports daily reflection notes

### 📤 Data Tools
- Export habit history as a CSV file
- Reset all stored data with confirmation

### 💾 Persistent Storage
- Uses browser `localStorage` to save:
  - Habits
  - Daily completion data
  - Streaks
  - Reflection notes

### 📱 Responsive Design
- Works seamlessly on:
  - Desktop
  - Tablets
  - Mobile devices
- Media queries ensure layout adaptability

---

## 🛠️ Technologies Used

- **HTML5** — Semantic structure
- **CSS3** — Styling, animations, gradients, responsiveness
- **Vanilla JavaScript** — Logic, DOM manipulation, state handling
- **localStorage API** — Client-side persistence

_No frameworks or external libraries were used._

---

## 📂 Project Structure

```text
Habitify/
│
├── index.html      # Main HTML structure
├── style.css       # Styling, animations, and responsiveness
├── script.js       # Application logic and state management
├── favicon.avif    # Browser tab icon
└── README.md       # Project documentation
```

---

## ⚙️ How the Application Works

1. Habits are stored in `localStorage`
2. Each day generates a progress record
3. Completion percentages are calculated dynamically
4. Streak logic checks consecutive full-completion days
5. Calendar visually represents stored history
6. All updates occur without page reloads

---

## ▶️ How to Run the Project

1. Download or clone the repository
2. Open `index.html` in any modern web browser
3. Start adding habits — no setup required

---

## 🎓 Learning Outcomes

This project demonstrates:
- DOM manipulation using JavaScript
- State management without frameworks
- Responsive UI design
- Client-side data persistence
- Modular and readable code structure
- Event-driven programming

---

## 🔮 Future Enhancements

- User authentication
- Cloud database integration
- Habit reminders & notifications
- Theme switching (dark/light mode)
- Advanced analytics and charts

---

✨ *Build habits. Track progress. Stay consistent.*  
Habitify turns discipline into a daily habit.
