// Skip deep links so visitors can land directly on a project or contact form.
(() => {
  const dialog = document.querySelector('#opener');
  const root = document.documentElement;
  if (!root.classList.contains('motion') || (location.hash && location.hash !== '#home')) return;
  const canvas = dialog.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !dialog.showModal) return;

  // Sample the wordmark once, then converge a spiral of points on its letters.
  canvas.width = 680;
  canvas.height = 320;
  ctx.font = '900 292px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('KA.', 340, 265);
  const pixels = ctx.getImageData(0, 0, 680, 320).data;
  const dots = [];
  for (let y = 0; y < 320; y += 5) {
    for (let x = 0; x < 680; x += 5) {
      if (pixels[(y*680+x)*4+3] > 120) {
        dots.push([x-340, y-160, Math.random()*6.28, 0.15+Math.random()*.65]);
      }
    }
  }
  dialog.showModal();
  root.classList.add('opening');
  let frame;
  function finish() {
    cancelAnimationFrame(frame);
    root.classList.remove('opening');
    dialog.close();
  }
  dialog.querySelector('button').onclick = finish;
  dialog.oncancel = finish;
  const start = performance.now();
  const width = canvas.width = Math.round(innerWidth * Math.min(devicePixelRatio, 2));
  const height = canvas.height = Math.round(innerHeight * Math.min(devicePixelRatio, 2));
  const scale = Math.min(width/850, height/540, 2.2);
  ctx.translate(width/2, height/2);
  function draw(now) {
    const elapsed = now - start;
    const spread = (1 - Math.min(1, elapsed / 1250))**3;
    const burst = Math.max(0, (elapsed - 1700)/650)**2;
    ctx.clearRect(-width/2, -height/2, width, height);
    for (const [x,y,angle,r] of dots) {
      const a = angle + spread*3 - burst;
      const radius = r * (spread + burst) * Math.max(width,height);
      const size = scale * (4.5 - spread*2);
      ctx.fillStyle = x > 190 || (spread > .05 && r > .5) ? '#ff6031' : '#faf6e9';
      ctx.fillRect(x*scale + radius*Math.cos(a), y*scale + radius*Math.sin(a), size, size);
    }
    if (elapsed < 2320) frame = requestAnimationFrame(draw);
    else finish();
  }
  frame = requestAnimationFrame(draw);
  setTimeout(() => { if (dialog.open) finish(); }, 2800);
})();
