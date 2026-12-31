(() => {
  const dialog = document.querySelector('#opener');
  const root = document.documentElement;
  if (!root.classList.contains('motion') || !dialog.showModal ||
      (location.hash && location.hash !== '#home')) return;

  const mark = dialog.querySelector('.open-mark');
  const waves = dialog.querySelector('.open-waves');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let flight;
  function finish() {
    clearTimeout(timeout);
    flight?.cancel();
    root.classList.remove('opening', 'landing');
    if (dialog.open) dialog.close();
    motion.removeEventListener('change', finish);
    window.removeEventListener('resize', finish);
  }

  root.classList.add('opening');
  dialog.showModal();
  const timeout = setTimeout(finish, 2400);
  dialog.querySelector('button').onclick = finish;
  dialog.oncancel = finish;
  motion.addEventListener('change', finish);

  // Draw the wave once. Only the whole layer moves during the entrance.
  for (let i = 0; i < 28; i++) {
    const y = i * 7;
    const path = document.createElementNS(waves.namespaceURI, 'path');
    path.setAttribute('d', 'M-40 ' + (440-y) + ' C290 ' + (50+2*y) +
      ' 325 ' + (680-y) + ' 720 360 S1110 ' + (40+y) + ' 1480 ' + (330+y));
    path.setAttribute('opacity', i % 7 === 0 ? '.45' : '.19');
    waves.append(path);
  }

  dialog.addEventListener('animationstart', event => {
    if (event.animationName !== 'openFade' || !dialog.open) return;
    const logo = document.querySelector('.nav .logo');
    if (!logo || !mark.animate) return finish();
    root.classList.add('landing');
    dialog.querySelector('button').style.visibility = 'hidden';
    window.addEventListener('resize', finish);

    // Match the actual header position at the current viewport and zoom.
    const from = mark.getBoundingClientRect();
    const to = logo.getBoundingClientRect();
    const x = to.left + to.width / 2 - from.left - from.width / 2;
    const y = to.top + to.height / 2 - from.top - from.height / 2;
    flight = mark.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${x}px,${y}px) scale(${to.width / from.width})` }
    ], { duration: 680, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' });
    flight.onfinish = finish;
  });
})();
