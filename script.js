
const lampElements = [...document.querySelectorAll(".lamp")];
const cards = [...document.querySelectorAll(".lamp-card")];

const defaults = {
  top:    { color: "#ffd6a0", brightness: 65, length: 85, thickness: 18, rotation: 0 },
  right:  { color: "#a7c7ff", brightness: 65, length: 85, thickness: 18, rotation: 0 },
  bottom: { color: "#ffb6c1", brightness: 65, length: 85, thickness: 18, rotation: 0 },
  left:   { color: "#b9a7ff", brightness: 65, length: 85, thickness: 18, rotation: 0 }
};

const lampState = {};
const lampPositions = {};

function initialPosition(side) {
  const w = window.innerWidth;
  const h = window.innerHeight;

  if (side === "top") return { x: w / 2, y: 28 };
  if (side === "right") return { x: w - 28, y: h / 2 };
  if (side === "bottom") return { x: w / 2, y: h - 28 };
  return { x: 28, y: h / 2 };
}

function updateLamp(side) {
  const lamp = document.querySelector(`.lamp[data-side="${side}"]`);
  const state = lampState[side];
  const position = lampPositions[side];

  if (!lamp || !state || !position) return;

  const vertical = side === "left" || side === "right";
  const availableLength = vertical
    ? window.innerHeight
    : window.innerWidth;

  const length = availableLength * state.length / 100;
  const baseRotation = vertical ? 90 : 0;

  lamp.style.left = `${position.x}px`;
  lamp.style.top = `${position.y}px`;
  lamp.style.width = `${length}px`;
  lamp.style.height = `${state.thickness}px`;

  lamp.style.transform =
    `translate(-50%, -50%) rotate(${baseRotation + state.rotation}deg)`;

  lamp.style.setProperty("--lamp-color", state.color);
  lamp.style.setProperty("--lamp-opacity", state.brightness / 100);

  const bar = lamp.querySelector(".lamp-bar");
  const glow = lamp.querySelector(".lamp-glow");

  bar.style.opacity = state.brightness / 100;
  glow.style.opacity = (state.brightness / 100) * 0.22;
}

function updateOutputs(card, state) {
  for (const [key, value] of Object.entries(state)) {
    const output = card.querySelector(`[data-output="${key}"]`);
    if (!output) continue;

    if (key === "brightness") output.textContent = `${value}%`;
    if (key === "length") output.textContent = `${value}%`;
    if (key === "thickness") output.textContent = `${value} px`;
    if (key === "rotation") output.textContent = `${value}°`;
  }
}

function setupCards() {
  cards.forEach(card => {
    const side = card.dataset.lamp;

    lampState[side] = { ...defaults[side] };
    lampPositions[side] = initialPosition(side);

    card.querySelectorAll("[data-control]").forEach(input => {
      const key = input.dataset.control;

      input.value = lampState[side][key];

      input.addEventListener("input", () => {
        if (key === "color") {
          lampState[side][key] = input.value;
        } else {
          lampState[side][key] = Number(input.value);
        }

        updateOutputs(card, lampState[side]);
        updateLamp(side);
      });
    });

    updateOutputs(card, lampState[side]);
    updateLamp(side);
  });
}

function setupDragging() {
  lampElements.forEach(lamp => {
    const handle = lamp.querySelector(".drag-handle");
    const side = lamp.dataset.side;

    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    handle.addEventListener("pointerdown", event => {
      dragging = true;

      const rect = lamp.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      offsetX = event.clientX - centerX;
      offsetY = event.clientY - centerY;

      handle.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    handle.addEventListener("pointermove", event => {
      if (!dragging) return;

      lampPositions[side].x = Math.max(
        0,
        Math.min(window.innerWidth, event.clientX - offsetX)
      );

      lampPositions[side].y = Math.max(
        0,
        Math.min(window.innerHeight, event.clientY - offsetY)
      );

      updateLamp(side);
    });

    function stopDragging() {
      dragging = false;
    }

    handle.addEventListener("pointerup", stopDragging);
    handle.addEventListener("pointercancel", stopDragging);
    handle.addEventListener("lostpointercapture", stopDragging);
  });
}

document.getElementById("resetAll").addEventListener("click", () => {
  cards.forEach(card => {
    const side = card.dataset.lamp;

    lampState[side] = { ...defaults[side] };
    lampPositions[side] = initialPosition(side);

    card.querySelectorAll("[data-control]").forEach(input => {
      input.value = lampState[side][input.dataset.control];
    });

    updateOutputs(card, lampState[side]);
    updateLamp(side);
  });
});

window.addEventListener("resize", () => {
  lampElements.forEach(lamp => {
    const side = lamp.dataset.side;
    lampPositions[side].x = Math.min(lampPositions[side].x, window.innerWidth);
    lampPositions[side].y = Math.min(lampPositions[side].y, window.innerHeight);
    updateLamp(side);
  });
});

setupCards();
setupDragging();


 // FLOATING CONTROL PANEL

const panel = document.querySelector(".control-panel");
const minimizeBtn = document.getElementById("minimizeBtn");
const closeBtn = document.getElementById("closeBtn");
const panelHeader = document.querySelector(".panel-header");

// Minimize / restore panel
minimizeBtn.addEventListener("click", () => {
  const minimized = panel.classList.toggle("collapsed");

  minimizeBtn.textContent = minimized ? "+" : "−";
  minimizeBtn.title = minimized ? "Restore panel" : "Minimize panel";
});

// Close application
closeBtn.addEventListener("click", () => {
  if (window.desktop?.closeApp) {
    window.desktop.closeApp();
  }
});


// DRAG PANEL IN BOTH MODES

let panelDragging = false;
let panelOffsetX = 0;
let panelOffsetY = 0;

panelHeader.addEventListener("pointerdown", event => {
  if (event.target.closest("button")) return;
  if (event.button !== 0) return;

  panelDragging = true;

  const rect = panel.getBoundingClientRect();

  panelOffsetX = event.clientX - rect.left;
  panelOffsetY = event.clientY - rect.top;

  event.preventDefault();
});

document.addEventListener("pointermove", event => {
  if (!panelDragging) return;

  const maxX = window.innerWidth - panel.offsetWidth;
  const maxY = window.innerHeight - panel.offsetHeight;

  const x = Math.max(0, Math.min(maxX, event.clientX - panelOffsetX));
  const y = Math.max(0, Math.min(maxY, event.clientY - panelOffsetY));

  panel.style.left = `${x}px`;
  panel.style.top = `${y}px`;
  panel.style.right = "auto";
  panel.style.bottom = "auto";
});

document.addEventListener("pointerup", () => {
  panelDragging = false;
});

document.addEventListener("pointercancel", () => {
  panelDragging = false;
});
