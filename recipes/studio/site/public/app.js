(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  $("year").textContent = new Date().getFullYear();

  /* ---------- Work filter ---------- */
  const projects = [...document.querySelectorAll(".project")];
  const filters = [...document.querySelectorAll("[data-filter]")];
  for (const button of filters) {
    button.addEventListener("click", () => {
      const want = button.dataset.filter;
      for (const other of filters) other.setAttribute("aria-pressed", String(other === button));
      for (const project of projects) {
        project.hidden = want !== "all" && !project.dataset.cats.split(" ").includes(want);
      }
      const shown = projects.filter((project) => !project.hidden).length;
      $("work-empty").hidden = shown > 0;
      $("work-count").textContent = `${shown} of ${projects.length} projects shown`;
    });
  }

  /* ---------- Case study, with the packaging before and after ---------- */
  const toggle = $("case-toggle"), pack = $("pack");
  const packs = [...document.querySelectorAll("[data-pack]")];
  const afterAlt = pack.alt;
  const showPack = (name) => {
    pack.src = `work/${name}.svg`;
    pack.alt = name === "sorrel" ? afterAlt : "The same carton, bottle, jar and tube with plain white labels in a default typeface";
    pack.parentElement.classList.toggle("is-before", name !== "sorrel");
    for (const button of packs) button.setAttribute("aria-pressed", String(button.dataset.pack === name));
  };
  for (const button of packs) button.addEventListener("click", () => showPack(button.dataset.pack));
  toggle.addEventListener("click", () => {
    const open = $("case").hidden;
    $("case").hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "View case study";
    if (open) new Image().src = "work/sorrel-before.svg";
    else showPack("sorrel");
  });

  /* ---------- The Otterhum logo moves when asked ---------- */
  const play = $("play");
  const logo = play.closest(".project");
  play.addEventListener("click", () => {
    logo.classList.remove("is-playing");
    void logo.offsetWidth; // restart the animation
    logo.classList.add("is-playing");
  });

  /* ---------- Contact form ---------- */
  const form = $("contact-form"), success = $("contact-success");
  const fail = (field, message) => {
    $(`${field.id}-error`).textContent = message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    return !message;
  };
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { name, email, message } = form.elements;
    const type = form.elements["project-type"];
    const details = message.value.trim();
    const checks = [
      fail(name, name.value.trim() ? "" : "Enter your name."),
      fail(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Enter a valid email address."),
      fail(type, type.value ? "" : "Select a project type."),
      fail(message, details.length >= 10 ? "" : details ? "Write at least 10 characters." : "Enter a short project description."),
    ];
    if (checks.includes(false)) return form.querySelector("[aria-invalid]").focus();

    const answers = { name: name.value.trim(), email: email.value.trim(), projectType: type.value, message: details };
    if (!(await saveReply(form, answers))) return;
    $("success-body").textContent =
      `Thanks, ${answers.name.split(" ")[0]}. Your inquiry about ${answers.projectType} is in our inbox.`;
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });
  $("reset-form").addEventListener("click", () => {
    form.reset();
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
})();
