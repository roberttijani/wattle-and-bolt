// Vintage Almanac Pause clipboard modal triggered by P or Escape with Resume, Restart, and Title actions.

export function createPauseMenuOverlay(rootEl, callbacks) {
  const container = document.createElement('div');
  container.className = 'wb-pause-screen hidden';

  const card = document.createElement('div');
  card.className = 'wb-clipboard punched wb-pause-card';

  const clip = document.createElement('div');
  clip.className = 'wb-clip';

  const title = document.createElement('h2');
  title.className = 'wb-slab-outline';
  title.style.margin = '4px 0 0';
  title.style.fontSize = '38px';
  title.textContent = 'PAUSED';

  const hint = document.createElement('p');
  hint.style.margin = '0 0 6px';
  hint.style.fontSize = '13px';
  hint.style.fontWeight = '800';
  hint.textContent = 'Catch your breath before Farmer Hank closes in.';

  const resumeBtn = document.createElement('button');
  resumeBtn.type = 'button';
  resumeBtn.className = 'wb-btn-almanac';
  resumeBtn.textContent = 'RESUME RUN';
  resumeBtn.addEventListener('click', () => {
    if (callbacks.onResume) callbacks.onResume();
  });

  const restartBtn = document.createElement('button');
  restartBtn.type = 'button';
  restartBtn.className = 'wb-btn-endless';
  restartBtn.textContent = 'RESTART RUN [R]';
  restartBtn.addEventListener('click', () => {
    if (callbacks.onRestart) callbacks.onRestart();
  });

  const titleBtn = document.createElement('button');
  titleBtn.type = 'button';
  titleBtn.className = 'wb-btn-endless';
  titleBtn.textContent = 'TITLE SCREEN';
  titleBtn.addEventListener('click', () => {
    if (callbacks.onTitle) callbacks.onTitle();
  });

  card.append(clip, title, hint, resumeBtn, restartBtn, titleBtn);
  container.appendChild(card);
  rootEl.appendChild(container);

  function setVisible(visible) {
    container.classList.toggle('hidden', !visible);
  }

  return { setVisible };
}
