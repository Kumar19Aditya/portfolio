(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;

  /* ---------- Toast ---------- */
  const toast = $('#toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  /* ---------- Theme ---------- */
  $('#themeToggle').addEventListener('click', () => {
    const root = document.documentElement;
    const dark = root.getAttribute('data-theme') === 'dark';
    if (dark) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', 'dark');
    try { localStorage.setItem('theme', dark ? 'light' : 'dark'); } catch (e) {}
  });

  /* ---------- Nav: scroll state, progress, active link, mobile ---------- */
  const nav = $('#nav'), progress = $('#progress');
  const links = $$('#navLinks a');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const timeline = $('#timeline'), timelineFill = $('#timelineFill');

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 20);
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

    let current = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top <= innerHeight * 0.35) current = s.id; });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));

    // timeline fill follows scroll
    const r = timeline.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    timelineFill.style.height = pct * 100 + '%';
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('#burger'), navLinks = $('#navLinks');
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  links.forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('open');
    navLinks.classList.remove('open');
  }));

  /* ---------- Cursor glow ---------- */
  const glow = $('#cursorGlow');
  if (!isTouch) {
    addEventListener('mousemove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    }, { passive: true });
  }

  /* ---------- Typed text ---------- */
  const phrases = ['RAG pipelines.', 'Agentic AI chatbots.', 'semantic search systems.', 'Market Mix Models.', 'anomaly detectors.', 'ML on AWS SageMaker.'];
  const typedEl = $('#typed');
  if (reduceMotion) {
    typedEl.textContent = phrases[0];
  } else {
    let p = 0, i = 0, deleting = false;
    (function tick() {
      const word = phrases[p];
      typedEl.textContent = word.slice(0, i);
      let delay = deleting ? 35 : 70;
      if (!deleting && i === word.length) { deleting = true; delay = 1600; }
      else if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 300; }
      i += deleting ? -1 : 1;
      if (deleting && i < 0) i = 0;
      setTimeout(tick, delay);
    })();
  }

  /* ---------- Neural network canvas ---------- */
  const canvas = $('#network');
  const ctx = canvas.getContext('2d');
  let W, H, nodes = [], mouse = { x: -9999, y: -9999 }, rafId, heroVisible = true;

  function sizeCanvas() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.offsetWidth; H = canvas.offsetHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(90, (W * H) / 16000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 1.2,
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const rgb = dark ? '96,165,250' : '29,92,255';
    const LINK = 130;
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
      const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 140 && d > 0) { n.x += (dx / d) * 1.2; n.y += (dy / d) * 1.2; }
    }
    for (let a = 0; a < nodes.length; a++) {
      for (let b = a + 1; b < nodes.length; b++) {
        const dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y;
        const d = Math.hypot(dx, dy);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(${rgb},${(1 - d / LINK) * 0.28})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y); ctx.stroke();
        }
      }
      // links to the mouse
      const md = Math.hypot(nodes[a].x - mouse.x, nodes[a].y - mouse.y);
      if (md < 200) {
        ctx.strokeStyle = `rgba(${rgb},${(1 - md / 200) * 0.5})`;
        ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    for (const n of nodes) {
      ctx.fillStyle = `rgba(${rgb},0.75)`;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    }
    if (heroVisible) rafId = requestAnimationFrame(draw);
  }
  sizeCanvas();
  if (reduceMotion) { heroVisible = false; draw(); } else draw();
  let resizeT;
  addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { sizeCanvas(); if (reduceMotion) draw(); }, 150); });
  const hero = $('#home');
  hero.addEventListener('mousemove', e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });
  if (!reduceMotion) {
    new IntersectionObserver(([entry]) => {
      const was = heroVisible;
      heroVisible = entry.isIntersecting;
      if (heroVisible && !was) draw(); else if (!heroVisible) cancelAnimationFrame(rafId);
    }).observe(hero);
  }

  /* ---------- Headings: split into words for a slide-up reveal ---------- */
  $$('.section__head h2, .contact__info h2').forEach(h => {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map((w, i) => `<span class="split-w" aria-hidden="true"><span style="--i:${i}">${w.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span></span>`).join(' ');
  });

  /* ---------- Reveal on scroll + counters ---------- */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const siblings = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
      const idx = Math.max(0, siblings.indexOf(el));
      el.style.transitionDelay = Math.min(idx * 80, 400) + 'ms';
      el.classList.add('in');
      revealObs.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => revealObs.observe(el));

  const countObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, to = +el.dataset.to, dur = 1400, start = performance.now();
      (function step(now) {
        const t = Math.min(1, (now - start) / dur);
        el.textContent = Math.round(to * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(step);
        else { const st = el.closest('.stat'); if (st) st.classList.add('done'); }
      })(start);
      countObs.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('.count').forEach(el => countObs.observe(el));

  /* ---------- Skills ---------- */
  const IV = 'InvoLead · Data Scientist', IS = 'URSC, ISRO · DS Intern', CT = 'CTTC (MSME) · Analytics Intern';
  const SM = 'Samsung Innovation Campus · Big Data Analyst', GG = 'Google Data Analytics Certificate';
  const skills = [
    ['Generative AI', 'genai', [[IV, 'Production GenAI systems incl. RAG and chatbots']]],
    ['LLMs', 'genai', [[IV, 'LLM-based chatbots and retrieval pipelines']]],
    ['Agentic AI', 'genai', [[IV, 'Agentic chatbot with intelligent query routing']]],
    ['RAG', 'genai', [[IV, 'Retrieval system with >80% UAT accuracy']]],
    ['Model Context Protocol (MCP)', 'genai', [[IV, 'MCP-based tool integration for LLM agents']]],
    ['Prompt Engineering', 'genai', [[IV, 'Prompting for chatbots and retrieval']]],
    ['IR Systems', 'genai', [[IV, 'Information retrieval + smart query filtering']]],
    ['Embeddings', 'genai', [[IV, 'Semantic search over business data']]],
    ['NLP', 'genai', [[IV, 'Understanding open-ended user queries'], ['GitHub projects', 'Fake news detection, resume checker, language detection']]],
    ['Deep Learning (ANN)', 'ml', [['GitHub projects', 'Churn classification ANN and deep-learning notebooks']]],
    ['Selenium & Web Scraping', 'tools', [['GitHub projects', 'Selenium with Python and web-scraping notebooks']]],
    ['MongoDB & Qdrant', 'tools', [['GitHub projects', 'Mongo-Explorer / Qdrant-Explorer tool']]],
    ['AI Chatbot Development', 'genai', [[IV, 'Agentic AI chatbot orchestrating LLM tools']]],
    ['Machine Learning', 'ml', [[IV, 'Models deployed on AWS SageMaker'], [IS, 'ML on spacecraft telemetry'], [CT, 'Regression & classification']]],
    ['Predictive Modeling', 'ml', [[IV, 'Predictive models for business decisions'], [CT, 'Scikit-learn models']]],
    ['Time Series Analysis', 'ml', [[IS, 'Subsystem telemetry time series']]],
    ['Anomaly Detection', 'ml', [[IS, 'Flagging deviations for pre-launch health monitoring']]],
    ['Market Mix Modeling', 'ml', [[IV, 'Quantifying marketing spend impact across channels']]],
    ['Regression', 'ml', [[IV, 'Market Mix Models'], [CT, 'Regression on government datasets']]],
    ['Feature Engineering', 'ml', [[IV, 'Feature pipelines for ML models'], [IS, 'Features from telemetry readings']]],
    ['Statistical Analysis', 'ml', [[IV, 'Marketing & business analytics'], [CT, 'Statistical reports for stakeholders']]],
    ['Python', 'tools', [[IV, 'GenAI + ML development'], [IS, 'Anomaly detection models'], [CT, 'Data cleaning & EDA']]],
    ['Pandas', 'tools', [[IV, 'End-to-end data analysis'], [CT, 'Cleaning government datasets']]],
    ['NumPy', 'tools', [[CT, 'Numerical analysis & EDA'], [IV, 'Data transformation']]],
    ['Scikit-learn', 'tools', [[CT, 'Regression & classification'], [IS, 'ML models on telemetry']]],
    ['AWS SageMaker', 'tools', [[IV, 'Deploying ML models & GenAI tools to production']]],
    ['Git & GitHub', 'tools', [[IV, 'Version control for ML & GenAI code']]],
    ['SQL', 'tools', [[CT, 'Part of the Data Analytics course'], [GG, 'Querying data for analysis']]],
    ['Big Data', 'tools', [[SM, 'Handling and analysing large datasets']]],
    ['Hadoop', 'tools', [[SM, 'Distributed storage & processing']]],
    ['Spark', 'tools', [[SM, 'Large-scale data processing']]],
    ['R', 'tools', [[GG, 'Data analysis with R programming']]],
    ['Power BI', 'tools', [[IV, 'Business data visualization'], [SM, 'Visualizing big-data insights']]],
    ['Tableau', 'tools', [[CT, 'Stakeholder dashboards'], [GG, 'Sharing data through visualization']]],
    ['Excel', 'tools', [[CT, 'Advanced Excel for data cleaning and exploration'], [GG, 'Spreadsheets for analysis']]],
    ['EDA', 'tools', [[IV, 'Raw business data → insights'], [CT, 'Missing-value handling & exploration']]],
    ['Data Visualization', 'tools', [[IV, 'Communicating insights'], [CT, 'Trend dashboards']]],
  ];
  const catName = { genai: 'GenAI & LLMs', ml: 'Machine Learning', tools: 'Tools' };
  const chips = $('#chips'), panel = $('#skillPanel');
  skills.forEach(([name, cat, uses], idx) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.style.setProperty('--i', idx);
    b.dataset.cat = cat;
    b.innerHTML = `<i></i>${name}`;
    b.addEventListener('click', () => {
      $$('.chip', chips).forEach(c => c.classList.remove('selected'));
      b.classList.add('selected');
      panel.innerHTML = `<span class="cat">${catName[cat]}</span><h3>${name}</h3><ul>${uses
        .map(([where, what], k) => `<li style="animation-delay:${k * 80}ms"><b>${where}</b><span>${what}</span></li>`)
        .join('')}</ul>`;
      if (innerWidth <= 980) panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
    });
    chips.appendChild(b);
  });
  $$('#skillTabs .tab').forEach(t => t.addEventListener('click', () => {
    $$('#skillTabs .tab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    const cat = t.dataset.cat;
    $$('.chip', chips).forEach(c => c.classList.toggle('hidden', cat !== 'all' && c.dataset.cat !== cat));
  }));

  /* ---------- Experience accordion ---------- */
  $$('.job__head').forEach(h => h.addEventListener('click', () => {
    const job = h.closest('.job');
    const open = job.classList.toggle('open');
    h.setAttribute('aria-expanded', open);
  }));

  /* ---------- Project filter ---------- */
  $$('#workTabs .tab').forEach(t => t.addEventListener('click', () => {
    $$('#workTabs .tab').forEach(x => x.classList.remove('active'));
    t.classList.add('active');
    const f = t.dataset.f;
    $$('.project').forEach(p => {
      const show = f === 'all' || p.dataset.cat === f;
      p.classList.toggle('filtered-out', !show);
      if (show) { p.classList.remove('in'); requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('in'))); }
    });
  }));

  /* ---------- Tilt + spotlight + magnetic buttons ---------- */
  if (!isTouch && !reduceMotion) {
    $$('.tilt').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-4px)`;
        el.style.setProperty('--mx', x * 100 + '%');
        el.style.setProperty('--my', y * 100 + '%');
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Ask-my-resume: BM25 mini retriever ---------- */
  const KB = [
    { src: 'Summary', text: "Aditya is a Data Scientist with hands-on experience delivering production Generative AI and Agentic AI systems — RAG pipelines, semantic search and LLM-based chatbots — with a strong background in Market Mix Modeling, applied machine learning, statistics and analytics.", extra: 'who is he about summary profile introduction overview data scientist' },
    { src: 'InvoLead · Data Scientist', text: "He's a Data Scientist at InvoLead, Bhubaneswar (since June 2026). He joined in December 2024 as a Data Science Intern working on Market Mix Modeling and data analysis, was promoted to Associate Data Scientist in July 2025, and then to Data Scientist. He builds RAG retrieval systems, a smart query filtering layer, an agentic AI chatbot and Market Mix Models, and deploys ML and GenAI tools on AWS SageMaker.", extra: 'current job role work company invoLead present now doing do promotion promoted career growth associate experience years long' },
    { src: 'Samsung Innovation Campus', text: "June–August 2023: Big Data Analyst intern at Samsung Innovation Campus, Bhubaneswar. He completed the Big Data programme (with ESSCI), worked with Hadoop and Spark on large datasets, and used Power BI for visualization.", extra: 'samsung big data hadoop spark power bi internship essci' },
    { src: 'IIT Bhubaneswar workshop', text: "In February 2024 he completed a technical workshop on Artificial Intelligence with Machine Learning by Remarkskill Education, in association with E-Summit, IIT Bhubaneswar.", extra: 'iit bhubaneswar workshop esummit e-summit remarkskill ai ml event' },
    { src: 'InvoLead · RAG system', text: "He implemented a RAG-based information retrieval system that achieved more than 80% accuracy in UAT, performing competitively against an equivalent solution built by a leading global company.", extra: 'rag accuracy accurate uat retrieval result performance percent 80 achievement' },
    { src: 'InvoLead · Query filtering', text: "He designed a smart query filtering system that reduced end-to-end query latency, improving response speed and efficiency for downstream analytics products.", extra: 'latency speed fast filter filtering performance optimization' },
    { src: 'InvoLead · Agentic chatbot', text: "He created an agentic AI chatbot with intelligent query routing that answers open-ended questions by orchestrating LLM tools and retrieval pipelines (with MCP-based tool integration).", extra: 'agent agentic chatbot bot mcp tools routing llm' },
    { src: 'InvoLead · Market Mix Modeling', text: "He develops Market Mix Models that quantify the impact of marketing spend across channels, enabling data-driven budget decisions.", extra: 'mmm marketing market mix budget spend channels' },
    { src: 'InvoLead · Deployment', text: "He deploys ML models and GenAI tools to production using AWS SageMaker, and performs end-to-end analysis — cleaning, transformation and visualization.", extra: 'aws sagemaker cloud deploy production mlops' },
    { src: 'URSC, ISRO · Intern', text: "3 June – 12 July 2024: Data Science Intern in the Spacecraft Checkout Group at the U R Rao Satellite Centre (ISRO), Bengaluru. Internship title: Telemetry Data Analysis & Modeling. He applied ML to spacecraft subsystem telemetry time series and built anomaly detection models supporting pre-launch health monitoring.", extra: 'isro ursc space satellite spacecraft telemetry anomaly internship bengaluru' },
    { src: 'CTTC (MSME) · Intern', text: "June 2023: Data Analytics Intern at the Central Tool Room & Training Centre (MSME), Govt. of India, Bhubaneswar. He cleaned and explored government datasets with Excel, Pandas, NumPy and Tableau, built dashboards, applied regression & classification with Scikit-learn, and completed CTTC's Data Analytics course (Python, ML models, SQL, Advanced Excel, Tableau).", extra: 'msme cttc government internship tableau dashboard analytics first sql' },
    { src: 'Education', text: "He completed a B.Tech in Computer Science & Engineering (Data Science) at GIET University, Gunupur (2021–2025) with a CGPA of 8.0, and Intermediate (+2) in Physics, Chemistry and IT at Royal Higher Secondary School of Science and Technology, Bhubaneswar, with 85%.", extra: 'study studied college university degree education school giet btech graduate cgpa grade marks' },
    { src: 'Certifications', text: "Certifications: Google Data Analytics Professional Certificate (Coursera, Dec 2023, 8 courses), Samsung Innovation Campus Big Data, CTTC Data Analytics course, an AI with ML workshop at IIT Bhubaneswar, the KPMG AU Data Analytics Job Simulation, Tata Group's Data Visualisation Job Simulation, and the EF SET English Certificate (B2).", extra: 'certificate certifications certified courses kpmg google coursera samsung tata efset' },
    { src: 'Skills', text: "Core skills: Generative AI, LLMs, Agentic AI, RAG, MCP, prompt engineering, embeddings, NLP; machine learning, time series, anomaly detection, regression, feature engineering; Python, SQL, R, Pandas, NumPy, Scikit-learn, AWS SageMaker, Hadoop, Spark, Git, Power BI, Tableau and Excel.", extra: 'skills stack tech technologies tools know languages programming python' },
    { src: 'Contact', text: "You can reach him at kumar.aditya.datascientist@gmail.com, by phone at +91 7205985622, or on LinkedIn at linkedin.com/in/kumar34aditya. His GitHub is github.com/Kumar19Aditya. He's based in Bhubaneswar, Odisha, India.", extra: 'contact email reach hire linkedin location where based live phone' },
    { src: 'Languages', text: "He speaks Hindi (native), Odia (full professional) and English (professional working; EF SET B2 Upper Intermediate).", extra: 'speak spoken languages language english' },
    { src: 'GitHub', text: "His GitHub (github.com/Kumar19Aditya) has 29 public repositories. Pinned ones include Machine-Learning, Fake-News-Detection-Using-NLP, Resume-Checker-using-NLP, Multiple-Disease-Prediction-Project, Churn-Classification-ANN and Selenium-Using-Python.", extra: 'github repos repositories code projects open source personal side portfolio nlp deep learning' },
  ];
  const STOP = new Set('a an the is are was were be been of to in on at for and or with by from as it its he his him what which who how does did do can you me tell about i my your this that has have had any some'.split(' '));
  const tok = s => s.toLowerCase().replace(/[^a-z0-9%+ ]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w))
    .map(w => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w);
  const docs = KB.map(d => tok(d.text + ' ' + d.extra + ' ' + d.src));
  const avgdl = docs.reduce((s, d) => s + d.length, 0) / docs.length;
  const df = {};
  docs.forEach(d => new Set(d).forEach(w => (df[w] = (df[w] || 0) + 1)));
  function bm25(query) {
    const q = tok(query), k1 = 1.4, b = 0.75, N = docs.length;
    return docs.map((d, i) => {
      let score = 0;
      q.forEach(w => {
        const tf = d.filter(x => x === w).length;
        if (!tf) return;
        const idf = Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5));
        score += idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * d.length / avgdl));
      });
      return { i, score };
    }).sort((x, y) => y.score - x.score);
  }

  const log = $('#chatLog'), form = $('#chatForm'), input = $('#chatInput');
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function addMsg(html, who) {
    const m = document.createElement('div');
    m.className = 'msg msg--' + who;
    m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  addMsg("Hi! 👋 I'm Aditya's resume assistant. Ask me about his work at InvoLead, his ISRO internship, skills, projects, education or how to contact him.", 'bot');

  /* LLM backend: your Cloudflare Worker URL (the Groq key lives only in the Worker).
     Leave empty to use the offline BM25 answers only. */
  const APP_CONFIG = window.APP_CONFIG || {};
  const CHAT_ENDPOINT = APP_CONFIG.chatEndpoint || '';
  const history = [];
  let busy = false;

  // minimal, safe markdown: escape first, then **bold** and "- " bullet lists
  function renderMd(text) {
    const lines = esc(text).split('\n');
    let html = '', inList = false;
    for (const raw of lines) {
      const line = raw.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      const m = line.match(/^\s*[-*•]\s+(.*)/);
      if (m) { if (!inList) { html += '<ul class="md-list">'; inList = true; } html += `<li>${m[1]}</li>`; continue; }
      if (inList) { html += '</ul>'; inList = false; }
      if (line.trim()) html += (html && !html.endsWith('</ul>') ? '<br>' : '') + line;
    }
    if (inList) html += '</ul>';
    return html;
  }

  function bm25Answer(q) {
    const [top, second] = bm25(q);
    if (!top || top.score < 0.8) {
      return { html: "Hmm, I couldn't find a confident match in the resume. Try asking about RAG, ISRO, Market Mix Modeling, skills, education or contact info.", srcs: [] };
    }
    let html = esc(KB[top.i].text);
    const srcs = [KB[top.i].src];
    if (second && second.score > top.score * 0.75) { html += '<br><br>' + esc(KB[second.i].text); srcs.push(KB[second.i].src); }
    return { html, srcs };
  }

  function relatedSources(q) {
    return bm25(q).filter(r => r.score >= 0.8).slice(0, 2).map(r => KB[r.i].src);
  }

  async function askLLM(q) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...history, { role: 'user', content: q }].slice(-8) }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.answer) throw new Error(data.error || `HTTP ${res.status}`);
      return data;
    } finally { clearTimeout(timer); }
  }

  async function ask(q) {
    q = q.trim().slice(0, 500);
    if (!q || busy) return;
    busy = true;
    input.disabled = true;
    addMsg(esc(q), 'user');
    const pending = addMsg('<span class="typing"><i></i><i></i><i></i></span>', 'bot');

    let html, meta;
    if (CHAT_ENDPOINT) {
      try {
        const { answer, model } = await askLLM(q);
        history.push({ role: 'user', content: q }, { role: 'assistant', content: answer });
        const rel = relatedSources(q);
        html = renderMd(answer);
        meta = `↳ answered by <b>${esc(model.split('/').pop())}</b> on Groq, grounded on my resume` +
               (rel.length ? ` · related: ${rel.map(esc).join(', ')}` : '');
      } catch (err) {
        const fb = bm25Answer(q);
        html = fb.html;
        meta = `↳ AI is busy, so this is an offline keyword match (BM25)` + (fb.srcs.length ? `: <b>${fb.srcs.map(esc).join(', ')}</b>` : '');
      }
    } else {
      await new Promise(r => setTimeout(r, 450));
      const fb = bm25Answer(q);
      html = fb.html;
      meta = fb.srcs.length ? `↳ retrieved (BM25): <b>${fb.srcs.map(esc).join(', ')}</b>` : '';
    }

    pending.innerHTML = html + (meta ? `<span class="src">${meta}</span>` : '');
    log.scrollTop = log.scrollHeight;
    busy = false;
    input.disabled = false;
    input.focus();
  }
  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });
  $$('#chatSuggest button').forEach(b => b.addEventListener('click', () => ask(b.textContent)));

  /* ---------- Contact ---------- */
  $$('[data-copy]').forEach(el => el.addEventListener('click', async () => {
    const value = el.dataset.copy;
    try { await navigator.clipboard.writeText(value); showToast(`${el.dataset.label || 'Text'} copied to clipboard ✓`); }
    catch { showToast(value); }
  }));
  /* Contact form → Web3Forms → your Gmail inbox */
  const WEB3FORMS_KEY = (window.APP_CONFIG || {}).web3formsKey || '';
  const contactForm = $('#contactForm'), formNote = $('#formNote');
  const sendBtn = $('button[type="submit"]', contactForm);
  function setNote(msg, kind) { formNote.textContent = msg; formNote.className = 'form-note' + (kind ? ' ' + kind : ''); }

  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (!WEB3FORMS_KEY) {
      setNote('The contact form isn\'t configured yet. Please email me at kumar.aditya.datascientist@gmail.com.', 'err');
      return;
    }
    const formData = new FormData(contactForm);
    const name = (formData.get('name') || '').toString().trim();
    formData.append('access_key', WEB3FORMS_KEY);
    formData.append('subject', `Portfolio message from ${name || 'a visitor'}`);
    formData.append('from_name', 'Kumar Aditya Portfolio');

    const original = sendBtn.textContent;
    sendBtn.textContent = 'Sending…';
    sendBtn.disabled = true;
    setNote('');

    try {
      const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: formData, headers: { Accept: 'application/json' } });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success !== false) {
        setNote(`Thanks${name ? ', ' + name.split(' ')[0] : ''}! Your message has been sent, and I'll get back to you soon.`, 'ok');
        showToast('Message sent ✓');
        contactForm.reset();
      } else {
        setNote('Couldn\'t send: ' + (data.message || 'please try again, or email me directly.'), 'err');
      }
    } catch (err) {
      setNote('Network error. Please try again, or email me at kumar.aditya.datascientist@gmail.com.', 'err');
    } finally {
      sendBtn.textContent = original;
      sendBtn.disabled = false;
    }
  });

  /* ---------- GitHub repos ---------- */
  const GH = 'https://github.com/Kumar19Aditya/';
  const langColor = { 'Jupyter Notebook': '#DA5B0B', Python: '#3572A5' };
  const repos = [
    ['Machine-Learning', 'Machine learning algorithms, hyperparameter tuning and advanced concepts.', 'Jupyter Notebook', true],
    ['Fake-News-Detection-Using-NLP', 'Detecting fake news using NLP techniques.', 'Jupyter Notebook', true],
    ['Resume-Checker-using-NLP', 'Checking and analysing resumes with NLP.', 'Jupyter Notebook', true],
    ['Multiple-Disease-Prediction-Project', 'Predicting multiple diseases with machine learning models.', 'Jupyter Notebook', true],
    ['Churn-Classification-ANN', 'Customer churn classification with an artificial neural network.', 'Jupyter Notebook', true],
    ['Selenium-Using-Python', 'Selenium using Python.', 'Jupyter Notebook', true],
    ['Mongo-Explorer-Qdrant-Explorer', 'A comprehensive way to visualize, understand and export MongoDB records.', 'Python', false],
    ['Disaster-Message-Classification', 'Classifying disaster-response messages.', 'Jupyter Notebook', false],
    ['Language-Detection', 'Detecting the language of a piece of text.', 'Jupyter Notebook', false],
  ];
  const repoIcon = '<svg viewBox="0 0 16 16"><path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.71 1.71.75.75 0 0 1-1.06 1.06A2.49 2.49 0 0 1 2 11.5zm10.5-1h-8a1 1 0 0 0-1 1v6.71A2.5 2.5 0 0 1 4.5 9h8zM5 12.25V16l1.5-1 1.5 1v-3.75z"/></svg>';
  $('#repos').innerHTML = repos.map(([name, desc, lang, pinned]) => `
    <a class="repo" href="${GH}${name}" target="_blank" rel="noopener">
      <div class="repo__top">${repoIcon}<span class="repo__name">${name}</span>${pinned ? '<span class="repo__pin">Pinned</span>' : ''}</div>
      <p>${desc}</p>
      <span class="repo__lang"><i style="background:${langColor[lang] || '#888'}"></i>${lang}</span>
    </a>`).join('');

  /* ---------- PDF viewer (resume + certificates) ----------
     Renders PDFs with PDF.js so they display the same on every device
     (mobile browsers often can't show PDFs inside a page). Loaded on first use. */
  const PDFJS_VER = '3.11.174';
  const PDFJS_BASE = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VER}/`;
  const modal = $('#certModal'), pdfView = $('#pdfView');
  const dlBtn = $('#certDownload'), verifyBtn = $('#certVerify');
  let lastFocus = null, renderToken = 0, pdfjsPromise = null, currentPdf = null, resizeTimer = null, zoom = 1;
  const ZOOMS = [1, 1.25, 1.5, 2, 2.5, 3];

  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (!pdfjsPromise) {
      pdfjsPromise = new Promise((resolve, reject) => {
        const sc = document.createElement('script');
        sc.src = PDFJS_BASE + 'pdf.min.js';
        sc.onload = () => {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_BASE + 'pdf.worker.min.js';
          resolve(window.pdfjsLib);
        };
        sc.onerror = () => { pdfjsPromise = null; reject(new Error('PDF.js failed to load')); };
        document.head.appendChild(sc);
      });
    }
    return pdfjsPromise;
  }

  async function renderPdf(src) {
    const token = ++renderToken;
    if (!pdfView.querySelector('canvas')) pdfView.innerHTML = '<div class="pdf-loading"><span class="spinner"></span>Loading document…</div>';
    try {
      const pdfjsLib = await loadPdfJs();
      if (!currentPdf || currentPdf.src !== src) {
        const doc = await pdfjsLib.getDocument(src).promise;
        currentPdf = { src, doc };
      }
      if (token !== renderToken) return;
      const { doc } = currentPdf;
      const frag = document.createDocumentFragment();
      const width = Math.min(pdfView.clientWidth - 32, 900) * zoom;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n);
        if (token !== renderToken) return;
        const base = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale: (width / base.width) * dpr });
        const canvas = document.createElement('canvas');
        canvas.className = 'pdf-page';
        canvas.width = Math.floor(vp.width);
        canvas.height = Math.floor(vp.height);
        canvas.style.width = Math.floor(vp.width / dpr) + 'px';
        canvas.setAttribute('aria-label', `Page ${n} of ${doc.numPages}`);
        await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
        if (token !== renderToken) return;
        frag.appendChild(canvas);
      }
      pdfView.innerHTML = '';
      pdfView.appendChild(frag);
    } catch (err) {
      if (token !== renderToken) return;
      pdfView.innerHTML = `<div class="pdf-error"><p>Couldn't display this document here.</p>
        <a class="btn btn--primary btn--sm" href="${src}" target="_blank" rel="noopener">Open in a new tab ↗</a></div>`;
    }
  }

  function openPdf({ src, title, verify, download }) {
    lastFocus = document.activeElement;
    $('#certTitle').textContent = title || 'Document';
    dlBtn.href = src;
    dlBtn.setAttribute('download', download || src.split('/').pop());
    verifyBtn.hidden = !verify;
    if (verify) verifyBtn.href = verify;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    pdfView.scrollTop = 0;
    setZoom(1, false);
    $('[data-close].icon-btn', modal).focus();
    renderPdf(src);
  }

  function setZoom(z, rerender = true) {
    zoom = z;
    $('#zoomLevel').textContent = Math.round(z * 100) + '%';
    $('#zoomOut').disabled = z <= ZOOMS[0];
    $('#zoomIn').disabled = z >= ZOOMS[ZOOMS.length - 1];
    pdfView.classList.toggle('zoomed', z > 1);
    if (rerender && currentPdf) renderPdf(currentPdf.src);
  }
  $('#zoomIn').addEventListener('click', () => { const i = ZOOMS.indexOf(zoom); if (i < ZOOMS.length - 1) setZoom(ZOOMS[i + 1]); });
  $('#zoomOut').addEventListener('click', () => { const i = ZOOMS.indexOf(zoom); if (i > 0) setZoom(ZOOMS[i - 1]); });

  function closePdf() {
    renderToken++;
    modal.hidden = true;
    pdfView.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  $$('[data-cert]').forEach(el => el.addEventListener('click', () =>
    openPdf({ src: el.dataset.cert, title: el.dataset.title, verify: el.dataset.verify })));
  $$('[data-close]', modal).forEach(el => el.addEventListener('click', closePdf));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closePdf(); });
  addEventListener('resize', () => {
    if (modal.hidden || !currentPdf) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => renderPdf(currentPdf.src), 250);
  });

  /* ---------- Resume menu: View / Download ---------- */
  const resumeMenu = $('#resumeMenu'), resumeBtn = $('#resumeBtn'), resumeList = $('#resumeList');
  function setResumeMenu(open) {
    resumeList.hidden = !open;
    resumeBtn.setAttribute('aria-expanded', String(open));
    resumeMenu.classList.toggle('open', open);
    if (open) $('.resume-menu__item', resumeList).focus();
  }
  resumeBtn.addEventListener('click', e => { e.stopPropagation(); setResumeMenu(resumeList.hidden); });
  document.addEventListener('click', e => { if (!resumeMenu.contains(e.target)) setResumeMenu(false); });
  resumeList.addEventListener('keydown', e => {
    const items = $$('.resume-menu__item', resumeList), i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
    if (e.key === 'Escape') { setResumeMenu(false); resumeBtn.focus(); }
  });
  $('#resumeView').addEventListener('click', e => {
    const el = e.currentTarget;
    setResumeMenu(false);
    openPdf({ src: el.dataset.pdf, title: el.dataset.title, download: el.dataset.download });
  });
  $('#resumeDownload').addEventListener('click', () => {
    setResumeMenu(false);
    showToast('Downloading resume…');
  });


  /* ---------- Tech marquee: duplicate the group for a seamless loop ---------- */
  const mTrack = $('.marquee__track');
  if (mTrack) mTrack.appendChild($('.marquee__group', mTrack).cloneNode(true));

  /* ---------- Section labels: "decode" effect when they scroll into view ---------- */
  if (!reduceMotion) {
    const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$<>/=+*';
    const decode = el => {
      const final = el.dataset.text || el.textContent;
      el.dataset.text = final;
      const start = performance.now(), dur = 900;
      (function frame(now) {
        const p = Math.min(1, (now - start) / dur);
        const fixed = Math.floor(p * final.length);
        let out = '';
        for (let i = 0; i < final.length; i++) {
          const ch = final[i];
          out += i < fixed || ch === ' ' || ch === '·' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out;
        if (p < 1) requestAnimationFrame(frame); else el.textContent = final;
      })(start);
    };
    const eyeObs = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { decode(e.target); eyeObs.unobserve(e.target); }
    }), { threshold: 0.8 });
    $$('.eyebrow').forEach(el => eyeObs.observe(el));
  }

  /* ---------- Hero photo: gentle scroll parallax ---------- */
  const photo = $('.photo');
  if (photo && !reduceMotion) {
    let ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < innerHeight * 1.2) photo.style.setProperty('--py', Math.min(y * 0.12, 90).toFixed(1) + 'px');
        ticking = false;
      });
    }, { passive: true });
  }

  $('#year').textContent = new Date().getFullYear();
})();
