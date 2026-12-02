// Input: the paddle follows the mouse, A/D and the arrow keys nudge it,
// click or Space launches, P pauses, M mutes, R restarts after game over.

export function makeInput(canvas) {
  const state = {
    mouseX: null,
    left: false,
    right: false,
    launchQueued: false,
    startQueued: false,
    pauseQueued: false,
    muteQueued: false,
    restartQueued: false,
  };

  function toGameX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * canvas.width;
  }

  canvas.addEventListener('pointermove', (ev) => {
    state.mouseX = toGameX(ev.clientX);
  });
  canvas.addEventListener('pointerdown', (ev) => {
    state.mouseX = toGameX(ev.clientX);
    state.launchQueued = true;
    state.startQueued = true;
    state.restartQueued = true;
  });

  const down = new Set();
  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const k = ev.key.toLowerCase();
    down.add(k);
    if (k === 'arrowleft' || k === 'a') state.left = true;
    if (k === 'arrowright' || k === 'd') state.right = true;
    if (k === ' ') { state.launchQueued = true; state.startQueued = true; ev.preventDefault(); }
    if (k === 'enter') { state.launchQueued = true; state.startQueued = true; state.restartQueued = true; }
    if (k === 'p' || k === 'escape') state.pauseQueued = true;
    if (k === 'm') state.muteQueued = true;
    if (k === 'r') state.restartQueued = true;
  });
  window.addEventListener('keyup', (ev) => {
    const k = ev.key.toLowerCase();
    down.delete(k);
    if (k === 'arrowleft' || k === 'a') state.left = down.has('arrowleft') || down.has('a');
    if (k === 'arrowright' || k === 'd') state.right = down.has('arrowright') || down.has('d');
  });

  state.take = (name) => {
    const v = state[name];
    state[name] = false;
    return v;
  };
  state.dropStale = () => {
    state.launchQueued = false;
    state.startQueued = false;
    state.restartQueued = false;
  };
  return state;
}
