/* =========================================================
   custom.js - my own JavaScript (LW11: contact form)
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contactForm");

  if (!form) {
    return;
  }

  const submitBtn = document.getElementById("submitBtn");
  const clearBtn = document.getElementById("clearBtn");
  const result = document.getElementById("formResult");
  const phoneInput = document.getElementById("phone");

  const labels = {
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    phone: "Phone number",
    address: "Address",
    rating1: "Website design rating",
    rating2: "CV usefulness rating",
    rating3: "Likelihood to contact rating",
  };

  const fieldIds = Object.keys(labels);

  const touched = new Set();

  const lettersOnly = /^\p{L}+$/u;
  const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneFormat = /^\+370 6\d{2} \d{5}$/;

  function validateName(value) {
    if (value === "") return "This field is required.";
    if (!lettersOnly.test(value)) return "Use letters only.";
    return "";
  }

  function validateRating(value) {
    if (value === "") return "Please enter a rating.";
    const number = Number(value);
    if (!Number.isInteger(number) || number < 1 || number > 10) {
      return "The rating must be a whole number from 1 to 10.";
    }
    return "";
  }

  const validators = {
    firstName: validateName,
    lastName: validateName,
    email: function (value) {
      if (value === "") return "This field is required.";
      if (!emailFormat.test(value)) return "Enter a valid email, e.g. john.smith@mail.to";
      return "";
    },
    phone: function (value) {
      if (value === "") return "This field is required.";
      if (!value.startsWith("+370 6")) return "A Lithuanian mobile number starts with 6.";
      if (!phoneFormat.test(value)) return "Enter the full number: +370 6xx xxxxx";
      return "";
    },
    address: function (value) {
      if (value === "") return "This field is required.";
      if (value.length < 5) return "The address is too short.";
      return "";
    },
    rating1: validateRating,
    rating2: validateRating,
    rating3: validateRating,
  };

  function getError(id) {
    const value = document.getElementById(id).value.trim();
    return validators[id](value);
  }

  function showFieldState(id) {
    const input = document.getElementById(id);
    const errorBox = document.getElementById(id + "-error");
    const error = getError(id);

    if (touched.has(id) && error !== "") {
      input.classList.add("is-invalid");
      input.classList.remove("is-valid");
      errorBox.textContent = error;
    } else {
      input.classList.remove("is-invalid");
      input.classList.toggle("is-valid", touched.has(id));
      errorBox.textContent = "";
    }
  }

  function updateSubmitButton() {
    const allValid = fieldIds.every(function (id) {
      return getError(id) === "";
    });
    submitBtn.disabled = !allValid;
  }

  function formatPhone(value) {
    let digits = value.replace(/\D/g, "");

    if (digits.startsWith("370")) {
      digits = digits.slice(3);
    }

    digits = digits.slice(0, 8);
    if (digits === "") return "";
    if (digits.length <= 3) return "+370 " + digits;
    return "+370 " + digits.slice(0, 3) + " " + digits.slice(3);
  }

  phoneInput.addEventListener("input", function () {
    phoneInput.value = formatPhone(phoneInput.value);
  });

  fieldIds.forEach(function (id) {
    const input = document.getElementById(id);

    input.addEventListener("input", function () {
      touched.add(id);
      showFieldState(id);
      updateSubmitButton();
    });

    input.addEventListener("blur", function () {
      touched.add(id);
      showFieldState(id);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (submitBtn.disabled) return;

    const data = {
      firstName: form.firstName.value.trim(),
      lastName: form.lastName.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      address: form.address.value.trim(),
      rating1: Number(form.rating1.value),
      rating2: Number(form.rating2.value),
      rating3: Number(form.rating3.value),
    };

    console.log(data);

    const average = (data.rating1 + data.rating2 + data.rating3) / 3;

    result.innerHTML = "";

    const title = document.createElement("h4");
    title.textContent = "Submitted data";
    result.appendChild(title);

    fieldIds.forEach(function (id) {
      const line = document.createElement("p");
      line.textContent = labels[id] + ": " + data[id];
      result.appendChild(line);
    });

    const averageLine = document.createElement("p");
    averageLine.className = "form-average";
    averageLine.textContent =
      data.firstName + " " + data.lastName + ": " + average.toFixed(1);
    result.appendChild(averageLine);

    result.hidden = false;
  });

  clearBtn.addEventListener("click", function () {
    form.reset();
    touched.clear();

    fieldIds.forEach(function (id) {
      showFieldState(id);
    });

    result.innerHTML = "";
    result.hidden = true;
    updateSubmitButton();
  });

  updateSubmitButton();
});

/* =========================================================
   LW12 - Skill progress module (progress.html)
   ========================================================= */

const DEFAULT_SKILLS = [
  { id: "mlops", name: "MLOps & Docker", icon: "bi-box-seam", xp: 70, status: "planned" },
  { id: "rl", name: "Reinforcement Learning", icon: "bi-joystick", xp: 80, status: "planned" },
  { id: "dl", name: "Deep Learning (PyTorch)", icon: "bi-cpu", xp: 75, status: "progress" },
  { id: "cv", name: "Computer Vision", icon: "bi-camera", xp: 65, status: "progress" },
  { id: "sql", name: "SQL & Databases", icon: "bi-database", xp: 40, status: "progress" },
  { id: "python", name: "Python Basics", icon: "bi-filetype-py", xp: 50, status: "completed" },
  { id: "pandas", name: "Data Analysis (Pandas)", icon: "bi-table", xp: 45, status: "completed" },
  { id: "matlab", name: "MATLAB Visualization", icon: "bi-graph-up", xp: 35, status: "completed" },
];

const STATUS_LABELS = {
  planned: "Planned",
  progress: "In Progress",
  completed: "Completed",
};

const LEVELS = [
  { level: 1, minXp: 0, rank: "Beginner" },
  { level: 2, minXp: 50, rank: "Trainee" },
  { level: 3, minXp: 150, rank: "Specialist" },
  { level: 4, minXp: 300, rank: "Professional" },
];

const STORAGE_KEY = "skillStatuses";

/* ---------------------------------------------------------
   Local Storage
   --------------------------------------------------------- */

function saveSkills(skills) {
  const statuses = {};
  skills.forEach(function (skill) {
    statuses[skill.id] = skill.status;
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses));
  } catch (error) {
  }
}

function loadSkills() {
  const skills = DEFAULT_SKILLS.map(function (skill) {
    return { ...skill };
  });

  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (error) {
    saved = null;
  }

  if (saved) {
    skills.forEach(function (skill) {
      if (STATUS_LABELS[saved[skill.id]]) {
        skill.status = saved[skill.id];
      }
    });
  }
  return skills;
}

/* ---------------------------------------------------------
   Calculations
   --------------------------------------------------------- */

function calculateTotalXp(skills) {
  return skills
    .filter(function (skill) { return skill.status === "completed"; })
    .reduce(function (sum, skill) { return sum + skill.xp; }, 0);
}

function getLevelInfo(xp) {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      index = i;
    }
  }

  const current = LEVELS[index];
  const next = LEVELS[index + 1];

  if (!next) {
    return { level: current.level, rank: current.rank, next: null, percent: 100 };
  }

  const percent = Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100);
  return { level: current.level, rank: current.rank, next: next, percent: percent };
}

/* ---------------------------------------------------------
   Rendering
   --------------------------------------------------------- */

function createSkillCard(skill, onStatusChange) {
  const card = document.createElement("article");
  card.className = "skill-card";

  const icon = document.createElement("i");
  icon.className = "bi " + skill.icon + " skill-card-icon";

  const body = document.createElement("div");
  body.className = "skill-card-body";

  const title = document.createElement("h4");
  title.textContent = skill.name;

  const select = document.createElement("select");
  select.className = "skill-status-select";
  select.setAttribute("aria-label", "Status of " + skill.name);
  Object.keys(STATUS_LABELS).forEach(function (status) {
    const option = document.createElement("option");
    option.value = status;
    option.textContent = STATUS_LABELS[status];
    option.selected = status === skill.status;
    select.appendChild(option);
  });
  select.addEventListener("change", function () {
    onStatusChange(skill.id, select.value);
  });

  const xp = document.createElement("span");
  xp.className = "skill-xp";
  xp.textContent = skill.xp + " XP";

  body.append(title, select);
  card.append(icon, body, xp);
  return card;
}

function renderSkillCards(skills, onStatusChange) {
  Object.keys(STATUS_LABELS).forEach(function (status) {
    const column = document.getElementById("cards-" + status);
    column.innerHTML = "";

    const columnSkills = skills.filter(function (skill) {
      return skill.status === status;
    });

    columnSkills.forEach(function (skill) {
      column.appendChild(createSkillCard(skill, onStatusChange));
    });

    const count = columnSkills.length;
    document.getElementById("count-" + status).textContent =
      count + (count === 1 ? " skill" : " skills");
  });
}

function updateProgressInfo(skills) {
  const totalXp = calculateTotalXp(skills);
  const info = getLevelInfo(totalXp);

  document.getElementById("totalXp").textContent = totalXp + " XP";
  document.getElementById("levelValue").textContent = "Level " + info.level;
  document.getElementById("rankValue").textContent = info.rank;

  if (info.next) {
    document.getElementById("xpNextLabel").textContent =
      "Progress to Level " + info.next.level + " (" + info.next.rank + ")";
    document.getElementById("xpProgressText").textContent =
      info.percent + "% (" + totalXp + " / " + info.next.minXp + " XP)";
  } else {
    document.getElementById("xpNextLabel").textContent = "Maximum level reached";
    document.getElementById("xpProgressText").textContent = "100% (" + totalXp + " XP)";
  }

  document.getElementById("xpBarFill").style.width = info.percent + "%";
  document.getElementById("xpBar").setAttribute("aria-valuenow", info.percent);
}

function updateStatistics(skills) {
  const total = skills.length;
  const completed = skills.filter(function (skill) {
    return skill.status === "completed";
  }).length;
  const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statCompleted").textContent = completed;
  document.getElementById("statRate").textContent = rate + "%";
}

/* ---------------------------------------------------------
   Start
   --------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", function () {
  if (!document.getElementById("cards-planned")) {
    return;
  }

  const skills = loadSkills();

  function changeStatus(id, newStatus) {
    const skill = skills.find(function (item) { return item.id === id; });
    skill.status = newStatus;
    saveSkills(skills);
    renderModule();
  }

  function renderModule() {
    renderSkillCards(skills, changeStatus);
    updateProgressInfo(skills);
    updateStatistics(skills);
  }

  renderModule();
});
