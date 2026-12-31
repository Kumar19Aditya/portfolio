(() => {
  // Shared character, with a different outfit and prop for each milestone.
  const scenes = {
    school: ['#ff8656', '#ffe5b3', `
      <path fill="#fff9ec" d="M37 91q17-5 33 6 16-11 33-6l-4 28q-14-3-29 3-15-6-29-3Z"/>
      <path d="M70 97v24m-25-22 17 3m-16 4 16 3m15-7 17-3m-16 10 15-3"/>
      <g class="prop"><path fill="#fff" d="M102 41h13m-10 0v14L93 75q-3 7 5 7h22q8 0 4-7l-12-20V41"/>
      <path fill="#58bcae" d="M100 65q7-4 18 1l6 10q3 6-5 6H98q-8 0-5-7Z"/><circle cx="115" cy="30" r="4" fill="#fff"/></g>`],
    graduate: ['#363754', '#c5d8ff', `
      <path fill="#fff" d="m55 78 15 36 15-36-15 8Z"/>
      <g class="prop"><path fill="#343451" d="M44 27v-9h52v9l-26 5Z"/><path fill="#514d77" d="m28 15 42-13 42 13-42 11Z"/>
      <path d="M106 17v22" stroke="#ef8a27"/><path fill="#ffbd38" d="m106 34-4 11h8Z"/></g>
      <g transform="rotate(-28 95 101)"><rect fill="#fff8de" x="68" y="94" width="54" height="15" rx="6"/><path fill="#ff6536" d="M89 94h10v15H89Z"/></g>`],
    intern: ['#6ac4b7', '#c3ebe2', `
      <g class="prop"><path fill="#fff" d="M13 35q0-12 14-12t14 12v5q0 10-14 10l-6 6v-6q-8-2-8-10Z"/><path d="M22 34a5 5 0 1 1 6 5v2m0 4h.1"/></g>
      <path fill="#fdf8ed" d="M41 90h58l-5 31H46Z"/><path fill="#ff6939" d="m70 100 6 6-6 6-6-6Z"/>`],
    associate: ['#ff8450', '#ffdbbf', `
      <path d="m55 79 15 29 15-29" fill="none"/><rect fill="white" x="60" y="103" width="20" height="14" rx="2"/>
      <g class="prop"><rect fill="#fffcf2" x="83" y="63" width="49" height="41" rx="5"/>
      <path stroke="#238e82" stroke-width="6" d="M94 94v-6m12 6V83m12 11V77"/><path d="m91 81 11-8 6 2 12-7"/></g>`],
    scientist: ['#363754', '#ffdf9c', `
      <path fill="#fff" d="m52 77 18 44 18-44-18 6Z"/><path fill="#ff6031" d="m70 83 6 6-4 5 3 14-5 11-5-11 3-14-4-5Z"/>
      <g class="prop" transform="translate(100 20) rotate(26 12 25)">
      <path fill="#ed6944" d="M6 34q-13 5-9 20l13-9h7l13 9q4-15-9-20Z"/>
      <path fill="#fff" d="M13 0Q-4 18 6 44h14Q30 18 13 0Z"/><circle cx="13" cy="24" r="6" fill="#70d7d0"/>
      <path fill="#ff9938" d="M8 48q-1 7 5 15 6-8 5-15Z"/></g>`]
  };
  for (const card of document.querySelectorAll('[data-scene]')) {
    const [shirt, sky, props] = scenes[card.dataset.scene];
    card.insertAdjacentHTML('afterbegin', `<svg class="cartoon" viewBox="0 0 140 136" aria-hidden="true" fill="none" stroke="#25202b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
      <circle cx="70" cy="72" r="56" fill="${sky}" stroke="none"/>
      <ellipse cx="70" cy="122" rx="54" ry="5" fill="#26202a" opacity=".14" stroke="none"/>
      <g class="character">
        <path fill="${shirt}" d="M32 120q2-46 38-46t38 46Z"/>
        <path fill="#c77d53" d="M60 67v13q10 12 20 0V67Z"/>
        <g class="nod">
          <path fill="#e69c6c" d="M41 46C28 39 29 61 43 61Q47 78 70 78T97 61C111 61 112 39 99 46V23H41Z"/>
          <path fill="#302935" d="M41 51Q28 27 44 20L39 13Q55 17 67 9 82 3 96 17q14 7 3 34l-6-17-8-7Q75 38 49 36Z"/>
          <path d="M52 44q5-4 10-1m16 0q5-3 10 1M64 65q6 6 12 0"/>
          <path stroke-width="5" d="M57 51v3m26-3v3"/>
          <path stroke="#cb6948" d="M48 59h6m32 0h6M69 55l-2 4h4"/>
        </g>
        ${props}
        <path d="M29 121h82"/>
      </g>
      <g class="spark" fill="#ff813d"><path d="m22 64 3 8 7 3-7 3-3 8-3-8-7-3 7-3Z"/><path d="M117 9v12m-6-6h12"/></g>
    </svg>`);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('playing', entry.isIntersecting);
    }
  }, { threshold: .16 });
  document.querySelectorAll('.journey, .edu__card').forEach(el => observer.observe(el));
})();
