const scroller = document.scrollingElement;
const motion = matchMedia('(width > 850px) and (prefers-reduced-motion: no-preference)');
const trail = document.querySelector('.page-trail');
const curve = trail.querySelector('path');
const led = trail.querySelector('.page-trail-led');
const samples = 360;
const length = curve.getTotalLength();
const milestones = [];
const pathHeight = trail.viewBox.baseVal.height;
let highestY = 0;
for (let index = 0; index <= samples; index++) {
  const {y} = curve.getPointAtLength(length * index / samples);
  highestY = Math.max(y, highestY);
  // Reserve scroll distance for curves that run sideways or briefly turn upward.
  milestones.push(.78 * (highestY / pathHeight) + .22 * (index / samples));
}
let frame = 0;
let drawnProgress;
let previousFrameTime;

function drawTrail(time) {
  frame = 0;
  if (!motion.matches) {
    drawnProgress = undefined;
    previousFrameTime = undefined;
    return;
  }

  const viewport = scroller.clientHeight;
  const height = scroller.scrollHeight;
  const range = Math.max(0, height - viewport);
  const scroll = Math.max(0, Math.min(range, scroller.scrollTop));
  const nearEnd = 1 - Math.min(1, (range - scroll) / viewport);
  const anchor = .58 + .42 * nearEnd * nearEnd;
  const readingPosition = (scroll + viewport * anchor) / height;
  const next = milestones.findIndex(position => position > readingPosition);
  let progress = 1;
  if (next === 0) progress = 0;
  if (next > 0) {
    const fraction = (readingPosition - milestones[next - 1]) / (milestones[next] - milestones[next - 1]);
    progress = (next - 1 + fraction) / samples;
  }
  const elapsed = Math.min(24, time - (previousFrameTime ?? time - 16.7));
  const maxStep = .0028 * elapsed;
  const distance = progress - (drawnProgress ?? progress);
  drawnProgress = Math.abs(distance) <= maxStep
    ? progress
    : drawnProgress + Math.sign(distance) * maxStep;
  previousFrameTime = drawnProgress === progress ? undefined : time;

  trail.style.setProperty('--page-trail-offset', String(1 - drawnProgress));
  if (drawnProgress > 0 && drawnProgress < 1) {
    const point = curve.getPointAtLength(drawnProgress * length);
    led.setAttribute('transform', `translate(${point.x} ${point.y})`);
    led.setAttribute('data-lit', '');
  } else {
    led.removeAttribute('data-lit');
  }
  if (drawnProgress !== progress) scheduleDraw();
}

function scheduleDraw() {
  if (!frame && motion.matches) frame = requestAnimationFrame(drawTrail);
}

let idleTimer;
addEventListener('scroll', () => {
  if (!motion.matches) return;
  trail.classList.add('is-moving');
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => trail.classList.remove('is-moving'), 380);
  scheduleDraw();
}, {passive: true});
addEventListener('resize', scheduleDraw);
motion.addEventListener('change', scheduleDraw);
new ResizeObserver(scheduleDraw).observe(document.body);
scheduleDraw();
