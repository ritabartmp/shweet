const button = document.getElementById("envelopeButton");
const envelope = document.getElementById("envelope");
const letter = document.getElementById("letter");
const hint = document.getElementById("hint");
const particles = document.querySelector(".light-particles");

for (let i = 0; i < 42; i++) {
  const dot = document.createElement("span");
  dot.className = "particle";
  dot.style.left = `${Math.random() * 100}%`;
  dot.style.animationDuration = `${9 + Math.random() * 13}s`;
  dot.style.animationDelay = `${Math.random() * 15}s`;
  dot.style.opacity = `${0.25 + Math.random() * 0.55}`;
  dot.style.transform = `scale(${0.5 + Math.random() * 1.4})`;
  particles.appendChild(dot);
}

button.addEventListener("click", () => {
  if (envelope.classList.contains("open")) return;
  envelope.classList.add("open");
  button.disabled = true;
  hint.classList.add("fade");
  window.setTimeout(() => {
    letter.classList.add("show");
    letter.setAttribute("aria-hidden", "false");
    letter.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 850);
});
