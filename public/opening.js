(() => {
  const dialog = document.querySelector('#opener');
  const root = document.documentElement;
  if (!root.classList.contains('motion') || !dialog.showModal ||
      (location.hash && location.hash !== '#home')) return;

  root.classList.add('opening');
  dialog.showModal();
  function finish() {
    root.classList.remove('opening');
    if (dialog.open) dialog.close();
  }
  dialog.querySelector('button').onclick = finish;
  dialog.oncancel = finish;
  dialog.onanimationstart = event => {
    // Start the hero while the curtain lifts, without restarting it on close.
    if (event.animationName === 'curtain') root.classList.remove('opening');
  };
  dialog.onanimationend = event => {
    if (event.animationName === 'curtain') finish();
  };
  setTimeout(finish, 2100);
})();
