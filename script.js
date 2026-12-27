// Өтініштер баратын WhatsApp нөмірі (тек цифрлар)
const WHATSAPP = '77717999150';
const PIXEL_ID = ''; // Meta Pixel ID осында жазылады

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Meta Pixel: ID жазылғанда ғана қосылады
if (PIXEL_ID) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', PIXEL_ID);
  fbq('track', 'PageView');
}
const track = (event) => window.fbq && fbq('track', event);

// Мерзімі бар мәтіндер: күні келгенде жасырылады немесе ауысады
$$('[data-until]').forEach((el) => {
  if (new Date() < new Date(el.dataset.until + 'T00:00:00+05:00')) return;
  if (el.dataset.after) el.textContent = el.dataset.after;
  else el.hidden = true;
});

// WhatsApp сілтемелері
const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
$$('[data-wa]').forEach((a) => {
  a.href = waLink(a.dataset.wa || 'Сәлеметсіз бе! Сабақтар туралы білгім келеді.');
  a.target = '_blank';
  a.rel = 'noopener';
  a.addEventListener('click', () => track('Contact'));
});

// Дәптердегі қателер
const note = $('#note');
const mistakes = $$('#sentence button');

function fix(word) {
  const wrong = document.createElement('s');
  const right = document.createElement('b');
  wrong.textContent = word.textContent;
  right.textContent = word.dataset.fix;
  word.replaceChildren(wrong, ' ', right);
  word.disabled = true;
}

function showResult(text) {
  const left = mistakes.filter((m) => !m.disabled).length;
  note.textContent = left
    ? `${text} Табылғаны: ${mistakes.length - left} / ${mistakes.length}`
    : 'Үш қате де табылды. Диагностикада балаңыздың дәл осындай тұстарын анықтаймыз.';
  if (!left) $('#reveal').hidden = true;
}

$('#sentence').addEventListener('click', (e) => {
  const word = e.target.closest('button, span');
  if (!word || word.disabled) return;
  if (word.tagName === 'SPAN') {
    showResult('Бұл сөз дұрыс жазылған.');
    return;
  }
  fix(word);
  showResult(word.dataset.note);
});

$('#reveal').addEventListener('click', () => {
  mistakes.filter((m) => !m.disabled).forEach(fix);
  showResult('');
});

// Таңдалған қиындықтар мен сабақтар формада көрінеді
const picked = (box) => $$(`${box} input:checked`);

function chips(target, inputs, emptyText, emptyHref) {
  if (!inputs.length) {
    const a = document.createElement('a');
    a.href = emptyHref;
    a.textContent = emptyText;
    $(target).replaceChildren(a);
    return;
  }
  $(target).replaceChildren(...inputs.map((input) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = input.value;
    b.setAttribute('aria-label', `${input.value}: алып тастау`);
    b.addEventListener('click', () => { input.checked = false; sync(); });
    return b;
  }));
}

function sync() {
  const problems = picked('#checks');
  const courses = picked('#shelf');
  chips('#chosen-courses', courses, 'Сөреден сабақ таңдау', '#courses');
  chips('#chosen-problems', problems, 'Қиындықтарды белгілеу', '#check');
  $('#count').textContent = problems.length ? `Белгіленгені: ${problems.length}` : '';
  $('#picked').textContent = courses.length
    ? `Таңдағаныңыз: ${courses.map((c) => c.value).join(', ')}`
    : 'Кітапты басып, бір немесе бірнеше сабақ таңдаңыз.';
}
$('#checks').addEventListener('change', sync);
$('#shelf').addEventListener('change', sync);
sync();

// Бөлімдер мен кітаптар экранға шыққанда бір рет жанданады
$$('#checks label, .contacts li').forEach((el) => {
  el.style.setProperty('--n', [...el.parentNode.children].indexOf(el));
});
if (!calm && 'IntersectionObserver' in window) {
  const watcher = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      setTimeout(() => e.target.classList.remove('wait'), e.target.matches('li') ? i * 80 : 0);
      watcher.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -22% 0px' });
  $$('.scene, #shelf li').forEach((el) => {
    el.classList.add('wait');
    watcher.observe(el);
  });
}

// Қар
if (!calm) {
  const flakes = innerWidth < 861 ? 26 : 54;
  const rand = (min, max) => min + Math.random() * (max - min);
  $('#snow').innerHTML = Array.from({ length: flakes }, (_, i) => {
    const big = i % 5 === 0;
    const size = big ? rand(22, 44) : rand(5, 13);
    const time = rand(9, 20);
    const css = `--x:${rand(0, 100).toFixed(1)}%;--s:${size.toFixed(0)}px;--d:${time.toFixed(1)}s;--w:-${rand(0, time).toFixed(1)}s`;
    return big
      ? `<svg class="ico" style="${css}"><use href="#i-flake"/></svg>`
      : `<i style="${css}"></i>`;
  }).join('');
}

// Сағат тілі сабақтан сабаққа жылжиды
{
  const marks = [...$('#clock').children];
  let turn = 0;
  const tick = () => {
    marks.forEach((m, i) => m.classList.toggle('on', i === turn % marks.length));
    $('.clock').style.setProperty('--turn', `${turn * 45}deg`);
    turn += 1;
  };
  tick();
  if (!calm) setInterval(tick, 1600);
}

// Мекенжайды көшіру
$('#copy').addEventListener('click', async (e) => {
  const button = e.currentTarget;
  try {
    await navigator.clipboard.writeText(button.dataset.text);
    button.textContent = 'Мекенжай көшірілді';
  } catch {
    button.textContent = 'Көшірілмеді, мәтінді белгілеп алыңыз';
  }
  setTimeout(() => { button.textContent = 'Мекенжайды көшіру'; }, 2500);
});

// Стористер: шексіз айналады, тінтуір немесе саусақ тигенде тоқтайды
{
  const strip = $('#reels');
  const originals = [...strip.children];
  for (let i = 0; i < 2; i++) {
    originals.forEach((li) => {
      const copy = li.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelector('a').tabIndex = -1;
      strip.append(copy);
    });
  }

  const step = () => originals[0].getBoundingClientRect().width;
  const loop = () => step() * originals.length;
  let pos = loop();
  let pausedUntil = 0;
  let held = false;
  let slide = null;
  let last = performance.now();
  strip.scrollLeft = pos;

  const wrapAround = () => {
    const width = loop();
    if (pos >= width * 1.5) pos -= width;
    else if (pos < width * 0.5) pos += width;
  };

  function frame(now) {
    const dt = Math.min(now - last, 50);
    last = now;
    if (slide) {
      const t = calm ? 1 : Math.max(0, Math.min((now - slide.start) / 350, 1));
      pos = slide.from + slide.by * (1 - (1 - t) ** 3);
      strip.scrollLeft = pos;
      if (t === 1) { slide = null; pausedUntil = now + 2500; }
    } else if (held || calm || now < pausedUntil) {
      pos = strip.scrollLeft;
    } else {
      pos += dt * 0.035;
      wrapAround();
      strip.scrollLeft = pos;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  const move = (dir) => {
    pos = slide ? slide.from + slide.by : strip.scrollLeft;
    wrapAround();
    slide = { from: pos, by: dir * step(), start: performance.now() };
  };
  $('#prev').addEventListener('click', () => move(-1));
  $('#next').addEventListener('click', () => move(1));

  const box = $('.stories');
  const hold = () => { held = true; };
  const release = () => { held = false; pausedUntil = performance.now() + 1500; };
  box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hold(); });
  box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') release(); });
  strip.addEventListener('touchstart', hold, { passive: true });
  strip.addEventListener('touchend', release);
  strip.addEventListener('touchcancel', release);
  box.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) hold(); });
  box.addEventListener('focusout', release);
}

// Өтініш
$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const courses = picked('#shelf').map((i) => i.value);
  const problems = picked('#checks').map((i) => i.value);
  const url = waLink([
    'Сәлеметсіз бе! Тегін диагностикаға жазылғым келеді.',
    `Атым: ${data.get('name')}`,
    `Баланың жасы: ${data.get('age')}`,
    `Сабақ: ${courses.join(', ') || 'диагностикадан кейін таңдаймын'}`,
    problems.length ? `Қиындығы: ${problems.join(', ')}` : '',
  ].filter(Boolean).join('\n'));

  track('Lead');
  window.open(url, '_blank', 'noopener');

  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'осы сілтемені басыңыз';
  $('#hint').replaceChildren('WhatsApp ашылмаса, ', link, '.');
});
