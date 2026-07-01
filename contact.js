// Initialize EmailJS with YOUR CREDENTIALS
(function () {
  emailjs.init("-64C6IBJMMUh26qdF"); // Your Public Key
  console.log("EmailJS initialized successfully");
})();

// Form validation functions
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePhone(phone) {
  // Remove all non-digit characters first
  const cleanPhone = phone.replace(/\D/g, "");
  // Check if it's a valid phone number (10-15 digits)
  return cleanPhone.length >= 10 && cleanPhone.length <= 15;
}

function validateName(name) {
  return name.trim().length >= 2 && /^[a-zA-Z\s]+$/.test(name.trim());
}

function validateMessage(message) {
  return message.trim().length >= 10;
}

// Real-time validation feedback
function showValidation(fieldId, isValid, message) {
  const field = document.getElementById(fieldId);
  const formGroup = field.closest(".form-group");

  // Remove existing validation classes
  formGroup.classList.remove("valid", "invalid");

  // Remove existing error message
  const existingError = formGroup.querySelector(".validation-message");
  if (existingError) {
    existingError.remove();
  }

  if (isValid) {
    formGroup.classList.add("valid");
  } else {
    formGroup.classList.add("invalid");
    const errorDiv = document.createElement("div");
    errorDiv.className = "validation-message";
    errorDiv.textContent = message;
    formGroup.appendChild(errorDiv);
  }
}

// Add input event listeners for real-time validation
document.addEventListener("DOMContentLoaded", function () {
  // Name validation
  const nameField = document.getElementById("name");
  nameField.addEventListener("input", function () {
    const isValid = validateName(this.value);
    showValidation(
      "name",
      isValid,
      isValid
        ? ""
        : "Please enter a valid name (at least 2 characters, letters only)",
    );
  });

  // Email validation
  const emailField = document.getElementById("email");
  emailField.addEventListener("input", function () {
    const isValid = validateEmail(this.value);
    showValidation(
      "email",
      isValid,
      isValid ? "" : "Please enter a valid email address",
    );
  });

  // Phone validation
  const phoneField = document.getElementById("phone");
  phoneField.addEventListener("input", function () {
    // Only allow numbers, +, -, (, ), and spaces
    this.value = this.value.replace(/[^0-9+\-\(\)\s]/g, "");

    if (this.value.length > 0) {
      const isValid = validatePhone(this.value);
      showValidation(
        "phone",
        isValid,
        isValid ? "" : "Please enter a valid phone number (10-15 digits)",
      );
    } else {
      // Phone is optional, so clear validation if empty
      const formGroup = this.closest(".form-group");
      formGroup.classList.remove("valid", "invalid");
      const existingError = formGroup.querySelector(".validation-message");
      if (existingError) {
        existingError.remove();
      }
    }
  });

  // Message validation
  const messageField = document.getElementById("details");
  messageField.addEventListener("input", function () {
    const isValid = validateMessage(this.value);
    showValidation(
      "details",
      isValid,
      isValid ? "" : "Please enter at least 10 characters",
    );
  });
});

document
  .getElementById("contactForm")
  .addEventListener("submit", function (event) {
    event.preventDefault();
    submitForm();
  });

function submitForm() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const phone = document.getElementById("phone").value;
  const details = document.getElementById("details").value;
  const modal = document.getElementById("message-modal");
  const modalText = document.getElementById("modal-text");

  // Enhanced validation
  const validationErrors = [];

  if (!validateName(name)) {
    validationErrors.push(
      "Please enter a valid name (at least 2 characters, letters only)",
    );
    showValidation(
      "name",
      false,
      "Please enter a valid name (at least 2 characters, letters only)",
    );
  }

  if (!validateEmail(email)) {
    validationErrors.push("Please enter a valid email address");
    showValidation("email", false, "Please enter a valid email address");
  }

  if (phone && !validatePhone(phone)) {
    validationErrors.push("Please enter a valid phone number (10-15 digits)");
    showValidation(
      "phone",
      false,
      "Please enter a valid phone number (10-15 digits)",
    );
  }

  if (!validateMessage(details)) {
    validationErrors.push(
      "Please enter at least 10 characters for your message",
    );
    showValidation("details", false, "Please enter at least 10 characters");
  }

  if (validationErrors.length > 0) {
    modalText.innerHTML = `Please fix the following errors:<br><br>${validationErrors.join("<br>")}`;
    modal.style.display = "flex";
    return;
  }

  console.log("Sending email with data:", { name, email, phone, details });

  // Send email using EmailJS - using original variable names that work with your template
  emailjs
    .send("service_9y30tin", "template_ji2rrr4", {
      from_name: name.trim(),
      from_email: email.toLowerCase().trim(),
      from_phone: phone.trim() || "Not provided",
      message: details.trim(),
      to_email: "info@insightgrid.ai",
      date: new Date().toLocaleString(),
    })
    .then(
      function (response) {
        console.log("SUCCESS!", response);
        modalText.innerHTML = `Thank you, <strong>${name}</strong>. Your message has been sent successfully! We will connect you soon`;
        modal.style.display = "flex";
        document.getElementById("contactForm").reset();

        // Clear validation states
        document.querySelectorAll(".form-group").forEach((group) => {
          group.classList.remove("valid", "invalid");
          const errorMsg = group.querySelector(".validation-message");
          if (errorMsg) errorMsg.remove();
        });
      },
      function (error) {
        console.log("FAILED...", error);
        console.error("Error details:", error.text);
        modalText.innerHTML = `Sorry <strong>${name}</strong>, there was an error: ${error.text || "Please try again."}`;
        modal.style.display = "flex";
      },
    );
}

function closeModal() {
  document.getElementById("message-modal").style.display = "none";
}
