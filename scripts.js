gsap.registerPlugin(ScrollTrigger);
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const random = (a, b) => gsap.utils.random(a, b);

// Smooth scrolling with a native fallback if the optional CDN is unavailable.
let lenis = null;
if (window.Lenis) {
  lenis = new Lenis({ lerp: 0.075, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const target = $(a.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  lenis ? lenis.scrollTo(target, { duration: 1.5 }) : target.scrollIntoView({ behavior: 'smooth' });
}));

// Letter reveals and 3D card entrances.
$$('.split').forEach(el => {
  el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
  // Animate only text nodes so inline markup such as the gradient span and
  // explicit line breaks remains real HTML instead of becoming visible text.
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    if (!node.nodeValue.trim()) return;
    const fragment = document.createDocumentFragment();
    node.nodeValue.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) { fragment.append(document.createTextNode(part)); return; }
      const word = document.createElement('span');
      word.className = 'soz'; word.setAttribute('aria-hidden', 'true');
      [...part].forEach(character => {
        const letter = document.createElement('span');
        letter.className = 'harf'; letter.textContent = character;
        word.append(letter);
      });
      fragment.append(word);
    });
    node.replaceWith(fragment);
  });
  gsap.from(el.querySelectorAll('.harf'), { y: 75, opacity: 0, rotateX: -75, transformOrigin: '50% 100%', duration: 1, ease: 'back.out(1.7)', stagger: 0.035, delay: .2 });
});
gsap.from('.eyebrow,.hero-copy,.hero .btn,.cake-3d', { y: 25, opacity: 0, duration: 1, stagger: .12, delay: .25, ease: 'power3.out' });
$$('.tilak').forEach((el, i) => gsap.from(el, { y: 90, rotateY: i === 1 ? 0 : (i ? 12 : -12), opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
$$('.section-kicker,.message-card,.gift-caption').forEach(el => gsap.from(el, { y: 35, opacity: 0, duration: 1, scrollTrigger: { trigger: el, start: 'top 88%' } }));

// Gentle pointer tilt on desktop cards.
$$('.tilak').forEach(card => {
  card.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    gsap.to(card, { rotateY: x * 10, rotateX: -y * 8, duration: .35, overwrite: true });
  });
  card.addEventListener('pointerleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, y: 0, duration: .6, ease: 'elastic.out(1,.5)' }));
});

// Floating luminous particles.
const canvas = $('#qor'), ctx = canvas.getContext('2d');
let width, height, dpr;
function resize() { dpr = Math.min(devicePixelRatio || 1, 2); width = innerWidth; height = innerHeight; canvas.width = width * dpr; canvas.height = height * dpr; canvas.style.width = width + 'px'; canvas.style.height = height + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
resize(); addEventListener('resize', resize);
const motes = Array.from({ length: 75 }, () => ({ x: Math.random(), y: Math.random(), r: random(1, 2.8), v: random(.12, .42), phase: random(0, 7) }));
gsap.ticker.add(() => {
  ctx.clearRect(0, 0, width, height);
  const time = performance.now() / 1000;
  for (const p of motes) {
    p.y = (p.y - p.v / height + 1) % 1;
    const alpha = .25 + (Math.sin(time * 1.8 + p.phase) + 1) * .25;
    ctx.beginPath(); ctx.fillStyle = `rgba(185,225,255,${alpha})`; ctx.shadowColor = '#8b78ff'; ctx.shadowBlur = 10;
    ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.shadowBlur = 0;
});

// Try to start the supplied song as soon as the page opens. Browsers may block
// audible autoplay; in that case the visible music control starts it on tap.
const audio = $('#audio'), musicButton = $('#musiqaBtn');
function setMusicLabel(playing) {
  musicButton.querySelector('span').textContent = playing ? 'Musiqani o‘chirish' : 'Musiqani yoqish';
  musicButton.setAttribute('aria-label', playing ? 'Musiqani o‘chirish' : 'Musiqani yoqish');
}
async function playMusic() {
  try { await audio.play(); setMusicLabel(true); }
  catch { setMusicLabel(false); }
}
playMusic();
musicButton.addEventListener('click', () => audio.paused ? playMusic() : (audio.pause(), setMusicLabel(false)));
audio.addEventListener('play', () => setMusicLabel(true));
audio.addEventListener('pause', () => setMusicLabel(false));

// Celebration burst with dimensional confetti.
const confetti = ['✦', '✧', '♥', '🎉', '🎈', '✨', '💜', '💖', '⭐', '🎊'];
function burst(x, y, count = 90) {
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('span'); bit.className = 'stiker'; bit.textContent = gsap.utils.random(confetti); document.body.append(bit);
    const angle = random(0, Math.PI * 2), power = random(100, Math.max(width, height) * .55);
    gsap.set(bit, { x, y, xPercent: -50, yPercent: -50, fontSize: random(15, 35), color: gsap.utils.random(['#ff75b5', '#ffd36a', '#7cf3e9', '#b69aff']) });
    gsap.timeline({ onComplete: () => bit.remove() }).to(bit, { x: x + Math.cos(angle) * power, y: y + Math.sin(angle) * power, rotate: random(-450, 450), scale: random(.7, 1.5), duration: random(.8, 1.5), ease: 'power3.out' }).to(bit, { y: height + 80, opacity: 0, duration: random(1, 2), ease: 'power1.in' });
  }
}
const wishes = [
  'Tug‘ilgan kuning muborak! Yangi yoshing quvonch, sog‘lik va eng shirin xotiralarga boy bo‘lsin!',
  'Har bir tilaging ushalib, qalbing doim xotirjam va baxtga to‘la bo‘lsin. Bugun ham, har kuni ham porla!',
  'Senga cheksiz kulgu, chin do‘stlar va orzularingdan ham go‘zal kunlar tilayman!',
  'Yangi yoshing yangi eshiklar ochsin. Omad hamisha yoningda, baxt esa qalbingda bo‘lsin!',
  'Bugungi kuning o‘zing kabi betakror o‘tsin — mehr, sovg‘alar va katta-katta quvonchlarga to‘lsin!'
];
let wishIndex = 0;
function showWish() {
  const heading = $('#tabrik h3'); heading.textContent = wishes[wishIndex++ % wishes.length];
  gsap.fromTo(heading, { scale: .65, rotateX: -35, opacity: 0, y: 30 }, { scale: 1, rotateX: 0, opacity: 1, y: 0, duration: 1, ease: 'elastic.out(1,.55)' });
}
function burstAt(element) { const r = element.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); }
const box = $('#quti');
box.addEventListener('click', () => {
  box.disabled = true;
  gsap.timeline().to(box, { rotate: 5, scale: 1.08, duration: .08, repeat: 7, yoyo: true }).add(() => burstAt(box)).to('.qopqoq', { y: -170, rotate: 24, x: 25, opacity: 0, duration: .65, ease: 'back.in(1.3)' }).to(box, { scale: .6, opacity: 0, duration: .45 }, '<.12').add(() => {
    box.style.display = 'none'; $('#ishora').style.display = 'none'; $('#tabrik').style.display = 'flex'; showWish(); ScrollTrigger.refresh();
    const r = $('#tabrik').getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 30, 130);
  });
});
$('#yana').addEventListener('click', e => { burstAt(e.currentTarget); showWish(); });
