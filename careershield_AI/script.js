document.addEventListener("DOMContentLoaded", () => {
  const BASE_READINESS = 25;
  const DAY_BONUS = 5;
  const STORAGE_KEY = "careershield_state_v1";

  // DOM Elements
  const completeButton = document.getElementById("completeButton");
  const resetButton = document.getElementById("resetButton");
  const message = document.getElementById("message");
  const readinessEl = document.getElementById("readiness");
  const progressBar = document.getElementById("progressBar");
  const taskList = document.getElementById("taskList");
  const taskCounter = document.getElementById("taskCounter");
  const streakCount = document.getElementById("streakCount");
  const addTaskForm = document.getElementById("addTaskForm");
  const newTaskInput = document.getElementById("newTaskInput");

  // Default Application State
  const defaultState = {
    isDayCompleted: false,
    streak: 1,
    tasks: [
      { text: "Understand full-stack architecture", done: false },
      { text: "Install development tools", done: false },
      { text: "Create your first project", done: false },
      { text: "Understand Git and GitHub", done: false }
    ]
  };

  let state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(defaultState);

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function calculateReadiness() {
    const totalTasks = state.tasks.length;
    const completedTasks = state.tasks.filter(t => t.done).length;
    // Tasks contribute up to 10% readiness; completing the day adds 5%
    const taskScore = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 10) : 0;
    const dayScore = state.isDayCompleted ? DAY_BONUS : 0;
    return Math.min(100, BASE_READINESS + taskScore + dayScore);
  }

  function render() {
    // 1. Render Tasks
    taskList.innerHTML = "";
    state.tasks.forEach((task, index) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <label class="task-item">
          <input type="checkbox" ${task.done ? "checked" : ""} data-index="${index}">
          <span>${escapeHTML(task.text)}</span>
        </label>
      `;
      taskList.appendChild(li);
    });

    // 2. Update Counters & Progress
    const completedCount = state.tasks.filter(t => t.done).length;
    taskCounter.textContent = `${completedCount} / ${state.tasks.length} Completed`;

    const currentReadiness = calculateReadiness();
    readinessEl.textContent = `${currentReadiness}%`;
    progressBar.style.width = `${currentReadiness}%`;
    streakCount.textContent = state.streak;

    // 3. Update Button State
    if (state.isDayCompleted) {
      completeButton.textContent = "Day 1 Completed ✓";
      completeButton.classList.add("completed");
    } else {
      completeButton.textContent = "Complete Day 1";
      completeButton.classList.remove("completed");
    }
  }

  // Prevent XSS when rendering user-added tasks
  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // Event: Toggle individual task checkbox
  taskList.addEventListener("change", (e) => {
    if (e.target.matches('input[type="checkbox"]')) {
      const idx = Number(e.target.dataset.index);
      state.tasks[idx].done = e.target.checked;
      saveState();
      render();
    }
  });

  // Event: Add new custom task
  addTaskForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = newTaskInput.value.trim();
    if (!text) return;

    state.tasks.push({ text, done: false });
    newTaskInput.value = "";
    saveState();
    render();
  });

  // Event: Complete Day 1
  completeButton.addEventListener("click", () => {
    if (!state.isDayCompleted) {
      state.isDayCompleted = true;
      state.streak += 1;
      // Automatically mark all tasks as done when day is completed
      state.tasks.forEach(t => (t.done = true));
      message.textContent = "Congratulations! Day 1 completed successfully.";
      saveState();
      render();
    } else {
      message.textContent = "You have already completed Day 1!";
    }
  });

  // Event: Reset Demo
  resetButton.addEventListener("click", () => {
    state = structuredClone(defaultState);
    message.textContent = "Progress reset to default.";
    saveState();
    render();
    setTimeout(() => (message.textContent = ""), 2500);
  });

  render();
});
