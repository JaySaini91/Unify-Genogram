export default class CustomMultiSelect {
  constructor(containerElement, options, dropdownLabel, onChange) {
    this.container = containerElement;
    this.button = this.container.querySelector(".custom-multiselect-button");
    this.dropdown = this.container.querySelector(
      ".custom-multiselect-dropdown"
    );
    this.options = options;
    this.dropdownLabel = dropdownLabel;
    this.onChange = onChange;
    this.selectedOptions = new Set();

    this.createOptions();
    this.addEventListeners();
  }

  createOptions() {
    const fragment = document.createDocumentFragment(); // Batch DOM insertion

    let isAllDefault = false;

    this.options.forEach((option) => {
      const optionElement = document.createElement("div");
      optionElement.classList.add("custom-multiselect-option");
      optionElement.dataset.value = option.value;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = option.value;
      checkbox.id = `option-${option.value}`;

      const label = document.createElement("label");
      label.textContent = option.label;
      label.htmlFor = `option-${option.value}`;

      optionElement.appendChild(checkbox);
      optionElement.appendChild(label);
      fragment.appendChild(optionElement);

      if (option.default) {
        checkbox.checked = true;
        this.selectedOptions.add(option.value);

        if (option.value === "All") {
          isAllDefault = true;
        }
      }
    });
    this.dropdown.appendChild(fragment); // Single DOM insertion

    if (isAllDefault) {
      this.checkAll(true);
    }

    this.updateButtonText();
  }

  addEventListeners() {
    this.button.addEventListener("click", () => this.toggleDropdown());
    this.dropdown.addEventListener("click", (e) => this.handleOptionClick(e));
    document.addEventListener("click", (e) => this.handleOutsideClick(e));
  }

  toggleDropdown() {
    this.dropdown.style.display =
      this.dropdown.style.display === "block" ? "none" : "block";
    this.button.classList.toggle("open");
  }

  handleOptionClick(e) {
    const optionElement = e.target.closest(".custom-multiselect-option");
    if (!optionElement) return; // Ensure a valid element is clicked

    const value = optionElement.dataset.value;
    const checkbox = optionElement.querySelector('input[type="checkbox"]');

    if (checkbox.disabled) return;

    if (value === "All") {
      checkbox.checked = !checkbox.checked;
      this.checkAll(checkbox.checked);
    } else {
      checkbox.checked = !checkbox.checked;
      this.updateSelectedOptions(checkbox);
    }
  }

  updateSelectedOptions(checkbox) {
    const value = checkbox.value;
    if (checkbox.checked) {
      this.selectedOptions.add(value);
    } else {
      this.selectedOptions.delete(value);
    }

    this.onChange(Array.from(this.selectedOptions));
    this.updateButtonText(); // Only update button text once after all changes
  }

  checkAll(checked) {
    const checkBoxes = this.dropdown.querySelectorAll(
      '.custom-multiselect-option:not([data-value="All"]) input[type="checkbox"]'
    );

    // Use a single loop to update selectedOptions and checkboxes in one go
    const selected = checked ? this.options.map((opt) => opt.value) : [];
    this.selectedOptions = new Set(checked ? selected : []);

    checkBoxes.forEach((checkBox) => {
      checkBox.checked = checked;
      checkBox.disabled = checked; // Disable if "All" is checked
    });

    this.updateButtonText();
    this.onChange(Array.from(this.selectedOptions));
  }

  handleOutsideClick(e) {
    if (!this.container.contains(e.target)) {
      this.dropdown.style.display = "none";
      this.button.classList.remove("open");
    }
  }

  updateButtonText() {
    const selectedCount = this.selectedOptions.size;
    this.button.innerHTML = `<span>${this.dropdownLabel} <span class="badge">${selectedCount}</span></span> <img src="./icons/Dropdown.svg" alt="Dropdown Icon" />`;
  }
}
