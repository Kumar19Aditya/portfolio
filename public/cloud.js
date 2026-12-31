(() => {
  const canvas = document.querySelector('#cloud');
  const ctx = canvas.getContext('2d');
  const pause = document.querySelector('#freeze');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI } = Math;
  const tau = 2 * PI;
  // Corresponding points across six surfaces make transitions reversible mid-flight.
  const shapes = Array.from({length: 6}, () => []);
  for (let i = 0; i < 96; i++) {
    for (let j = 0; j < 44; j++) {
      const u = tau*i/96, v = tau*j/44;
      const r = .74 + .26*cos(v);
      const twist = v + 3*u;
      const w = .76 + .22*cos(twist);
      shapes[0].push([w*cos(u), w*sin(u), .22*sin(twist)+.32*sin(3*u)]);
      shapes[1].push([r*cos(u), r*sin(u), .27*sin(v)]);
      // Two interlocking rings connect the claim and its source.
      const tube = .61 + .105*cos(2*v);
      const depth = .105*sin(2*v);
      shapes[2].push(j < 22
        ? [tube*cos(u)-.35, tube*sin(u), depth]
        : [tube*cos(u)+.35, depth, tube*sin(u)]);
      shapes[3].push([i/52-.91, j/24-.91, .33*sin(2*u+v)*cos(v)+.1*cos(u*5)]);
      const t = .66*sin(v);
      shapes[4].push([(.68+t*cos(u/2))*cos(u), (.68+t*cos(u/2))*sin(u), t*sin(u/2)]);
      const phi = PI*(j+.5)/44, radius = .86+.085*sin(6*u+phi*5);
      shapes[5].push([radius*sin(phi)*cos(u), radius*sin(phi)*sin(u), radius*cos(phi)]);
    }
  }
  let current = shapes[0].map(point => point.slice());
  let target = shapes[0], visible = false, paused = reduced.matches;
  let frame = 0, previous = 0, rotation = .35, tilt = .9, aim = .9, turn = 0;
  const darkColors = ['#81402b','#b94a25','#ed5424','#ff7946','#ffa478','#ffdbc5','#fff5eb'];
  const lightColors = ['#f5a481','#f88958','#e85b28','#ca4112','#963715','#602610','#301c15'];
  new MutationObserver(() => paint(0)).observe(document.documentElement, {
    attributeFilter: ['data-theme']
  });
  function paint(dt) {
    const colors = document.documentElement.dataset.theme === 'dark' ? darkColors : lightColors;
    const {width,height} = canvas;
    ctx.clearRect(0,0,width,height);
    rotation += dt*(.36+turn);
    tilt += (aim-tilt)*Math.min(1,dt*6);
    const a = cos(rotation), b = sin(rotation), c = cos(tilt), d = sin(tilt);
    const scale = Math.min(width,height)*.376;
    const blend = paused ? 1 : 1-Math.exp(-dt*6);
    for (let i=0; i<current.length; i++) {
      const p = current[i];
      for (let k=0; k<3; k++) p[k] += (target[i][k]-p[k])*blend;
      const x = p[0]*a-p[1]*b, y = p[0]*b+p[1]*a;
      const z = y*d+p[2]*c, projection = scale/(1-z*.16);
      const size = Math.max(1,scale*(.011+.005*z));
      ctx.fillStyle = colors[Math.max(0,Math.min(6,Math.floor((z+1.15)*3)))];
      ctx.fillRect(width/2+x*projection,height/2+(y*c-p[2]*d)*projection,size,size);
    }
  }
  function tick(now) {
    frame = 0;
    if (!visible || paused || document.hidden) return;
    if (now-previous >= 25) {
      paint(Math.min(.06,(now-previous)/1000));
      previous = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    pause.textContent = paused ? '\u25b6' : '\u2161';
    pause.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    if (paused) paint(0);
    else if (!frame && visible) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    const ratio = Math.min(2,devicePixelRatio);
    canvas.width = Math.round(canvas.clientWidth*ratio);
    canvas.height = Math.round(canvas.clientHeight*ratio);
    paint(0);
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', () => { paused = reduced.matches; sync(); });
  pause.onclick = () => { paused = !paused; sync(); };
  canvas.onpointermove = e => {
    aim = .25 + 1.7*e.offsetY/canvas.clientHeight;
    turn = (e.offsetX/canvas.clientWidth-.5)*2.8;
  };
  canvas.onpointerleave = () => { aim = .9; turn = 0; };
  canvas.addEventListener('shape', e => { target = shapes[e.detail]; sync(); });
})();
