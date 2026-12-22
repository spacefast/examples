/* Northwind seed deck. reveal.js runs the slides, speaker notes and PDF layout.
 * This file sets it up, flies the yellow crate from one drawing to the next,
 * and opens the shortcut help. */

const printing = /print-pdf/i.test(location.search);
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const help = document.getElementById("help");

const deck = new Reveal({
  // Slides fill the window at scale 1 and lay themselves out. A PDF page is 16:9.
  width: printing ? 1280 : "100%",
  height: printing ? 720 : "100%",
  margin: 0,
  minScale: 1,
  maxScale: 1,
  center: false,
  scrollActivationWidth: null,
  hash: true,
  slideNumber: "c/t",
  controlsTutorial: false,
  transition: "none",
  backgroundTransition: "none",
  plugins: [RevealNotes],
});

deck.initialize();

/* ---- the crate ---- */

let flight;

deck.on("slidechanged", ({ previousSlide, currentSlide }) => {
  flight?.cancel();
  if (calm.matches || printing || !previousSlide || deck.isOverview()) return;
  const to = currentSlide.querySelector("[data-crate]");
  // The slide being left is already hidden, so use where its crate last was.
  const start = lastSeen;
  const end = to?.firstElementChild.getBoundingClientRect();
  if (!start || !end?.width) return remember();

  const crate = document.createElement("div");
  crate.className = "flying";
  document.body.append(crate);
  to.classList.add("is-away");
  const frame = ({ x, y, width, height, round }) => ({
    transform: `translate(${x}px, ${y}px)`,
    width: `${width}px`,
    height: `${height}px`,
    borderRadius: round ? "50%" : "0%",
  });
  flight = crate.animate([frame(start), frame(describe(to))], { duration: 520, easing: "cubic-bezier(0.5, 0, 0.1, 1)" });
  const land = () => {
    crate.remove();
    to.classList.remove("is-away");
  };
  flight.onfinish = land;
  flight.oncancel = land;
  remember();
});

const describe = (crate) => {
  const { x, y, width, height } = crate.firstElementChild.getBoundingClientRect();
  return { x, y, width, height, round: crate.dataset.crate === "round" };
};
let lastSeen;
function remember() {
  const crate = deck.getCurrentSlide()?.querySelector("[data-crate]");
  lastSeen = crate ? describe(crate) : undefined;
}
deck.on("ready", remember);
deck.on("resize", remember);
document.fonts.ready.then(() => deck.isReady() && remember());

/* ---- help and PDF ---- */

const toggleHelp = () => (help.open ? help.close() : help.showModal());
document.getElementById("helpButton").addEventListener("click", toggleHelp);
help.addEventListener("click", (event) => event.target === help && help.close());

// A clicked button lets go of focus, so Space goes back to the slides.
document.addEventListener("click", (event) => event.detail && event.target.closest("button")?.blur(), true);

// Capture, so reveal.js doesn't change slides behind the open dialog or when Space presses a button.
document.addEventListener(
  "keydown",
  (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "?") {
      event.preventDefault();
      event.stopPropagation();
      toggleHelp();
    } else if (help.open || (event.key === " " && event.target.closest("button"))) {
      event.stopPropagation();
    } else if (event.key.toLowerCase() === "e") {
      if (printing) return window.print();
      const url = new URL(location.href);
      url.searchParams.set("print-pdf", "");
      url.hash = "";
      location.href = url.href;
    }
  },
  true,
);

if (printing) addEventListener("load", () => setTimeout(() => window.print(), 900));
