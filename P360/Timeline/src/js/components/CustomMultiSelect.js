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
      this.dropdown.appendChild(optionElement);

      if (option.default) {
        checkbox.checked = true;
        this.selectedOptions.add(option.value);
      }
    });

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
    if (optionElement) {
      const checkbox = optionElement.querySelector('input[type="checkbox"]');
      checkbox.checked = !checkbox.checked;
      this.updateSelectedOptions(checkbox);
    }
  }

  updateSelectedOptions(checkbox) {
    if (checkbox.checked) {
      this.selectedOptions.add(checkbox.value);
    } else {
      this.selectedOptions.delete(checkbox.value);
    }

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