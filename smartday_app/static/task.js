// get main elements
const dropdown = document.getElementById("menuDropdown");
const addBtn = document.getElementById("addMenuBtn");
const contentArea = document.getElementById("contentArea");

// counters
let taskCount = 1;
let routineCount = 1;

// show selected container
function showSelectedContainer() {
  const selectedValue = dropdown.value;

  // hide all
  document.querySelectorAll("#contentArea > div").forEach(div => {
    div.style.display = "none";
  });

  // show selected
  const selectedContainer = document.getElementById(`${selectedValue}Container`);
  if (selectedContainer) selectedContainer.style.display = "block";
}

// dropdown change
dropdown.addEventListener("change", showSelectedContainer);

// add menu button click
addBtn.addEventListener("click", () => {
  const selectedValue = dropdown.value;

  let newName = "";
  let valueName = "";

  // if task selected
  if (selectedValue.startsWith("task")) {
    taskCount++;
    newName = `Task ${taskCount}`;
    valueName = `task${taskCount}`;
    createTaskContainer(valueName, newName);
  } 
  // if routine selected
  else if (selectedValue.startsWith("routine")) {
    routineCount++;
    newName = `Routine ${routineCount}`;
    valueName = `routine${routineCount}`;
    createRoutineContainer(valueName, newName);
  } 
  // nothing selected
  else {
    alert("Please select Task or Routine first!");
    return;
  }

  // add to dropdown
  const newOption = document.createElement("option");
  newOption.value = valueName;
  newOption.textContent = newName;
  dropdown.appendChild(newOption);

  // switch to new container
  dropdown.value = valueName;
  showSelectedContainer();
});

// create new task container
function createTaskContainer(id, title) {
  const container = document.createElement("div");
  container.id = `${id}Container`;
  container.classList.add("taskContainer");
  container.style.display = "none";

  // build html
  container.innerHTML = `
    <h2>${title}</h2>
    <div class="task-input">
      <input type="text" placeholder="Enter your task..." class="taskInput" />
      <button class="addTaskBtn">+</button>
    </div>
    <div class="filter-container">
      <button class="filter-btn active" data-filter="all">All (<span class="count-all">0</span>)</button>
      <button class="filter-btn" data-filter="active">Active (<span class="count-active">0</span>)</button>
      <button class="filter-btn" data-filter="completed">Completed (<span class="count-completed">0</span>)</button>
    </div>
    <ul class="taskList"></ul>
  `;

  contentArea.appendChild(container);

  // setup buttons
  setupTaskListeners(container);
}

// create new routine container
function createRoutineContainer(id, title) {
  const container = document.createElement("div");
  container.id = `${id}Container`;
  container.classList.add("routineContainer");
  container.style.display = "none";
  
  // build html
  container.innerHTML = `
    <h2>${title}</h2>
    <div class="task-input">
      <input type="time" class="routineTime" value="07:00" />
      <input type="text" placeholder="What's your routine?" class="routineInput" />
      <button class="addRoutineBtn">+</button>
    </div>
    <div class="filter-container">
      <button class="filter-btn active" data-filter="all">All (<span class="count-all">0</span>)</button>
      <button class="filter-btn" data-filter="active">Active (<span class="count-active">0</span>)</button>
      <button class="filter-btn" data-filter="completed">Completed (<span class="count-completed">0</span>)</button>
    </div>
    <ul class="routineList"></ul>
  `;
  
  contentArea.appendChild(container);
  
  // setup buttons
  setupRoutineListeners(container);
}

// setup task functionality
function setupTaskListeners(container) {
  // get elements
  const addTaskBtn = container.querySelector(".addTaskBtn");
  const taskInput = container.querySelector(".taskInput");
  const taskList = container.querySelector(".taskList");
  const filterBtns = container.querySelectorAll(".filter-btn");
  const countAll = container.querySelector(".count-all");
  const countActive = container.querySelector(".count-active");
  const countCompleted = container.querySelector(".count-completed");

  let currentFilter = "all";

  // update counts
  function updateCounts() {
    const allTasks = taskList.querySelectorAll("li");
    const activeTasks = taskList.querySelectorAll("li:not(.completed-task)");
    const completedTasks = taskList.querySelectorAll("li.completed-task");

    countAll.textContent = allTasks.length;
    countActive.textContent = activeTasks.length;
    countCompleted.textContent = completedTasks.length;
  }

  // filter tasks
  function filterTasks() {
    const allTasks = taskList.querySelectorAll("li");

    allTasks.forEach(task => {
      const isCompleted = task.classList.contains("completed-task");

      if (currentFilter === "all") {
        task.style.display = "flex";
      } else if (currentFilter === "active") {
        task.style.display = isCompleted ? "none" : "flex";
      } else if (currentFilter === "completed") {
        task.style.display = isCompleted ? "flex" : "none";
      }
    });
  }

  // filter button clicks
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      filterTasks();
    });
  });

  // add task function
  function addTask() {
    const text = taskInput.value.trim();
    if (text === "") return;

    // create list item
    const li = document.createElement("li");

    // checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("task-checkbox");

    // task text
    const span = document.createElement("span");
    span.textContent = text;

    // delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "🗑️";
    deleteBtn.classList.add("delete-btn");

    // checkbox toggle line-through
    checkbox.addEventListener("change", () => {
      span.classList.toggle("checked", checkbox.checked);
      li.classList.toggle("completed-task", checkbox.checked);
      updateCounts();
      filterTasks();
    });

    // delete task
    deleteBtn.addEventListener("click", () => {
      li.remove();
      updateCounts();
    });

    // add to list
    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);

    // clear input
    taskInput.value = "";

    // update counts
    updateCounts();
    filterTasks();
  }

  // button click
  addTaskBtn.addEventListener("click", addTask);
  
  // enter key
  taskInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addTask();
  });

  // initial count
  updateCounts();
}

// setup routine functionality
function setupRoutineListeners(container) {
  // get elements
  const addRoutineBtn = container.querySelector(".addRoutineBtn");
  const routineTime = container.querySelector(".routineTime");
  const routineInput = container.querySelector(".routineInput");
  const routineList = container.querySelector(".routineList");
  const filterBtns = container.querySelectorAll(".filter-btn");
  const countAll = container.querySelector(".count-all");
  const countActive = container.querySelector(".count-active");
  const countCompleted = container.querySelector(".count-completed");

  let currentFilter = "all";

  // update counts
  function updateCounts() {
    const allRoutines = routineList.querySelectorAll("li");
    const activeRoutines = routineList.querySelectorAll("li:not(.completed-task)");
    const completedRoutines = routineList.querySelectorAll("li.completed-task");

    countAll.textContent = allRoutines.length;
    countActive.textContent = activeRoutines.length;
    countCompleted.textContent = completedRoutines.length;
  }

  // filter routines
  function filterRoutines() {
    const allRoutines = routineList.querySelectorAll("li");

    allRoutines.forEach(routine => {
      const isCompleted = routine.classList.contains("completed-task");

      if (currentFilter === "all") {
        routine.style.display = "flex";
      } else if (currentFilter === "active") {
        routine.style.display = isCompleted ? "none" : "flex";
      } else if (currentFilter === "completed") {
        routine.style.display = isCompleted ? "flex" : "none";
      }
    });
  }

  // filter button clicks
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      filterRoutines();
    });
  });

  // add routine function
  function addRoutine() {
    const text = routineInput.value.trim();
    const time = routineTime.value;
    if (text === "") return;

    // create list item
    const li = document.createElement("li");

    // checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("task-checkbox");

    // time display
    const timeSpan = document.createElement("span");
    timeSpan.classList.add("routine-time");
    timeSpan.textContent = time;

    // routine text
    const span = document.createElement("span");
    span.classList.add("routine-text");
    span.textContent = text;

    // delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "🗑️";
    deleteBtn.classList.add("delete-btn");

    // checkbox toggle line-through
    checkbox.addEventListener("change", () => {
      span.classList.toggle("checked", checkbox.checked);
      timeSpan.classList.toggle("checked", checkbox.checked);
      li.classList.toggle("completed-task", checkbox.checked);
      updateCounts();
      filterRoutines();
    });

    // delete routine
    deleteBtn.addEventListener("click", () => {
      li.remove();
      updateCounts();
    });

    // add to list
    li.appendChild(checkbox);
    li.appendChild(timeSpan);
    li.appendChild(span);
    li.appendChild(deleteBtn);
    routineList.appendChild(li);

    // clear input
    routineInput.value = "";

    // update counts
    updateCounts();
    filterRoutines();
  }

  // button click
  addRoutineBtn.addEventListener("click", addRoutine);
  
  // enter key
  routineInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addRoutine();
  });

  // initial count
  updateCounts();
}

// setup task 1 and routine 1 on load
document.addEventListener("DOMContentLoaded", () => {
  const task1Container = document.getElementById("task1Container");
  const routine1Container = document.getElementById("routine1Container");
  
  if (task1Container) {
    setupTaskListeners(task1Container);
  }
  
  if (routine1Container) {
    setupRoutineListeners(routine1Container);
  }
  
  showSelectedContainer();
});