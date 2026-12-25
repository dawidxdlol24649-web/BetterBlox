const eraSelect = document.getElementById("eraSelect");
const settingsModal = document.getElementById("settingsModal");
const settingsButton = document.getElementById("settingsButton");
const closeSettings = document.getElementById("closeSettings");
const snowToggle = document.getElementById("snowToggle");
const snowLayer = document.getElementById("snowLayer");

function applyEra(era) {
  document.body.dataset.era = era;
  localStorage.setItem("betterblox-era", era);
  snowToggle.disabled = Number(era) < 2020;
  if (Number(era) < 2020) {
    snowToggle.checked = false;
    localStorage.setItem("betterblox-snow", "false");
  }
  renderSnow();
}

function renderSnow() {
  snowLayer.innerHTML = "";
  const enabled = snowToggle.checked && Number(document.body.dataset.era) >= 2020;
  localStorage.setItem("betterblox-snow", String(enabled));
  if (!enabled) return;
  for (let i = 0; i < 34; i++) {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = "❄";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.opacity = `${0.35 + Math.random() * 0.6}`;
    flake.style.fontSize = `${8 + Math.random() * 10}px`;
    flake.style.animationDuration = `${7 + Math.random() * 10}s`;
    flake.style.animationDelay = `${-Math.random() * 15}s`;
    snowLayer.appendChild(flake);
  }
}

const savedEra = localStorage.getItem("betterblox-era") || "2016";
eraSelect.value = savedEra;
snowToggle.checked = localStorage.getItem("betterblox-snow") === "true";
applyEra(savedEra);

settingsButton.addEventListener("click", () => { settingsModal.hidden = false; });
closeSettings.addEventListener("click", () => { settingsModal.hidden = true; });
settingsModal.addEventListener("click", event => {
  if (event.target === settingsModal) settingsModal.hidden = true;
});
eraSelect.addEventListener("change", () => applyEra(eraSelect.value));
snowToggle.addEventListener("change", renderSnow);

document.getElementById("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  const query = document.getElementById("searchInput").value.trim();
  if (query) alert(`Search for "${query}" will be connected when the backend is added.`);
});
document.getElementById("editProfile").addEventListener("click", () => {
  alert("Profile editing will be added in a later build.");
});
