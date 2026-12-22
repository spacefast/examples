// Tells visitors to this example that the form is live. Before using it for a real site, delete
// this file and the <example-notice> element in the form.
customElements.define(
  "example-notice",
  class extends HTMLElement {
    connectedCallback() {
      this.style.cssText = "display: block; margin-block: 8px; flex-basis: 100%; grid-column: 1 / -1; font-size: 14px; line-height: 1.45";
      this.textContent = "This is an example site. What you enter is saved, so don't use real details.";
    }
  },
);
