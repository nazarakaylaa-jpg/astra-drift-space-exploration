// Keyboard and mouse input: thrust, turn, scan, dock, click-to-fly.
export function createInput() {
  return {
    up: false, down: false, left: false, right: false,
    thrust: false, brake: false,
    navTarget: null,
    scanPressed: false,
    dockPressed: false,
    anyKey: false,
  };
}

export function bindInput(input, canvas, onScan, onDock, onStart) {
  const keys = {};
  function updateFromKeys() {
    input.up = keys["ArrowUp"] || keys["KeyW"] || false;
    input.down = keys["ArrowDown"] || keys["KeyS"] || false;
    input.left = keys["ArrowLeft"] || keys["KeyA"] || false;
    input.right = keys["ArrowRight"] || keys["KeyD"] || false;
    input.thrust = input.up;
    input.brake = keys["Space"] || false;
  }
  window.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) event.preventDefault();
    keys[event.code] = true;
    input.anyKey = true;
    updateFromKeys();
    if (event.code === "KeyE") onScan();
    if (event.code === "KeyF") onDock();
    if (event.code === "Enter") onStart();
  });
  window.addEventListener("keyup", (event) => {
    keys[event.code] = false;
    updateFromKeys();
  });
  canvas.addEventListener("click", (event) => {
    onStart();
    const rect = canvas.getBoundingClientRect();
    input.clickX = event.clientX - rect.left;
    input.clickY = event.clientY - rect.top;
    input.clicked = true;
  });
  return input;
}

export function readFlightInput(input) {
  return {
    thrust: input.thrust,
    brake: input.brake,
    left: input.left,
    right: input.right,
  };
}
