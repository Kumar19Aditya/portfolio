(() => {
  const menu = document.querySelector('#demoMenu');
  const panel = document.querySelector('#demoPanel');
  const projects = [
    ['CiteLens', 'Document Q&A', 'CiteLens', 'FastAPI · BGE-M3 · Qdrant · Groq',
      'Where did that number come from? Ask a question about a long report, then follow the citation to the passage behind the answer.',
      'How citations work', 'CiteLens searches for both exact terms and related ideas. It highlights the source on the original page, even for scanned documents. You can also compare a draft with a reference document to find claims that conflict or lack evidence.', documents],
    ['RMS', 'Hotel room service', 'RMS', 'React · FastAPI · WebSockets',
      'A guest scans the QR code in their hotel room. The kitchen already knows where to deliver. Build a breakfast order for room 204 and see the ticket the chef receives.',
      'What happens to the last portion?', 'Placing an order reserves each dish immediately. If the guest cancels before the kitchen accepts, those portions go back on the menu. Guests can track delivery as the kitchen updates the estimated time.', orders],
    ['Content Verifier', 'Regulatory review', 'Content-Verifier', 'React · FastAPI · Qdrant · MongoDB · Groq',
      'A health authority asks a question. Does the evidence support the proposed reply? Compare three draft answers with the same source and see which one is ready for review.',
      'How a reply gets approved', 'The copilot separates questions in a letter, finds exact quotes and checks numbers against source documents and earlier replies. Serious conflicts block approval. A separate reviewer signs the final version. The app never sends it to a regulator.', verifyContent],
    ['Disaster messages', 'Multi-label classification', 'Disaster-Message-Classification', 'Python · NLTK · scikit-learn · Streamlit',
      'A flooded bridge can mean both a weather emergency and a blocked supply route. Choose a message to see the different needs a single report can reveal.',
      'Why one label falls short', 'The pipeline turns words into weighted features and evaluates several categories for each message. A request for food and water can surface in both queues without forcing a choice between them.', messages],
    ['Resume checker', 'Job classification', 'Resume-Checker-using-NLP', 'Python · NLTK · Logistic regression · Streamlit',
      'Which role does your resume suggest? Pick a target job and switch between skill profiles to see when the predicted category changes.',
      'What a mismatch means', 'The app reads PDF and DOCX resumes and compares the category predicted from the text with the role you chose. A mismatch can prompt a second look at how you describe your experience. It does not measure your qualifications.', resumes],
    ['Customer churn', 'Neural networks', 'Churn-Classification-ANN', 'Python · Neural network · Streamlit',
      'Which customers might leave? Change activity and product count for a fictional banking customer to compare example risk estimates.',
      'How to read the estimate', 'The full app converts categories such as geography into numbers and scales inputs before a neural network estimates the probability of leaving. The preview uses preset examples. A change in risk alone cannot explain why a customer leaves.', churn]
  ];

  // All HTML comes from the fixed examples below. No visitor data is collected.
  let active = 0;
  function showProject(index) {
    active = index;
    document.querySelector('#projectType').textContent = projects[index][1];
    document.querySelector('#cloud').dispatchEvent(new CustomEvent('shape', { detail: index }));
    const [title, , slug, stack, description, question, detail, render] = projects[index];
    Array.from(menu.children).forEach((btn, i) => btn.setAttribute('aria-pressed', i === index));
    document.querySelector('#demoCount').textContent = '0' + (index + 1) + ' / 06';
    panel.innerHTML = `<div class="scene">
      <div class="demo-title"><h3>${title}</h3><a href="https://github.com/Kumar19Aditya/${slug}" target="_blank" rel="noopener">GitHub ↗</a></div>
      <div class="stack">${stack}</div><p>${description}</p>
      <div class="sample"></div>
      <details class="project-note"><summary>${question}</summary><p>${detail}</p></details></div>`;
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
      const indices = Array.from(box.querySelectorAll('select'), s => s.selectedIndex);
      if (indices.some(index => index < 0)) return;
      result.innerHTML = update(...indices);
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

  function verifyContent(box) {
    const drafts = [
      ['Four sites took part.', 'Conflict found', 'The report lists three sites. Resolve the discrepancy before approval.'],
      ['Three sites took part.', 'Supported by the source', 'The count matches. An independent reviewer can now check the draft.'],
      ['Three sites in Delhi took part.', 'Evidence missing', 'The report confirms the count but gives no locations. Remove the city or supply another source.']
    ];
    choices(box, '<small>Fictional study report · Page 6</small><blockquote>“The study ran at three sites.”</blockquote>' +
      select('Check a draft reply', drafts.map(draft => draft[0])), i => {
      const [, verdict, reason] = drafts[i];
      return `<strong>${verdict}</strong><div>${reason}</div>`;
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
  const requested = new URLSearchParams(location.search).get('project');
  showProject(Math.max(0, projects.findIndex(([, , slug]) => slug === requested)));
})();
