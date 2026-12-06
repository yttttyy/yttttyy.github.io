/* =========================================================
   custom.js - my own JavaScript (LW11: contact form)
   ========================================================= */

// Wait until the HTML is loaded, then run the code
document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contactForm");

  // The form exists only on contact.html - on other pages do nothing
  if (!form) {
    return;
  }

  const submitBtn = document.getElementById("submitBtn");
  const clearBtn = document.getElementById("clearBtn");
  const result = document.getElementById("formResult");
  const phoneInput = document.getElementById("phone");

  // Labels used when showing the data below the form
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

  // Fields the user has already typed in or left (errors are shown only for them)
  const touched = new Set();

  /* ---------------------------------------------------------
     Validation rules: each function returns an error text,
     or an empty string "" when the value is correct
     --------------------------------------------------------- */
  const lettersOnly = /^\p{L}+$/u; // any letter, including Lithuanian ones (ą, č, š...)
  const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/; // something@something.xx
  const phoneFormat = /^\+370 6\d{2} \d{5}$/; // +370 6xx xxxxx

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

  // Returns the error text for one field
  function getError(id) {
    const value = document.getElementById(id).value.trim();
    return validators[id](value);
  }

  // Shows or hides the red outline and the message below the field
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

  // The submit button is active only when ALL fields are valid
  function updateSubmitButton() {
    const allValid = fieldIds.every(function (id) {
      return getError(id) === "";
    });
    submitBtn.disabled = !allValid;
  }

  /* ---------------------------------------------------------
     Phone formatting: the user types digits only,
     "+370" and the spaces are added automatically
     --------------------------------------------------------- */
  function formatPhone(value) {
    let digits = value.replace(/\D/g, ""); // keep digits only

    // "+370" that is already in the field also gives the digits 370 - remove them
    if (digits.startsWith("370")) {
      digits = digits.slice(3);
    }

    digits = digits.slice(0, 8); // 6xx xxxxx = 8 digits maximum

    if (digits === "") return "";
    if (digits.length <= 3) return "+370 " + digits;
    return "+370 " + digits.slice(0, 3) + " " + digits.slice(3);
  }

  phoneInput.addEventListener("input", function () {
    phoneInput.value = formatPhone(phoneInput.value);
  });

  /* ---------------------------------------------------------
     Real-time validation: check a field on every change
     --------------------------------------------------------- */
  fieldIds.forEach(function (id) {
    const input = document.getElementById(id);

    input.addEventListener("input", function () {
      touched.add(id);
      showFieldState(id);
      updateSubmitButton();
    });

    // When the user leaves a field empty, show "required" too
    input.addEventListener("blur", function () {
      touched.add(id);
      showFieldState(id);
    });
  });

  /* ---------------------------------------------------------
     Submit: collect data into an object, log it and show it
     --------------------------------------------------------- */
  form.addEventListener("submit", function (event) {
    event.preventDefault(); // do not reload the page

    if (submitBtn.disabled) return;

    // Collect all values into one JavaScript object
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

    // Build the result block. textContent is used (not innerHTML),
    // so text typed by the user is never run as HTML code.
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

  /* ---------------------------------------------------------
     Clear: return the form to its initial state
     --------------------------------------------------------- */
  clearBtn.addEventListener("click", function () {
    form.reset(); // empties all inputs
    touched.clear();

    fieldIds.forEach(function (id) {
      showFieldState(id); // removes red / green outlines and messages
    });

    result.innerHTML = "";
    result.hidden = true;
    updateSubmitButton(); // disables the submit button again
  });

  updateSubmitButton();
});
