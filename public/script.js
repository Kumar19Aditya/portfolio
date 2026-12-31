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
  const timelineFill = $('#timelineFill');

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 20);
    const fraction = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    progress.style.width = (fraction * 100) + '%';

    let current = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top <= innerHeight * 0.35) current = s.id; });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));

    // timeline fill follows scroll
    const r = timelineFill.parentElement.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    timelineFill.style.height = pct * 100 + '%';
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  new ResizeObserver(onScroll).observe(document.body);
  onScroll();

  const burger = $('#burger'), navLinks = $('#navLinks');
  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    const open = navLinks.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  links.forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('open');
    navLinks.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Open menu');
  }));

  const clock = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata'
  });
  function updateTime() { $('#localTime').textContent = clock.format(new Date()) + ' IST'; }
  updateTime();
  setInterval(updateTime, 10000);

  // Draw the portrait signal and six project illustrations once at high resolution.
  function drawPlot(canvas, kind) {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    ctx.scale(width, height);
    ctx.lineWidth = 1.6 / width;
    ctx.strokeStyle = kind < 0 ? '#736e656e' : '#fff9eabf';
    for (let row = 0; row < 36; row++) {
      const t = row / 35;
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const x = i / 240;
        const a = x * Math.PI * 2;
        let y;
        switch (kind) {
          case 0: y = .88 - .56 * Math.exp(-70 * (x - .28 - .44*t)**2) - .3*t; break;
          case 1: ctx.ellipse(.5, .5, .29, .15, Math.PI*t, 0, Math.PI*2); break;
          case 2: y = .5 + (t-.5)*(.93-.86*x) + .13*Math.sin(a*2); break;
          case 3: y = .72 - .42*x + .55*(t-.5) + .09*Math.sin(3*a+t*4); break;
          case 4: y = .28 + .45*t + .23*Math.sin(9*a+t)*Math.exp(-45*(x-.6)**2); break;
          case 5: y = .3 + .44*t + .15*Math.cos(4*a+t*7); break;
          default: y = .56 + .16*Math.sin(a*1.7+t*2) + .24*(t-.5) - .19*x;
        }
        if (kind === 1) break;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  drawPlot($('#waves'), -1);
  $$('.plot').forEach(drawPlot);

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
  });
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
    ['Selenium & Web Scraping', 'data', [['GitHub projects', 'Selenium with Python and web-scraping notebooks']]],
    ['MongoDB & Qdrant', 'data', [['GitHub projects', 'CiteLens and Content Verifier use Qdrant for search and MongoDB for records.']]],
    ['AI Chatbot Development', 'genai', [[IV, 'Agentic AI chatbot orchestrating LLM tools']]],
    ['Machine Learning', 'ml', [[IV, 'Models deployed on AWS SageMaker'], [IS, 'ML on spacecraft telemetry'], [CT, 'Regression & classification']]],
    ['Predictive Modeling', 'ml', [[IV, 'Predictive models for business decisions'], [CT, 'Scikit-learn models']]],
    ['Time Series Analysis', 'ml', [[IS, 'Subsystem telemetry time series']]],
    ['Anomaly Detection', 'ml', [[IS, 'Flagging deviations for pre-launch health monitoring']]],
    ['Market Mix Modeling', 'analytics', [[IV, 'Quantifying marketing spend impact across channels']]],
    ['Regression', 'ml', [[IV, 'Market Mix Models'], [CT, 'Regression on government datasets']]],
    ['Feature Engineering', 'tools', [[IV, 'Feature pipelines for ML models'], [IS, 'Features from telemetry readings']]],
    ['Statistical Analysis', 'analytics', [[IV, 'Marketing & business analytics'], [CT, 'Statistical reports for stakeholders']]],
    ['Python', 'tools', [[IV, 'GenAI + ML development'], [IS, 'Anomaly detection models'], [CT, 'Data cleaning & EDA']]],
    ['Pandas', 'tools', [[IV, 'End-to-end data analysis'], [CT, 'Cleaning government datasets']]],
    ['NumPy', 'tools', [[CT, 'Numerical analysis & EDA'], [IV, 'Data transformation']]],
    ['Scikit-learn', 'tools', [[CT, 'Regression & classification'], [IS, 'ML models on telemetry']]],
    ['AWS SageMaker', 'tools', [[IV, 'Deploying ML models & GenAI tools to production']]],
    ['Git & GitHub', 'tools', [[IV, 'Version control for ML & GenAI code']]],
    ['SQL', 'data', [[CT, 'Part of the Data Analytics course'], [GG, 'Querying data for analysis']]],
    ['Big Data', 'data', [[SM, 'Handling and analysing large datasets']]],
    ['Hadoop', 'data', [[SM, 'Distributed storage & processing']]],
    ['Spark', 'data', [[SM, 'Large-scale data processing']]],
    ['R', 'tools', [[GG, 'Data analysis with R programming']]],
    ['Power BI', 'analytics', [[IV, 'Business data visualization'], [SM, 'Visualizing big-data insights']]],
    ['Tableau', 'analytics', [[CT, 'Stakeholder dashboards'], [GG, 'Sharing data through visualization']]],
    ['Excel', 'analytics', [[CT, 'Advanced Excel for data cleaning and exploration'], [GG, 'Spreadsheets for analysis']]],
    ['EDA', 'analytics', [[IV, 'Raw business data → insights'], [CT, 'Missing-value handling & exploration']]],
    ['Data Visualization', 'analytics', [[IV, 'Communicating insights'], [CT, 'Trend dashboards']]],
  ];
  const domains = [
    ['genai', 'Generative AI', 'Search, language models and agents'],
    ['ml', 'Machine learning', 'Prediction and anomaly detection'],
    ['data', 'Data engineering', 'Collection, storage and processing'],
    ['analytics', 'Analytics & BI', 'Statistics, reporting and visualization'],
    ['tools', 'Programming & ML tools', 'Libraries, deployment and version control']
  ];
  const domainMenu = $('#domains');
  const examples = $('#examples');
  function showDomain(key) {
    const items = skills.filter(([, category]) => category === key);
    for (const button of domainMenu.children) {
      button.setAttribute('aria-pressed', button.dataset.key === key);
    }
    examples.innerHTML = items.map(([name, , uses], i) => `
      <details name="application" style="--row:${i}" ${i === 0 ? 'open' : ''}>
        <summary>${name}</summary>
        <ul>${uses.map(([where, how]) => `<li><b>${where}</b>${how}</li>`).join('')}</ul>
      </details>`).join('');
  }
  domains.forEach(([key, title, description], i) => {
    const button = document.createElement('button');
    button.dataset.key = key;
    button.setAttribute('aria-controls', 'examples');
    button.innerHTML = `<span>0${i+1}</span><b>${title}<small>${description}</small></b>`;
    button.onclick = () => showDomain(key);
    domainMenu.append(button);
  });
  showDomain('genai');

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
    { src: 'GitHub', text: "Try six sample demos under Work, including CiteLens, RMS, Content Verifier, disaster message classification, resume screening and churn prediction. Source code is at github.com/Kumar19Aditya.", extra: 'github repos repositories code projects open source personal side portfolio nlp deep learning' },
    { src: 'Content Verifier', text: "Content Verifier helps teams draft replies to health authorities. It checks claims against exact quotes from source documents and earlier responses, flags conflicts and requires independent review. Try the sample under Work or see github.com/Kumar19Aditya/Content-Verifier.", extra: 'content verifier regulatory copilot evidence approval contradiction' },
    { src: 'CiteLens', text: "CiteLens answers questions about long documents using hybrid retrieval with BGE-M3, Qdrant, MongoDB, FastAPI and Groq.", extra: 'citelens document search rag' },
    { src: 'RMS', text: "RMS lets hotel guests scan a QR code to order room service. The React and FastAPI app uses MongoDB and updates kitchen orders through WebSockets.", extra: 'rms hotel restaurant food ordering' },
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
  if (CHAT_ENDPOINT) $('#chatMode').textContent = 'AI with resume search';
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
  const route = $('#flightRoute');
  // Use the exact same curve for the plane and the dashed trail.
  $('.flight__plane').style.offsetPath = `path("${route.getAttribute('d')}")`;
  const copyTimers = new WeakMap();
  $$('[data-copy]').forEach(el => el.addEventListener('click', async () => {
    const value = el.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      clearTimeout(copyTimers.get(el));
      el.classList.add('copied');
      copyTimers.set(el, setTimeout(() => el.classList.remove('copied'), 1800));
      showToast(`${el.dataset.label || 'Text'} copied to clipboard ✓`);
    }
    catch { showToast(value); }
  }));
  /* Contact form → Web3Forms → your Gmail inbox */
  const WEB3FORMS_KEY = (window.APP_CONFIG || {}).web3formsKey || '';
  const contactForm = $('#contactForm'), formNote = $('#formNote');
  const sendBtn = $('button[type="submit"]', contactForm);
  const draft = $('#emailDraft');
  const sendLabel = $('span', sendBtn);
  const fields = $$('input:not(.hp), textarea', contactForm);
  const idleLabel = WEB3FORMS_KEY ? 'Send message' : 'Prepare email';
  const hint = WEB3FORMS_KEY ? '' : 'You’ll send the draft from your email app.';
  const recipient = 'kumar.aditya.datascientist@gmail.com';
  for (let i = 0; i < 20; i++) {
    const spark = document.createElement('i');
    spark.style.setProperty('--angle', (i * 18) + 'deg');
    spark.style.setProperty('--distance', (55 + i % 4 * 16) + 'px');
    $('.sparks', contactForm).append(spark);
  }

  function formState(state, label, message) {
    contactForm.dataset.state = state;
    sendLabel.textContent = label;
    formNote.textContent = message;
    draft.hidden = state !== 'draft';
    if (draft.hidden) draft.removeAttribute('href');
    sendBtn.disabled = state === 'sending';
    fields.forEach(field => field.readOnly = sendBtn.disabled);
  }
  formState('idle', idleLabel, hint);
  contactForm.addEventListener('input', e => {
    e.target.setCustomValidity('');
    if (!sendBtn.disabled) formState('idle', idleLabel, hint);
  });

  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (sendBtn.disabled) return;
    for (const field of fields) {
      if (!field.value.trim()) {
        field.setCustomValidity('Please enter a value.');
        field.reportValidity();
        return;
      }
    }
    const formData = new FormData(contactForm);
    const name = formData.get('name').trim();
    const subject = 'Portfolio message from ' + name;
    if (!WEB3FORMS_KEY) {
      if (contactForm.dataset.state === 'draft') {
        draft.click();
        return;
      }
      const body = formData.get('message').trim() + '\n\n' + name + '\n' + formData.get('email');
      draft.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      formState('draft', 'Draft ready', 'Finish sending in your email app.');
      draft.focus({ preventScroll: true });
      draft.scrollIntoView({block:'nearest', behavior:reduceMotion ? 'instant' : 'smooth'});
      return;
    }

    formData.append('access_key', WEB3FORMS_KEY);
    formData.append('subject', subject);
    formData.append('from_name', 'Kumar Aditya Portfolio');
    formState('sending', 'Sending…', 'Sending your message…');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', body: formData, headers: { Accept: 'application/json' },
        signal: controller.signal
      });
      const data = await res.json();
      if (res.ok && data?.success === true) {
        contactForm.reset();
        formState('sent', 'Message sent', 'Thanks, ' + name.split(/\s+/)[0] + '! I’ll get back to you soon.');
      } else {
        formState('error', 'Try again', 'Message not accepted. Please retry or email ' + recipient + '.');
      }
    } catch {
      formState('error', 'Try again', 'Couldn’t confirm delivery. Your message is still here.');
    } finally {
      clearTimeout(timeout);
    }
  });

  /* ---------- GitHub repos ---------- */
  const GH = 'https://github.com/Kumar19Aditya/';
  const langColor = { 'Jupyter Notebook': '#DA5B0B', Python: '#3572A5' };
  const repos = [
    ['Machine-Learning', 'How do you improve a model? Explore notebooks on feature engineering, tuning and combining predictions from several models.', 'Jupyter Notebook', true],
    ['Fake-News-Detection-Using-NLP', 'Follow a headline from raw text to a model prediction. See how cleaning links and punctuation changes the inputs to a news classifier.', 'Jupyter Notebook', true],
    ['Multiple-Disease-Prediction-Project', 'Explore five prediction models in one Streamlit app. Compare the inputs each model uses, from diabetes to stroke, with the training notebooks alongside.', 'Jupyter Notebook', true],
    ['Selenium-Using-Python', 'Automate a browser step by step. Four notebooks cover finding page elements, filling forms, choosing options and responding to JavaScript alerts.', 'Jupyter Notebook', true],
    ['Language-Detection', 'How much text does a model need to recognize a language? Follow a PyTorch experiment built around samples of 10, 25 and 50 words.', 'Jupyter Notebook', false],
  ];
  const repoIcon = '<svg viewBox="0 0 16 16"><path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.71 1.71.75.75 0 0 1-1.06 1.06A2.49 2.49 0 0 1 2 11.5zm10.5-1h-8a1 1 0 0 0-1 1v6.71A2.5 2.5 0 0 1 4.5 9h8zM5 12.25V16l1.5-1 1.5 1v-3.75z"/></svg>';
  // Decorative branch paths, independent of repository activity.
  function branches(index) {
    const start = 24 + 12 * index;
    const end = 230 - 9 * index;
    const y = index % 2 ? 54 : 10;
    const fork = `M${start} 32 C${start+16} 32 ${start+12} ${y} ${start+32} ${y} H${end-32} C${end-12} ${y} ${end-16} 32 ${end} 32`;
    return `<svg class="branches" viewBox="0 0 260 64" aria-hidden="true">
      <path pathLength="1" d="M0 32H260"/>
      <path pathLength="1" d="${fork}"/>
      ${[[start,32],[start+47,y],[end-44,y],[end,32],[125,32]].map(([x,y]) =>
        `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}
      <path class="signal" pathLength="1" d="${fork}"/>
    </svg>`;
  }

  $('#repos').innerHTML = repos.map(([name, desc, lang, pinned], i) => `
    <a class="repo" href="${GH}${name}" target="_blank" rel="noopener" style="--delay:${i*85}ms">
      <div class="repo__top">${repoIcon}${pinned ? '<span class="repo__pin">Pinned</span>' : ''}<span class="repo__arrow" aria-hidden="true">↗</span></div>
      <h4>${name.replaceAll('-', ' ')}</h4>
      <p>${desc}</p>
      ${branches(i)}
      <span class="repo__lang"><i style="background:${langColor[lang] || '#888'}"></i>${lang}</span>
    </a>`).join('');

  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  $$('.repo').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (motionPreference.matches || e.pointerType !== 'mouse') return;
      const bounds = card.getBoundingClientRect();
      const x = (e.clientX - bounds.left) / bounds.width;
      const y = (e.clientY - bounds.top) / bounds.height;
      card.style.setProperty('--spot', `${100*x}% ${100*y}%`);
      card.style.setProperty('--tilt', `rotateX(${(0.5-y)*8}deg) rotateY(${(x-0.5)*10}deg)`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--tilt');
      card.style.removeProperty('--spot');
    });
  });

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

  $$('.cert').forEach(card => {
    const front = $('.cert__front', card);
    const back = $('.cert__back', card);
    function flip(open) {
      card.classList.toggle('flipped', open);
      front.setAttribute('aria-expanded', String(open));
      front.inert = open;
      back.inert = !open;
      (open ? $('button', back) : front).focus({ preventScroll: true });
    }
    front.addEventListener('click', () => flip(true));
    $('.cert__return', card).addEventListener('click', () => flip(false));
    card.addEventListener('keydown', event => {
      if (event.key === 'Escape' && modal.hidden && !back.inert) flip(false);
    });
  });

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


  $('#year').textContent = new Date().getFullYear();
})();
