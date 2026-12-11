(() => {
  "use strict";

  const message = document.createElement("span");
  message.id = "field-validation-error";
  message.className = "field-validation-error";
  message.setAttribute("role", "alert");
  let activeField = null;

  function messageFor(field) {
    const v = field.validity;
    if (v.badInput) return field.type === "number" ? "Please enter a number." : "Please enter a valid value.";
    if (v.valueMissing) {
      if (field.tagName === "SELECT" || field.type === "radio") return "Please select an option.";
      if (field.type === "checkbox") return "Please check this box.";
      return "Please fill out this field.";
    }
    if (v.rangeUnderflow) return `Please enter a value of ${field.min} or greater.`;
    if (v.rangeOverflow) return `Please enter a value of ${field.max} or less.`;
    if (v.stepMismatch) return `Please enter a value in increments of ${field.step || "1"}.`;
    if (v.tooLong) return `Please use at most ${field.maxLength} characters.`;
    if (v.tooShort) return `Please use at least ${field.minLength} characters.`;
    return "Please enter a valid value.";
  }

  function clearMessage() {
    if (!activeField) return;
    const ids = activeField.getAttribute("aria-describedby").split(/\s+/).filter(id => id !== message.id);
    if (ids.length) activeField.setAttribute("aria-describedby", ids.join(" "));
    else activeField.removeAttribute("aria-describedby");
    message.remove();
    activeField = null;
  }

  document.addEventListener("invalid", event => {
    const field = event.target;
    if (!field.form) return;
    event.preventDefault();
    if (field !== field.form.querySelector("input:invalid, select:invalid, textarea:invalid")) return;
    clearMessage();
    activeField = field;
    field.setAttribute("aria-describedby", [field.getAttribute("aria-describedby"), message.id].filter(Boolean).join(" "));
    field.insertAdjacentElement("afterend", message);
    message.textContent = messageFor(field);
    field.focus();
  }, true);

  function refreshMessage() {
    if (!activeField) return;
    if (!activeField.isConnected || !activeField.willValidate || activeField.validity.valid) clearMessage();
    else message.textContent = messageFor(activeField);
  }

  document.addEventListener("input", refreshMessage);
  document.addEventListener("change", refreshMessage);
  document.addEventListener("close", clearMessage, true);
  document.addEventListener("submit", clearMessage, true);
})();
