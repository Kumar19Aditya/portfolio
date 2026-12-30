(() => {
  const menu = document.querySelector('#demoMenu');
  const panel = document.querySelector('#demoPanel');
  const projects = [
    ['CiteLens', 'Document Q&A', 'CiteLens', 'FastAPI · BGE-M3 · Qdrant · Groq',
      'Find answers in long documents with hybrid search. Pick a question to see the supporting passage.', documents],
    ['RMS', 'Hotel room service', 'RMS', 'React · FastAPI · WebSockets',
      'Scan a room QR code to order food. Try the guest menu and see what arrives in the kitchen.', orders],
    ['Mongo Explorer', 'Database tools', 'Mongo-Explorer-Qdrant-Explorer', 'Python · MongoDB',
      'Explore a collection of sample records and export the filtered results as JSON.', records],
    ['Disaster messages', 'Text classification', 'Disaster-Message-Classification', 'Python · NLP',
      'Sort incoming messages into response categories. Try the sample reports to see example labels.', messages],
    ['Resume checker', 'Job classification', 'Resume-Checker-using-NLP', 'Python · NLP · TF-IDF',
      'Compare a target role with an example job category inferred from a skills profile.', resumes],
    ['Customer churn', 'Neural networks', 'Churn-Classification-ANN', 'Python · ANN',
      'Explore how customer activity and product usage can change a sample churn estimate.', churn]
  ];

  // All HTML comes from the fixed examples below. No visitor data is collected.
  let active = 0;
  function showProject(index) {
    active = index;
    document.querySelector('#projectType').textContent = projects[index][1];
    document.querySelector('#cloud').dispatchEvent(new CustomEvent('shape', { detail: index }));
    const [title, , slug, stack, description, render] = projects[index];
    Array.from(menu.children).forEach((btn, i) => btn.setAttribute('aria-pressed', i === index));
    document.querySelector('#demoCount').textContent = '0' + (index + 1) + ' / 06';
    panel.innerHTML = `<div class="scene">
      <div class="demo-title"><h3>${title}</h3><a href="https://github.com/Kumar19Aditya/${slug}" target="_blank" rel="noopener">GitHub ↗</a></div>
      <div class="stack">${stack}</div><p>${description}</p>
      <div class="sample"></div></div>`;
    render(panel.querySelector('.sample'));
  }

  projects.forEach(([title, subtitle], i) => {
    const button = document.createElement('button');
    button.innerHTML = `<span>0${i+1}</span><b>${title}<small>${subtitle}</small></b>`;
    button.style.setProperty('--slot', i);
    button.setAttribute('aria-controls', 'demoPanel');
    button.onclick = () => showProject(i);
    menu.append(button);
  });

  // Update only the result so keyboard focus stays on the selected input.
  function choices(box, controls, update) {
    box.innerHTML = controls + '<div class="sample-result" role="status"></div>';
    const result = box.lastElementChild;
    function refresh() {
      result.innerHTML = update(...Array.from(box.querySelectorAll('select'), s => s.selectedIndex));
    }
    box.onchange = refresh;
    refresh();
  }

  function select(label, options) {
    return `<label>${label}<select>${options.map(s => '<option>' + s + '</option>').join('')}</select></label>`;
  }

  function documents(box) {
    const questions = [
      ['How much did delivery time improve?', 'Delivery was 12 minutes faster on average.', 'Average delivery time fell from 38 to 26 minutes.', 4],
      ['Which city led growth?', 'Pune led the expansion with 24% growth.', 'Order growth by city was Pune 24%, Delhi 17% and Jaipur 11%.', 7],
      ['What changed for returning customers?', 'Repeat orders rose by eight percentage points.', 'Repeat orders accounted for 42% of sales, up from 34%.', 9]
    ];
    choices(box, select('Ask the sample report', ['Delivery time', 'Regional growth', 'Repeat orders']), i => {
      const [question,answer,quote,page] = questions[i];
      return `<div class="full-example">${question}</div><strong>${answer}</strong><blockquote>“${quote}”</blockquote><small>Operations report.pdf · Page ${page}</small>`;
    });
  }

  function orders(box) {
    const items = [['Masala dosa', 160], ['Paneer wrap', 210], ['Filter coffee', 80]];
    const counts = [0,0,0];
    box.innerHTML = items.map(([name,price],i) => `<div class="order-row"><span>${name} · ₹${price}</span>
      <button aria-label="Remove ${name}">−</button><output>0</output><button aria-label="Add ${name}">+</button></div>`).join('') +
      '<button class="send-order" disabled>Send to kitchen</button>';
    const send = box.lastElementChild;
    box.querySelectorAll('.order-row').forEach((row,i) => {
      row.querySelectorAll('button').forEach((button,j) => {
        button.onclick = () => {
          counts[i] = Math.max(0, counts[i] + (j ? 1 : -1));
          row.querySelector('output').value = counts[i];
          const total = items.reduce((sum,item,k) => sum + counts[k]*item[1], 0);
          send.disabled = !total;
          send.textContent = 'Send to kitchen · ₹' + total;
        };
      });
    });
    send.onclick = () => {
      box.innerHTML = '<strong>Room 204 · Kitchen received your sample order</strong><p>' +
        items.map(([name],i) => counts[i] ? counts[i] + ' × ' + name : '').filter(Boolean).join(', ') +
        '</p><button>New order</button>';
      box.querySelector('button').onclick = () => orders(box);
    };
  }

  function records(box) {
    const data = ['Pune','Delhi','Pune','Jaipur'].map((city,i) => ({id: 401+i, city, orders: [12,23,34,18][i]}));
    const cities = ['All cities', ...new Set(data.map(r => r.city))];
    choices(box, select('Filter customers by city', cities), i => {
      const rows = data.filter(r => !i || r.city === cities[i]);
      return rows.map(r => `<div class="record">#${r.id} · ${r.city} · ${r.orders} orders</div>`).join('') +
        `<a download="sample-customers.json" href="data:application/json,${encodeURIComponent(JSON.stringify(rows,null,2))}">Export JSON ↓</a>`;
    });
  }

  function messages(box) {
    const examples = [
      ['The bridge is flooded and our road is blocked.', 'Flood · Transport · Infrastructure'],
      ['Families need clean water and food.', 'Request · Water · Food'],
      ['Our homes were damaged in the earthquake.', 'Earthquake · Buildings · Shelter']
    ];
    choices(box, select('Sample message', ['Road closure', 'Supply request', 'Earthquake damage']), i => '<div class="full-example">' + examples[i][0] + '</div><small>Example labels</small><strong>' + examples[i][1] + '</strong>');
  }

  function resumes(box) {
    const roles = ['Data Science','Java Developer','Web Designing'];
    choices(box, select('Target role', roles) + select('Sample skills', ['Python, Pandas, regression','Java, Spring Boot, Maven','HTML, CSS, Figma']), (role,profile) =>
      `<small>Example category</small><strong>${roles[profile]} · ${role === profile ? 'Matches target' : 'Different category'}</strong>`);
  }

  function churn(box) {
    choices(box, select('Active member', ['Yes','No']) + select('Products', ['One','Two']), (inactive,products) => {
      const rate = [[32,14],[68,45]][inactive][products];
      return `<small>Illustrative probability · preset values</small><strong>${rate}% churn risk</strong><div class="risk"><i style="width:${rate}%"></i></div>`;
    });
  }
  document.querySelector('#previous').onclick = () => showProject((active + projects.length - 1) % projects.length);
  document.querySelector('#next').onclick = () => showProject((active + 1) % projects.length);
  showProject(0);
})();
