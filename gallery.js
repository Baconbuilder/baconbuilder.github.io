const galleries = {
  pos: [
    ['order', 'Order entry'],
    ['floor', 'Floor plan', 'Café tables and takeaway orders in the POS demo'],
    ['checkout', 'Checkout', 'Cash checkout with amount tendered and change due'],
    ['report', 'Sales report', 'Weekly sales, popular items and peak hours in the demo café']
  ],
  bass: [
    ['player', 'Tab player'],
    ['mixer', 'Mixer', 'Bass tablature with the audio mixer controls open']
  ],
  takao: [
    ['wufu-3', 'Wufu 4th Rd'],
    ['guyuan', 'Guyuan St', 'Riding down the reconstructed Guyuan Street'],
    ['nsysu-roof', 'NSYSU roof', 'Sunset on the university rooftop in Lost in Takao'],
    ['wufu-qixian-intersection', 'Qixian Rd', 'Scooter at the intersection of Wufu and Qixian roads']
  ]
};

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
for (const [id, slides] of Object.entries(galleries)) {
  const project = document.getElementById(id);
  const figure = project.querySelector('figure');
  const first = figure.querySelector('img');
  const stage = document.createElement('div');
  stage.className = 'frames';
  const images = slides.map(([file, title, alt], i) => {
    const image = i ? new Image() : first;
    image.loading = 'lazy';
    if (i) {
      image.alt = alt;
      image.src = 'assets/' + file + '.webp';
    }
    stage.append(image);
    return image;
  });
  const bar = document.createElement('figcaption');
  const caption = document.createElement('span');
  const toggle = document.createElement('button');
  toggle.className = 'rotation';
  bar.append(caption, toggle);
  figure.setAttribute('aria-label', project.querySelector('h3').textContent + ' screenshots');
  figure.append(stage, bar);
  let index = 0, paused = reduced.matches, visible = false, timer;
  const controls = slides.map(([, title], i) => {
    const button = document.createElement('button');
    button.className = 'marker';
    button.title = 'Show ' + title;
    button.setAttribute('aria-label', button.title);
    button.onclick = () => { paused = true; show(i); };
    bar.append(button);
    return button;
  });
  function schedule() {
    clearTimeout(timer);
    if (visible && !paused && !document.hidden) {
      timer = setTimeout(() => show((index + 1) % slides.length), 3000);
    }
  }
  function show(next) {
    index = next;
    images.forEach((image, i) => {
      image.setAttribute('aria-hidden', String(i !== index));
      controls[i].setAttribute('aria-pressed', String(i === index));
    });
    caption.setAttribute('aria-live', paused ? 'polite' : 'off');
    caption.textContent = slides[index][1];
    toggle.title = paused ? 'Play slideshow' : 'Pause slideshow';
    toggle.setAttribute('aria-label', toggle.title);
    toggle.classList.toggle('paused', paused);
    schedule();
  }
  toggle.onclick = () => { paused = !paused; show(index); };
  figure.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) { paused = true; show(index); }
  });
  reduced.addEventListener('change', () => { if (reduced.matches) { paused = true; show(index); } });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.5;
    schedule();
  }, {threshold: 0.5}).observe(stage);
  show(0);
}
