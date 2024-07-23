export default class CustomSelect {
  constructor(containerElement, options, onClick) {
    this.container = containerElement;
    this.button = this.container.querySelector(".custom-select-button");
    this.dropdown = this.container.querySelector(".custom-select-dropdown");
    this.options = options;
    this.onClick = onClick;

    this.createOptions();
    this.addEventListeners();
  }

  createOptions() {
    this.options.forEach((option) => {
      if (option.default) {
        this.button.innerHTML =
          option.label +
          '<img src="./icons/Dropdown.svg" alt="Dropdown Icon" />';
        this.onClick(option.value, option.label);
      }

      const optionElement = document.createElement("div");
      optionElement.classList.add("custom-select-option");
      optionElement.textContent = option.label;
      optionElement.dataset.value = option.value;
      this.dropdown.appendChild(optionElement);
    });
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
    if (e.target.classList.contains("custom-select-option")) {
      const selectedValue = e.target.dataset.value;
      const selectedLabel = e.target.textContent;
      this.button.innerHTML =
        selectedLabel +
        '<img src="./icons/Dropdown.svg" alt="Dropdown Icon" />';
      this.toggleDropdown();

      // Call the onClick function with the selected value and label
      if (this.onClick) {
        this.onClick(selectedValue, selectedLabel);
      }
    }
  }

  handleOutsideClick(e) {
    if (!this.container.contains(e.target)) {
      this.dropdown.style.display = "none";
      this.button.classList.remove("open");
    }
  }
}