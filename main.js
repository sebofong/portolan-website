{
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const f1 = (n) => n.toFixed(1);

/* ---------- The form ---------- */

/** Where the emails go. Null in the preview, and then nothing is saved or sent. The key may be public: it can only add to the list. */
const list = { url: 'https://yrqoedfcxfyfcqytfzfi.supabase.co', key: 'sb_publishable_MOnWvNRur_VhzkvZ7odilQ_uCJemSB0' };

/** Resolves with "joined", "wrong" or "busy", and throws when the list can't be reached. */
async function save(email) {
  if (!list) return 'joined';
  const answer = await fetch(`${list.url}/rest/v1/rpc/join_waiting_list`, {
    method: 'POST',
    headers: { apikey: list.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
    signal: AbortSignal.timeout(15000),
  });
  if (!answer.ok) throw new Error(`The list answered ${answer.status}`);
  return answer.json();
}

const problem = (value) => {
  if (!value) return 'Type your email first.';
  if (!value.includes('@')) return 'That email is missing an @.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(value)) return 'Check the part after the @. It should look like example.com.';
  return '';
};
/** What is wrong, in words. When it isn't the email's fault, the field doesn't turn red. */
const showError = (text, isEmail = true) => {
  $('error').textContent = text;
  $('email').setAttribute('aria-invalid', String(Boolean(text) && isEmail));
};
$('form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = $('email').value.trim();
  const wrong = problem(email);
  showError(wrong);
  if (wrong) return $('email').focus();
  $('send').disabled = true;
  $('send').textContent = 'Joining';
  try {
    // Only a script fills in a field that nobody can see.
    const answer = $('website').value ? 'joined' : await save(email);
    if (answer === 'wrong') {
      showError('That doesn’t look like an email address. Check it and try again.');
      return $('email').focus();
    }
    if (answer !== 'joined') return showError('A lot of people are joining right now. Try again in an hour.', false);
    $('who').textContent = email;
    $('form').reset();
    $('form').hidden = true;
    $('done').hidden = false;
    $('done-title').focus({ preventScroll: true });
  } catch {
    showError(navigator.onLine ? 'That didn’t go through, so you’re not on the list yet. Try again in a moment.' : 'You’re offline, so you’re not on the list yet. Try again once you’re connected.', false);
  } finally {
    const wasAway = document.activeElement === document.body;
    $('send').disabled = false;
    if (wasAway) $('send').focus({ preventScroll: true });
    $('send').textContent = 'Join the waiting list';
  }
});
$('email').addEventListener('input', () => {
  if ($('error').textContent && !problem($('email').value.trim())) showError('');
});
$('again').addEventListener('click', () => {
  $('done').hidden = true;
  $('form').hidden = false;
  $('email').focus();
});
const toForm = (event) => {
  event.preventDefault();
  scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
  // The field can only be chosen once it is on the screen again.
  const until = performance.now() + 5000;
  const choose_ = () => {
    if (scrollY < 30) $('email').focus({ preventScroll: true });
    if (document.activeElement !== $('email') && !$('form').hidden && performance.now() < until) requestAnimationFrame(choose_);
  };
  choose_();
};
for (const link of document.querySelectorAll('[data-join]')) link.addEventListener('click', toForm);

/* ---------- Scrolling ---------- */

// Each scene is a tall box with a screen that stays put inside it. How far you are in the box
// decides where everything on that screen stands, so it all moves with you, both ways.

const clamp = (v, from = 0, to = 1) => Math.min(to, Math.max(from, v));
/** How far v is between two points, starting and ending gently. */
const between = (v, from, to) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const blend = (a, b, t) => a + (b - a) * t;
const put = (el, x, y, scale) => (el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)${scale === undefined ? '' : ` scale(${scale.toFixed(4)})`}`);
/** Shows something as far as t, and takes it out of the way of a tap or the keyboard at 0. */
const fade = (el, t) => {
  el.style.opacity = t.toFixed(3);
  el.style.visibility = t < 0.01 ? 'hidden' : 'visible';
};
let still = false; // without motion, or on a very low screen, nothing is pinned
let vw = 0;
let vh = 0;
let phone = false;
let gone = scrollY; // follows the scroll a moment behind, so a mouse wheel glides too

const fan = (x, y, n, turn, from, to) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ((turn + (i * 360) / n) * Math.PI) / 180;
    d += `M${f1(x + from * Math.cos(a))} ${f1(y + from * Math.sin(a))}L${f1(x + to * Math.cos(a))} ${f1(y + to * Math.sin(a))}`;
  }
  return d;
};
/* ---------- The gold rim ---------- */

{
  let ticks = '';
  let words = '';
  for (let a = 0; a < 360; a += 2.5) {
    const long = a % 90 === 0 ? 24 : a % 10 === 0 ? 24 : a % 5 === 0 ? 17 : 10;
    const t = ((a - 90) * Math.PI) / 180;
    ticks += `M${f1(484 * Math.cos(t))} ${f1(484 * Math.sin(t))}L${f1((484 - long) * Math.cos(t))} ${f1((484 - long) * Math.sin(t))}`;
    if (a % 10 === 0 && a % 90 !== 0) {
      const quarter = a % 180;
      const number = quarter > 90 ? 180 - quarter : quarter;
      words += `<text transform="rotate(${a}) translate(0 -437)">${number}</text>`;
    }
  }
  for (const [name, a] of [['N', 0], ['E', 90], ['S', 180], ['W', 270]]) words += `<text class="big" transform="rotate(${a}) translate(0 -432)">${name}</text>`;
  document.querySelector('.globe-rim').innerHTML = `<defs>
    <linearGradient id="g1" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#FBE3AE"/><stop offset=".32" stop-color="#D9AE5F"/><stop offset=".55" stop-color="#F0CE8B"/><stop offset="1" stop-color="#9A6E2C"/></linearGradient>
    <linearGradient id="g2" x1=".85" y1="1" x2=".15" y2="0"><stop offset="0" stop-color="#FBE3AE"/><stop offset=".6" stop-color="#C6974A"/><stop offset="1" stop-color="#8A6126"/></linearGradient></defs>
    <circle r="498" fill="url(#g2)"/><circle r="491" fill="url(#g1)"/><circle r="486" fill="none" stroke="#6E4A17" stroke-opacity=".55" stroke-width="1.5"/>
    <path d="${ticks}" stroke="#4E330C" stroke-width="2" stroke-opacity=".85"/>
    <g fill="#4E330C" text-anchor="middle" font-family="Faculty Glyphic, serif" font-size="18">${words}</g>
    <circle r="426" fill="url(#g2)"/><circle r="420" fill="#0C1740"/>`;
}

/* ---------- The globe ---------- */

// The map is drawn once, onto two round pictures: one from above each pole. The graphics chip
// wraps them around a ball, so turning it costs almost nothing and stays smooth on a phone.

const enamel = ['#1C49BE', '#3A7BF0', '#8DBBFA', '#D7E8FC', '#FFFFFF'];
const marked = '#F2B632';
const edgeOfHalf = 95; // degrees from the pole, a little past the equator so the halves meet
const map = $('map');
const globe = d3.geoOrthographic().clipAngle(90);
const been = new Set();
let world = [];
let turn = [30, -46];
let speed = [calm.matches ? 0 : 0.005, 0]; // degrees in a millisecond
let gliding = false;
let drag = null;
let size = 0;
let dirty = true;
let seen = true;
let last = 0;
let ball = null;

const shape = (c) => ({ type: 'MultiPolygon', coordinates: c.p });
const middle = () => globe.invert([size / 2, size / 2]);
const faces = (point) => d3.geoDistance(point, middle()) < 1.5;
const grid = d3.geoGraticule().step([15, 15])();

function drawCountry(ctx, path, c, gold) {
  ctx.beginPath();
  path(shape(c));
  ctx.fillStyle = been.has(c.n) ? marked : enamel[c.c];
  ctx.fill();
  ctx.strokeStyle = '#D9AE5F';
  ctx.lineWidth = gold;
  ctx.stroke();
}
function drawDot(ctx, projection, c, gold) {
  const at = projection(c.d);
  if (!at) return;
  ctx.beginPath();
  ctx.arc(at[0], at[1], gold * 2.4, 0, 7);
  ctx.fillStyle = been.has(c.n) ? marked : enamel[c.c];
  ctx.fill();
  ctx.strokeStyle = '#D9AE5F';
  ctx.lineWidth = gold;
  ctx.stroke();
}
function drawAll(ctx, projection, gold, list = world) {
  const path = d3.geoPath(projection, ctx);
  ctx.lineJoin = 'round';
  ctx.beginPath();
  path(grid);
  ctx.strokeStyle = '#3A55AE';
  ctx.lineWidth = gold * 0.75;
  ctx.stroke();
  for (const c of list) drawCountry(ctx, path, c, gold);
  for (const c of list) if (c.d) drawDot(ctx, projection, c, gold);
}

/** One half of the world, seen from above its pole. Distances from the pole stay true. */
function makeHalf(pole, side, { sea, all, one }) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const ctx = canvas.getContext('2d');
  const scale = side / 2 / ((edgeOfHalf * Math.PI) / 180);
  const projection = d3.geoAzimuthalEquidistant().rotate([0, -90 * pole]).scale(scale).translate([side / 2, side / 2]);
  const gold = side / 900;
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, side, side);
  // Land that lies wholly on the other half is left out.
  const isHere = (point) => point[1] * pole > 90 - edgeOfHalf;
  const land = new Map();
  for (const c of world) {
    const p = c.p.filter((rings) => rings[0].some(isHere));
    if (p.length || (c.d && isHere(c.d))) land.set(c.n, { ...c, p });
  }
  all(ctx, projection, gold, [...land.values()]);
  const path = d3.geoPath(projection, ctx);
  return {
    canvas,
    /** True when this half shows the country, and so has changed. */
    redraw: ({ n }) => {
      const c = land.get(n);
      if (!c) return false;
      one(ctx, projection, path, c, gold);
      return true;
    },
  };
}

/** How the first globe looks: enamel, with the countries you marked in gold. */
const inEnamel = {
  sea: '#14225F',
  all: drawAll,
  one: (ctx, projection, path, c, gold) => {
    drawCountry(ctx, path, c, gold);
    if (c.d) drawDot(ctx, projection, c, gold);
  },
};

const vertex = 'attribute vec2 a; varying vec2 p; void main() { p = a; gl_Position = vec4(a, 0., 1.); }';
const fragment = `
precision highp float;
varying vec2 p;
uniform vec2 middle;
uniform float pixel;
uniform sampler2D north, south;
void main() {
  float r = length(p);
  if (r > 1.) discard;
  float z = sqrt(max(0., 1. - r * r));
  float up = p.y * cos(middle.y) + z * sin(middle.y);
  float out_ = z * cos(middle.y) - p.y * sin(middle.y);
  vec2 way = vec2(p.x * cos(middle.x) + out_ * sin(middle.x), out_ * cos(middle.x) - p.x * sin(middle.x));
  way /= max(length(way), 1e-5);
  float reach = ${((2 * edgeOfHalf * Math.PI) / 180).toFixed(6)};
  float a = acos(clamp(up, -1., 1.));
  vec3 n = texture2D(north, .5 + way * a / reach).rgb;
  vec3 s = texture2D(south, .5 + vec2(way.x, -way.y) * (3.14159265 - a) / reach).rgb;
  vec3 color = up > 0. ? n : s;
  float light = .8 + .27 * max(0., dot(vec3(p, z), vec3(-.42, .48, .77)));
  float whole = 1. - smoothstep(1. - pixel * 1.5, 1., r);
  gl_FragColor = vec4(min(color * light, 1.) * whole, whole);
}`;

function makeBall(map, look, most, where) {
  const gl = map.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(program, 'a'));
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
  const sharper = gl.getExtension('EXT_texture_filter_anisotropic');
  const side = Math.min(most, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const halves = [1, -1].map((pole, i) => {
    const half = makeHalf(pole, side, look);
    half.texture = gl.createTexture();
    half.send = () => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, half.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, half.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (sharper) gl.texParameterf(gl.TEXTURE_2D, sharper.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    };
    half.send();
    gl.uniform1i(gl.getUniformLocation(program, i ? 'south' : 'north'), i);
    return half;
  });
  const at = gl.getUniformLocation(program, 'middle');
  const pixel = gl.getUniformLocation(program, 'pixel');
  return {
    draw: () => {
      gl.viewport(0, 0, map.width, map.height);
      gl.uniform2f(at, (-where()[0] * Math.PI) / 180, (-where()[1] * Math.PI) / 180);
      gl.uniform1f(pixel, 2 / map.width);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    redraw: (c) => {
      for (const half of halves) if (half.redraw(c)) half.send();
    },
  };
}
/** For a browser without WebGL: the same globe drawn flat. It doesn't turn by itself. */
function makeFlat() {
  const ctx = map.getContext('2d');
  if (!ctx) return null;
  speed = [0, 0];
  return {
    draw: () => {
      const ratio = map.width / size;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, 7);
      ctx.fillStyle = '#14225F';
      ctx.fill();
      drawAll(ctx, globe, Math.max(0.9, size / 560));
    },
    redraw: () => {},
  };
}

/* ---------- The opening ---------- */

const lean = (deg) => Math.max(-55, Math.min(55, deg));
const globeBox = $('globe');
const pitch = $('pitch');
let detail = 2; // how many dots the globe draws for each point on the screen
let from = {}; // where the globe is at first: its middle and its size
let mid = {}; // then in the middle of the screen
let side = {}; // and at last beside the scores
let globeAt = { x: 0, y: 0, d: 1 };
let scene = 0; // how many screens you have scrolled in the opening
let lastScene = 0;
let toward = null; // where the globe is turning to
const rays = $('rays');
const rayInk = rays.getContext('2d');

const floats = [['no', 'Norway', 90, 0.05, 0.28, 1.5], ['tz', 'Tanzania', 87, 0.78, 0.42, 1.7], ['fo', 'Faroe Islands', 85, 0.76, 0.78, 1.55], ['za', 'South Africa', 82, 0.07, 0.72, 1.75]];
$('floats').innerHTML = floats.map(([id, name, score]) => `<figure><img src="img/f-${id}.webp" alt="" width="560" height="373"><figcaption>${name}<b>${score}</b></figcaption></figure>`).join('');
const figures = [...$('floats').children];
let figureWide = 0;

function layOpening() {
  const words = pitch.offsetTop + pitch.offsetHeight;
  if (still) {
    size = 0;
    measureGlobe(globeBox.offsetWidth);
    globeAt = { x: globeBox.offsetLeft + globeBox.offsetWidth / 2, y: globeBox.offsetTop + globeBox.offsetWidth / 2, d: globeBox.offsetWidth };
    return;
  }
  figureWide = figures[0].offsetWidth;
  const share = Math.min(2, devicePixelRatio || 1);
  if (rays.width !== Math.round(vw * share) || rays.height !== Math.round(vh * share)) {
    rays.width = Math.round(vw * share);
    rays.height = Math.round(vh * share);
  }
  const gap = parseFloat(getComputedStyle(pitch).left);
  const big = phone ? Math.min(vw * 1.62, 900) : Math.min(vw * 1.04, vh * 1.7);
  // At first its top is under the words, and never so low that you would miss it.
  const top = Math.min(words + (phone ? 26 : 34), vh - (phone ? 40 : 96));
  from = { x: vw / 2, y: top + big / 2, d: big };
  const m = phone ? Math.min(vw * 0.95, vh - 230) : Math.min(vh - 196, vw * 0.7);
  mid = { x: vw / 2, y: 88 + (vh - 88 - 84) / 2, d: m };
  if (phone) {
    const d = Math.min(vw * 0.86, vh - 88 - $('scores').lastElementChild.offsetTop - $('scores').lastElementChild.offsetHeight + $('scores').firstElementChild.offsetTop - 26);
    side = { x: vw / 2, y: 82 + d / 2, d };
  } else {
    const room = vw - gap - ($('scores').offsetLeft + $('scores').offsetWidth) - 40;
    const d = Math.min(vh - 136, room);
    side = { x: vw - gap - d / 2, y: 84 + (vh - 84) / 2 - 8, d };
  }
  measureGlobe(big);
}
function measureGlobe(big) {
  if (!still) globeBox.style.width = `${big}px`;
  else globeBox.style.width = '';
  const next = big * 0.84;
  if (Math.abs(next - size) < 0.5) return;
  size = next;
  // Its picture is made for the size it is at first. After that it only gets smaller.
  map.width = map.height = Math.round(Math.min(2048, size * Math.min(detail, devicePixelRatio || 1)));
  globe.translate([size / 2, size / 2]).scale(size / 2);
  dirty = true;
}
/** The lines of a compass chart that come out from behind the globe. */
function drawRays(x, y) {
  const share = rays.width / vw;
  rayInk.setTransform(1, 0, 0, 1, 0, 0);
  rayInk.clearRect(0, 0, rays.width, rays.height);
  rayInk.setTransform(share, 0, 0, share, x * share, y * share);
  rayInk.beginPath();
  for (let i = 0; i < 64; i++) {
    const [a, b] = [Math.sin((i * Math.PI) / 32), Math.cos((i * Math.PI) / 32)];
    rayInk.moveTo(a * 60, b * 60);
    rayInk.lineTo(a * 1600, b * 1600);
  }
  rayInk.strokeStyle = 'rgb(11 83 199 / .11)';
  rayInk.lineWidth = 1;
  rayInk.stroke();
}
const rollsOn = () => !drag && (speed[0] || speed[1]);
function moveOpening() {
  if (still) return;
  const rise = between(scene, 0, 0.95);
  const over = between(scene, 1.3, 1.9);
  const g = {};
  for (const key of ['x', 'y', 'd']) g[key] = blend(blend(from[key], mid[key], rise), side[key], over);
  globeAt = g;
  put(globeBox, g.x - g.d / 2, g.y - g.d / 2, g.d / from.d);
  drawRays(g.x, g.y);
  put(pitch, 0, -scene * vh * 0.82);
  fade(pitch, 1 - between(scene, 0.3, 0.62));
  put($('tally'), 0, mid.y + mid.d / 2 + 14 + (1 - rise) * 60);
  fade($('tally'), between(scene, 0.86, 1.02) * (1 - between(scene, 1.25, 1.42)));
  figures.forEach((figure, i) => {
    const [, , , left, start, quick] = floats[i];
    const y = vh * (1.06 - (scene - start + (phone ? 0.2 : 0)) * quick);
    const shown = y > -vh * 0.5 && y < vh * 1.05;
    fade(figure, shown ? 1 - (phone ? between(scene, 0.92, 1.08) : between(scene, 1.24, 1.5)) : 0);
    if (shown) put(figure, phone ? (left < 0.5 ? 10 : vw - figureWide - 10) : left * vw, y);
  });
  const scores_ = $('scores');
  scores_.style.visibility = over > 0.02 ? 'visible' : 'hidden';
  scores_.classList.toggle('on', over > 0.9);
  // The words come in one after another.
  [...scores_.children].forEach((el, i) => {
    const t = between(scene, 1.42 + i * 0.05, 1.8 + i * 0.05);
    el.style.opacity = t.toFixed(3);
    put(el, phone ? 0 : (t - 1) * 60, phone ? (1 - t) * 60 : 0);
  });
}

/** The country at a place on the globe. Small ones are easier to hit than they look. */
const find = (x, y, reach) => {
  if (Math.hypot(x - size / 2, y - size / 2) > size / 2) return null;
  let near = null;
  let best = reach;
  for (const c of world) {
    if (!c.d || !c.k || !faces(c.d)) continue;
    const [a, b] = globe(c.d);
    const away = Math.hypot(a - x, b - y);
    if (away < best) [best, near] = [away, c];
  }
  if (near && best < reach / 2) return near;
  const point = globe.invert([x, y]);
  return world.find((c) => c.k && c.p.length && d3.geoContains(shape(c), point)) ?? near;
};
const sparkAt = (x, y) => {
  if (calm.matches) return;
  const spark = globeBox.querySelector('.spark');
  const fresh = spark.cloneNode(true);
  fresh.style.left = `${map.offsetLeft + x}px`;
  fresh.style.top = `${map.offsetTop + y}px`;
  fresh.classList.add('lit');
  spark.replaceWith(fresh);
};
const mark = (c, x, y) => {
  const add = !been.has(c.n);
  if (add) been.add(c.n);
  else been.delete(c.n);
  ball?.redraw(c);
  dirty = true;
  if (add) sparkAt(x, y);
  const name = `${/^(United|Nether|Philipp|Baham|Maldiv|Gambia|Isle|Central African|Dominican Republic|Czech Republic|Republic|DR )|Islands$/.test(c.n) ? 'the ' : ''}${c.n}`;
  $('count').hidden = been.size === 0;
  $('count').textContent = been.size;
  $('said').textContent = been.size ? (been.size === 1 ? 'country' : 'countries') : 'Tap the countries you’ve been to';
  $('latest').textContent = add ? `Now with ${name}` : been.size ? `Without ${name}` : 'Drag to turn the globe';
};
/** Where the pointer is on the globe, as if it still had its first size. */
const at = (event) => {
  const box = map.getBoundingClientRect();
  const k = size / box.width;
  return [(event.clientX - box.left) * k, (event.clientY - box.top) * k];
};
const scaled = () => size / map.getBoundingClientRect().width;
const stop = () => {
  speed = [0, 0];
  gliding = true;
  toward = null;
};
map.addEventListener('pointerdown', (event) => {
  stop();
  const [x, y] = at(event);
  drag = { x, y, from: [event.clientX, event.clientY], time: event.timeStamp, moved: false, speed: [0, 0] };
  map.setPointerCapture(event.pointerId);
});
let asked = 0;
map.addEventListener('pointermove', (event) => {
  const [x, y] = at(event);
  if (drag) {
    if (!drag.moved && Math.hypot(event.clientX - drag.from[0], event.clientY - drag.from[1]) < 6) return;
    drag.moved = true;
    // What is under your finger stays under your finger.
    const degrees = 180 / Math.PI / (size / 2);
    const by = [(x - drag.x) * degrees, -(y - drag.y) * degrees];
    const time = Math.max(1, event.timeStamp - drag.time);
    drag.speed = drag.speed.map((v, i) => v * 0.6 + (by[i] / time) * 0.4);
    turn = [turn[0] + by[0], lean(turn[1] + by[1])];
    Object.assign(drag, { x, y, time: event.timeStamp });
    dirty = true;
  } else if (event.pointerType === 'mouse' && performance.now() - asked > 60) {
    asked = performance.now();
    map.style.cursor = find(x, y, 16 * scaled()) ? 'pointer' : '';
  }
});
const letGo = (event) => {
  if (drag?.moved && !calm.matches && event.timeStamp - drag.time < 80) speed = drag.speed.map((v) => Math.max(-0.5, Math.min(0.5, v)));
  drag = null;
};
map.addEventListener('pointerup', (event) => {
  if (drag && !drag.moved) {
    const [x, y] = at(event);
    const c = find(x, y, (event.pointerType === 'mouse' ? 16 : 30) * scaled());
    if (c) mark(c, x, y);
  }
  letGo(event);
});
map.addEventListener('pointercancel', letGo);
map.addEventListener('focus', () => {
  if (map.matches(':focus-visible')) stop();
});
map.addEventListener('keydown', (event) => {
  const move = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[event.key];
  if (move) {
    turn = [turn[0] + move[0], lean(turn[1] + move[1])];
    dirty = true;
  } else if (event.key === 'Enter' || event.key === ' ') {
    const c = find(size / 2, size / 2, 30);
    if (c) mark(c, size / 2, size / 2);
  } else return;
  stop();
  event.preventDefault();
});
map.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  ball = null;
});
map.addEventListener('webglcontextrestored', () => {
  ball = makeBall(map, inEnamel, 2048, () => turn);
  dirty = true;
});

let slowFrames = 0;
/** A phone that can't keep up gets a globe with less detail, instead of one that stutters. */
function easeOff(step) {
  slowFrames = step > 34 ? slowFrames + 1 : Math.max(0, slowFrames - 0.5);
  if (slowFrames < 24 || detail <= 1.2) return;
  slowFrames = 0;
  detail -= 0.4;
  map.width = map.height = Math.round(Math.min(2048, size * Math.min(detail, devicePixelRatio || 1)));
  dirty = true;
}
function turnGlobe(step) {
  if (!ball || !size) return;
  if (dirty || rollsOn()) easeOff(step);
  // Scrolling rolls it along.
  const rolled = scene - lastScene;
  lastScene = scene;
  if (rolled && !drag && !toward && !calm.matches) {
    turn = [turn[0] - rolled * (scene < 1.3 ? 78 : 0), scene < 1 ? lean(turn[1] + rolled * 24) : turn[1]];
    dirty = true;
  }
  if (toward) {
    const share = calm.matches ? 1 : 1 - Math.exp(-step / 230);
    const left = [((((toward[0] - turn[0] + 180) % 360) + 360) % 360) - 180, toward[1] - turn[1]];
    turn = turn.map((v, i) => v + left[i] * share);
    if (Math.hypot(...left) < 0.05) toward = null;
    dirty = true;
  } else if (!drag && (speed[0] || speed[1])) {
    turn = [turn[0] + speed[0] * step, lean(turn[1] + speed[1] * step)];
    if (gliding) {
      const slow = Math.exp(-step / 380);
      speed = speed.map((v) => (Math.abs(v * slow) < 0.0012 ? 0 : v * slow));
    }
    dirty = true;
  }
  if (dirty) {
    globe.rotate(turn);
    ball.draw();
  }
  if (dirty || pinsMove) placePins();
  dirty = pinsMove = false;
}
const turnTo = ([lon, lat]) => {
  stop();
  toward = [-lon, lean(-lat * 0.8)];
};

/* ---------- Scores ---------- */

const sa = (n) => [`CC BY-SA ${n}`, `https://creativecommons.org/licenses/by-sa/${n}`];
const by3 = ['CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0'];
const kinds = ['Culture', 'Food', 'Nature', 'Hospitality', 'Affordability', 'Activities'];
/** A sample list, best first: photo, where the pin stands, the six ratings, then whose photo it is and of what. */
const ranked = [
  ['Japan', 'jp', [137.5, 36], [10, 10, 8, 9, 5, 9], 'Fushimi Inari, Kyoto', 'Basile Morin', sa('4.0'), 'Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine,_Kyoto,_Japan.jpg'],
  ['Portugal', 'pt', [-8.2, 39.6], [8, 10, 7, 9, 8, 7], 'Dom Luís I Bridge, Porto', 'Diego Delso', sa('3.0'), 'Puente_Don_Luis_I,_Oporto,_Portugal,_2012-05-09,_DD_13.JPG'],
  ['Iceland', 'is', [-18.8, 64.9], [7, 6, 10, 8, 2, 9], 'Kirkjufell', 'Anjali Kiggal', sa('4.0'), 'Kirkjufell_Mountain.jpg'],
  ['Peru', 'pe', [-74.8, -10.5], [9, 9, 9, 8, 8, 9], 'Machu Picchu', 'Diego Delso', sa('4.0'), 'Machu_Picchu,_Per%C3%BA,_2015-07-30,_DD_47.JPG'],
  ['Italy', 'it', [12.6, 42.8], [10, 10, 7, 8, 5, 8], 'Cinque Terre', 'Bruno Rijsman', sa('2.0'), 'Cinque_Terre_(Italy,_October_2020)_-_24_(50543603956).jpg'],
  ['New Zealand', 'nz', [171.5, -43], [6, 7, 10, 9, 4, 10], 'Lake Tekapo', 'Krzysztof Golik', sa('4.0'), 'Lake_Tekapo_01.jpg'],
  ['Kenya', 'ke', [37.9, 0.4], [8, 6, 10, 9, 7, 8], 'Amboseli National Park', 'Diego Delso', sa('4.0'), 'Flamencos_enanos_(Phoeniconaias_minor),_parque_nacional_de_Amboseli,_Kenia,_2024-05-22,_DD_25.jpg'],
  ['Vietnam', 'vn', [106.3, 16.5], [7, 9, 8, 8, 9, 7], 'Ha Long Bay', 'Taewangkorea', sa('4.0'), 'Ha_Long_Bay_in_2019.jpg'],
  ['Greece', 'gr', [22.2, 38.6], [9, 9, 9, 8, 6, 8], 'Oia, Santorini', 'TomasEE', by3, 'Oia_sunset_-_panoramio_(2).jpg'],
  ['Morocco', 'ma', [-6.4, 31.8], [9, 9, 7, 8, 8, 7], 'Chefchaouen', 'Badr Rachadi', sa('4.0'), 'Chefchaouen-the-blue-city-of-morocco-with-palm-trees-and-the-mountain-view-in-the-backrgound.jpg'],
  ['Mexico', 'mx', [-102.4, 23.6], [9, 10, 7, 9, 8, 7], 'Palacio de Bellas Artes, Mexico City', 'Xavier Quetzalcoatl Contreras Castillo', sa('3.0'), 'Bellas_Artes_01.jpg'],
  ['Canada', 'ca', [-114, 54], [6, 6, 10, 9, 4, 9], 'Moraine Lake, Banff', 'Chensiyuan', sa('4.0'), '1_moraine_lake_pano_2019.jpg'],
  ['Australia', 'au', [138, -27], [6, 7, 9, 8, 3, 8], 'Twelve Apostles, Victoria', 'Dietmar Rabich', sa('4.0'), 'Princetown_(AU),_Port_Campbell_National_Park,_Twelve_Apostles_--_2019_--_1017.jpg'],
  ['Egypt', 'eg', [29.8, 26.8], [10, 6, 6, 6, 8, 6], 'Pyramids of Giza', 'Ricardo Liberato', sa('2.0'), 'All_Gizah_Pyramids.jpg'],
  ['Brazil', 'br', [-50.5, -12.5], [7, 7, 8, 8, 6, 7], 'Sugarloaf Mountain, Rio de Janeiro', 'Donatas Dabravolskas', sa('4.0'), 'Sugarloaf_Mountain_with_the_cloud_on_top.jpg'],
  ['United Kingdom', 'gb', [-2.4, 54], [8, 4, 7, 7, 3, 6], 'Eilean Donan Castle, Scotland', 'Eusebius', by3, 'Eilean_Donan_castle_-_95mm.jpg'],
].map(([name, id, spot, six, what, who, [license, terms], file]) => ({ name, id, spot, six, what, who, license, terms, url: `https://commons.wikimedia.org/wiki/File:${file}` }));
const sayThe = (name) => (name === 'United Kingdom' ? 'the United Kingdom' : name);
const scores = [96, 94, 92, 91, 89, 88, 86, 84, 83, 81, 79, 76, 74, 71, 68, 63];
const verdict = (score) => (score >= 70 ? 'Loved it' : 'It was fine');
const order = [...ranked];
const scoreOf = (c) => scores[order.indexOf(c)];
/** A ring of ticks, filled as far as the score. */
const ring = (r, width, score, n = 20) => {
  const long = 2 * Math.PI * r;
  const one = long / n;
  const ticks = (count) => `${`${(one - width * 0.42).toFixed(2)} ${(width * 0.42).toFixed(2)} `.repeat(count)}0 ${long.toFixed(2)}`;
  return [ticks(n), ticks(Math.max(1, Math.round((score / 100) * n)))];
};

// --- the pins
const pinRing = 17.4;
let pinned = [];
let pinsMove = false;
let pinsUp = false;
let chosen = null;
const drawPin = (c, score) => {
  const [off, on] = ring(pinRing, 3.4, score);
  c.pin.querySelector('.off').style.strokeDasharray = off;
  c.pin.querySelector('.on').style.strokeDasharray = on;
  c.pin.querySelector('b').textContent = score;
  c.pin.setAttribute('aria-label', `${c.name}, ${score} out of 100`);
};
const makePins = () => {
  // On a small globe Europe has room for fewer of them.
  const few = phone ? ['Greece', 'Morocco'] : [];
  if (pinned.length === ranked.length - few.length) return;
  pinned = ranked.filter((c) => !few.includes(c.name));
  $('pins').innerHTML = pinned.map((c) => `<button class="pin" type="button" data-id="${c.id}" aria-pressed="false" hidden><i><svg viewBox="0 0 44 52" aria-hidden="true"><path class="body" d="M22 52L15.500 42.200A21.200 21.200 0 1 1 28.500 42.200Z"/><circle class="off" cx="22" cy="22" r="${pinRing}" transform="rotate(-90 22 22)"/><circle class="on" cx="22" cy="22" r="${pinRing}" transform="rotate(-90 22 22)"/></svg><b></b></i></button>`).join('');
  pinned.forEach((c, i) => {
    c.pin = $('pins').children[i];
    drawPin(c, scoreOf(c));
  });
};
const placePins = () => {
  const from_ = still ? 9 : scene;
  const any = from_ > 1.62;
  if (!any && !pinsUp) return;
  if (any && !pinsUp && !still && !drag && scene < 2.2) turnTo([4, 38]);
  pinsUp = any;
  const center = globe.invert([size / 2, size / 2]);
  const k = (globeAt.d * 0.84) / size;
  const across = globeAt.d * 0.84;
  const small = across < 220 ? 0.66 : across < 460 ? 0.84 : 1.16;
  pinned.forEach((c, i) => {
    // They come up one after another as you scroll.
    c.pin.classList.toggle('up', from_ > 1.62 + i * 0.022);
    const near = Math.cos(d3.geoDistance(c.spot, center));
    const shown = near > 0.16 && from_ > 1.5;
    if (c.pin.hidden === shown) c.pin.hidden = !shown;
    if (!shown) return;
    const [x, y] = globe(c.spot);
    const big = (0.66 + 0.34 * near) * small * (c === chosen ? 1.18 : 1);
    c.pin.style.transform = `translate(${(globeAt.x + (x - size / 2) * k).toFixed(2)}px, ${(globeAt.y + (y - size / 2) * k).toFixed(2)}px) scale(${big.toFixed(3)})`;
    c.pin.style.opacity = Math.min(1, (near - 0.16) * 6).toFixed(2);
    c.pin.style.zIndex = c === chosen ? 200 : Math.round(near * 100);
  });
};

const cross = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1.500 1.500l9 9M10.500 1.500l-9 9"/></svg>';
/** What a country got: the photo, the score and the six ratings. */
const showPlace = (c) => {
  const score = scoreOf(c);
  const [, on] = ring(26, 6, score);
  const [off] = ring(26, 6, 100);
  $('place').innerHTML = `<div class="pop-spin"><div class="pop-back" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 23C7.500 16.500 4 13.200 4 9a8 8 0 0 1 16 0c0 4.200-3.500 7.500-8 14zm0-11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg></div><div class="pop-front"><img src="img/c-${c.id}.webp" alt="${c.what}" width="720" height="480"><button class="pop-shut" type="button" aria-label="Close ${c.name}">${cross}</button><div class="place-head"><h3>${c.name}<small>${verdict(score)}, number ${order.indexOf(c) + 1} of ${order.length}</small></h3><svg class="dial" viewBox="0 0 60 60" role="img" aria-label="Score ${score} out of 100"><circle class="off" cx="30" cy="30" r="26" transform="rotate(-90 30 30)" stroke-dasharray="${off}"/><circle class="on" cx="30" cy="30" r="26" transform="rotate(-90 30 30)" stroke-dasharray="${on}"/><text x="30" y="37.500">${score}</text></svg></div><dl class="six">${kinds.map((kind, i) => `<div><dt>${kind}</dt><dd>${c.six[i]}</dd></div>`).join('')}</dl></div></div>`;
};
const choose = (c) => {
  chosen = c;
  for (const other of pinned) other.pin.setAttribute('aria-pressed', String(other === c));
  if (c) turnTo(c.spot);
  pinsMove = true;
};
const closePlace = (hasFocus = false) => {
  if (!$('place').classList.contains('open')) return;
  $('place').classList.remove('open');
  if (hasFocus) chosen?.pin?.focus({ preventScroll: true });
  choose(null);
};
/** Counts from the old score to the new one, on the pin. */
const count = (c, from_, to) => {
  if (!c.pin) return;
  if (calm.matches) return drawPin(c, to);
  const start = performance.now();
  const go_ = (now) => {
    const share = Math.min(1, Math.max(0, (now - start) / 700));
    drawPin(c, Math.round(from_ + (to - from_) * (1 - (1 - share) ** 3)));
    if (share < 1) requestAnimationFrame(go_);
  };
  requestAnimationFrame(go_);
};
$('pins').addEventListener('click', (event) => {
  const pin = event.target.closest('.pin');
  if (!pin) return;
  const c = ranked.find((r) => r.id === pin.dataset.id);
  if (c === chosen && $('place').classList.contains('open')) return closePlace();
  choose(c);
  $('place').classList.remove('open');
  showPlace(c);
  void $('place').offsetWidth; // so that it spins up again from the start
  $('place').classList.add('open');
});
$('place').addEventListener('click', (event) => {
  if (event.target.closest('.pop-shut')) closePlace(true);
});

// --- which did you like more?
/** Each pair stands next to each other on the list, so every answer can change it. */
const rounds = [1, 4, 8, 0, 6, 10, 3, 12, 2, 7, 5, 9];
let round = 0;
let busy = false;
const pairNow = () => {
  const i = rounds[round % rounds.length];
  return round % 2 ? [order[i], order[i + 1]] : [order[i + 1], order[i]];
};
const showPair = () => {
  $('pair').innerHTML = pairNow().map((c) => `<button type="button" data-id="${c.id}"><img src="img/c-${c.id}.webp" alt="${c.what}" width="720" height="480"><span>${c.name}</span></button>`).join('');
};
const next = (text) => {
  $('moved').textContent = `${text}.`;
  busy = true;
  setTimeout(() => {
    round++;
    showPair();
    busy = false;
  }, 1900);
};
$('pair').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || busy) return;
  const won = ranked.find((c) => c.id === button.dataset.id);
  const lost = pairNow().find((c) => c !== won);
  const [had, other] = [scoreOf(won), scoreOf(lost)];
  button.classList.add('won');
  closePlace();
  if (had < other) {
    const [a, b] = [order.indexOf(won), order.indexOf(lost)];
    [order[a], order[b]] = [lost, won];
    count(won, had, other);
    count(lost, other, had);
    next(`${won.name} goes from ${had} to ${other}, and ${sayThe(lost.name)} to ${had}`);
  } else next(`${won.name} keeps its ${had}, above ${sayThe(lost.name)}`);
  choose(won);
});
$('close').addEventListener('click', () => {
  if (!busy) next('Both scores stay as they are');
});
showPair();

/* ---------- One line ---------- */

const glyphs = {
  airport: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500c1 .8 1.600 2.400 1.600 4.100v3.500l8.300 5.700c.5.400.7.800.7 1.300v.8c0 .4-.2.500-.6.400l-8.400-2.700-.3 5 2.300 1.700c.3.300.4.500.4.900v.5c0 .3-.1.400-.4.300L12 22l-3.600 1c-.3.100-.4 0-.4-.3v-.5c0-.4.1-.6.4-.9l2.300-1.700-.3-5L2 17.300c-.4.100-.6 0-.6-.4v-.8c0-.5.200-.9.700-1.300l8.300-5.700V5.600c0-1.700.6-3.300 1.600-4.100z"/></svg>',
  sight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 22V9h2V6h2v3h2V6h6v3h2V6h2v3h2v13h-6.500v-4.500a2.500 2.500 0 0 0-5 0V22zM11.300 1h1.400l4 1.700-4 1.700V6h-1.400z"/></svg>',
  food: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2h1.400v7h1.300V2h1.400v7h1.300V2H12v8c0 1.800-1.100 3-2.500 3.400V22H7.500v-8.600C6.100 13 5 11.800 5 10zM16 22V2c2.500 1.500 3.600 4.600 3.600 8 0 2.200-.5 3.900-1.600 5.200V22z"/></svg>',
  bridge: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 6h22v2.400h-2V18h2v2.400h-6.300V18c0-2.900-2-5.200-4.700-5.200S7.300 15.100 7.300 18v2.400H1V18h2V8.400H1zm6 2.400v2.900a8 8 0 0 1 3.300-1.200V8.400zm6.700 0v1.700a8 8 0 0 1 3.300 1.200V8.400z"/></svg>',
  peak: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 21L9 6.500l4.200 7.600L15.500 10 23 21zM17.500 3a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z"/></svg>',
  gate: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 3c7 1.600 15 1.600 22 0v3.200c-1 .3-2 .5-3 .6V10h1.500v2.500H20V22h-2.700v-9.500H6.700V22H4v-9.500H2.500V10H4V6.800c-1-.1-2-.3-3-.6zm5.700 4.100V10h4V7.400c-1.400 0-2.700-.1-4-.3zm6.600.3V10h4V7.100c-1.300.2-2.600.300-4 .300z"/></svg>',
};
/** The checkpoints of the sample trip, in order, and points the line bends through on its way. */
const saved = [
  { on: [-122.45, 37.8], land: 'United States', part: 'North America', name: 'San Francisco', glyph: 'airport', kind: 'Airport', title: 'San Francisco', says: 'Bags checked. One last look at the bridge.', when: 'Day 1', image: 't-us', alt: 'The Golden Gate Bridge from the beach' },
  { on: [-72.54, -13.16], land: 'Peru', part: 'South America', name: 'Machu Picchu', glyph: 'peak', kind: 'Tourist spot', title: 'Machu Picchu', says: 'Up at four. Worth every step.', when: 'Day 4', image: 't-pe', alt: 'Machu Picchu under the clouds' },
  { on: [-8.61, 41.14], land: 'Portugal', part: 'Europe', name: 'Porto', glyph: 'food', kind: 'Restaurant', title: 'Dinner in Porto', says: 'Grilled sardines, right by the bridge.', when: 'Day 9', image: 't-pt', alt: 'The Dom Luís I Bridge and the roofs of Porto' },
  { on: [37.26, -2.65], land: 'Kenya', part: 'Africa', name: 'Amboseli', glyph: 'peak', kind: 'Tourist spot', title: 'Amboseli', says: 'We counted flamingos and gave up at 60.', when: 'Day 14', image: 't-ke', alt: 'Flamingos in the water at Amboseli' },
  { on: [135.77, 34.97], land: 'Japan', part: 'Asia', name: 'Kyoto', glyph: 'gate', kind: 'Tourist spot', title: 'Fushimi Inari', says: 'Go early. By nine it’s everyone.', when: 'Day 20', image: 't-jp', alt: 'The red gates of Fushimi Inari in Kyoto' },
  { on: [143.1, -38.67], land: 'Australia', part: 'Oceania', name: 'Twelve Apostles', glyph: 'peak', kind: 'Tourist spot', title: 'Twelve Apostles', says: 'There aren’t twelve. Nobody minded.', when: 'Day 26', image: 't-au', alt: 'Rocks in the sea at the Twelve Apostles in Victoria' },
];
const bends = [
  [-122.45, 37.8], [-107, 27], [-88, 6], [-72.54, -13.16], [-51, -10], [-31, 17], [-8.61, 41.14], [11, 36], [26, 14], [37.26, -2.65], [61, -1], [100, 27], [135.77, 34.97], [150, 16], [153, -14], [143.1, -38.67],
];
const stopAtBend = [0, 3, 6, 9, 12, 15];
const flatWide = 2400;
const flatMap = d3.geoNaturalEarth1().rotate([-11, 0]).fitWidth(flatWide, { type: 'Sphere' });
const flatHigh = Math.ceil(d3.geoPath(flatMap).bounds({ type: 'Sphere' })[1][1]);
const paper = $('flat');
const ink = paper.getContext('2d', { alpha: false });
let drawn = null; // the pieces of the map, made once
const spotsAt = saved.map((s) => flatMap(s.on));
/** One smooth line through all the points. */
const curve = (p) => {
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]];
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return d;
};
const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path');
const wholeLine = curve(bends.map((p) => flatMap(p)));
/** How long the line is when it gets to each checkpoint. */
const lengths = stopAtBend.map((i) => {
  if (!i) return 0;
  ruler.setAttribute('d', wholeLine.split('C').slice(0, i + 1).join('C'));
  return ruler.getTotalLength();
});
ruler.setAttribute('d', wholeLine);
const legMiles = stopAtBend.map((i, n) => (n ? d3.geoLength({ type: 'LineString', coordinates: bends.slice(stopAtBend[n - 1], i + 1) }) * 3958.8 : 0));
const milesAt = legMiles.map((_, n) => d3.sum(legMiles.slice(0, n + 1)));

const seas = [['Pacific Ocean', -138, 8, 34], ['Atlantic Ocean', -40, 33, 32], ['Indian Ocean', 79, -22, 34], ['Pacific Ocean', 168, 14, 30], ['Southern Ocean', 20, -58, 26], ['Arabian Sea', 64, 14, 17], ['Caribbean Sea', -74, 15, 15], ['Tasman Sea', 161, -38, 17]];
/** Points along the whole line, close together, so drawing a part of it is quick. */
const dots = 2000;
const along = Array.from({ length: dots + 1 }, (_, i) => {
  const { x, y } = ruler.getPointAtLength((ruler.getTotalLength() * i) / dots);
  return [x, y];
});
const wholeLength = ruler.getTotalLength();
/** Where the line is at a length. */
const pointAt = (length) => {
  const at_ = clamp((length / wholeLength) * dots, 0, dots);
  const i = Math.min(dots - 1, Math.floor(at_));
  return { x: blend(along[i][0], along[i + 1][0], at_ - i), y: blend(along[i][1], along[i + 1][1], at_ - i) };
};
const rim = 8; // room around the map for its gold edge
function makeFlatMap() {
  const path = (what) => new Path2D(d3.geoPath(flatMap)(what) ?? '');
  const lands = new Map(saved.map((s) => [s.land, null]));
  const all_ = new Path2D();
  for (const c of world) {
    if (!c.p.length) continue;
    const p = path(shape(c));
    all_.addPath(p);
    if (lands.has(c.n)) lands.set(c.n, { path: p, box: d3.geoPath(flatMap).bounds(shape(c)) });
  }
  drawn = { sea: path({ type: 'Sphere' }), grid: path(d3.geoGraticule().step([15, 15])()), all: all_, lands: saved.map((s) => lands.get(s.land)) };
}
const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
const landColor = '#A9C8F4';
const coast = '#B4C6DE';
/** The whole map as one picture. `at_` is how big it is mostly shown, so its lines come out as thin as they should. */
function takePicture(scale, at_, isLit) {
  const picture = canvasOf((flatWide + 2 * rim) * scale, (flatHigh + 2 * rim) * scale);
  const c = picture.getContext('2d');
  const stand = (down = 0) => c.setTransform(scale, 0, 0, scale, rim * scale, (rim + down / at_) * scale);
  stand();
  c.lineJoin = 'round';
  c.fillStyle = '#DFE9F5';
  c.fill(drawn.sea);
  c.strokeStyle = 'rgb(11 83 199 / .09)';
  c.lineWidth = 1 / at_;
  c.stroke(drawn.grid);
  // The land lies on the sea like cut paper.
  stand(3);
  c.fillStyle = 'rgb(38 76 134 / .17)';
  c.fill(drawn.all);
  stand();
  c.fillStyle = '#FCFDFE';
  c.fill(drawn.all);
  c.fillStyle = landColor;
  if (isLit) for (const land of drawn.lands) if (land) c.fill(land.path);
  c.strokeStyle = coast;
  c.lineWidth = 0.8 / at_;
  c.stroke(drawn.all);
  // The rim of the globe, now around the flat one.
  c.strokeStyle = '#C6974A';
  c.lineWidth = 5 / at_;
  c.stroke(drawn.sea);
  c.strokeStyle = '#F0D49A';
  c.lineWidth = 1.5 / at_;
  c.stroke(drawn.sea);
  return { picture, scale };
}
/**
 * Drawing every coast again for each frame is too much for a phone. So the map is drawn once, big for
 * up close and small for the end, and moving over it only moves a picture.
 */
let views = null;
function takePictures(close, far, ratio) {
  const most = phone ? 12.5e6 : 28e6; // pixels. An iPhone allows 16.7 million.
  const scale = Math.min(close * ratio, Math.sqrt(most / ((flatWide + 2 * rim) * (flatHigh + 2 * rim))));
  const key = `${scale.toFixed(3)} ${far.toFixed(3)} ${ratio}`;
  if (views?.key === key) return;
  const at_ = close * 0.9;
  views = { key, big: takePicture(scale, at_, false), small: takePicture(far * ratio, far, true), names: null };
  // Each country that turns blue has a picture of its own.
  views.lands = drawn.lands.map((land) => {
    if (!land) return null;
    const [[x, y], [x1, y1]] = land.box;
    const picture = canvasOf((x1 - x + 4) * scale, (y1 - y + 4) * scale);
    const c = picture.getContext('2d');
    c.setTransform(scale, 0, 0, scale, (2 - x) * scale, (2 - y) * scale);
    c.lineJoin = 'round';
    c.fillStyle = landColor;
    c.fill(land.path);
    c.strokeStyle = coast;
    c.lineWidth = 0.8 / at_;
    c.stroke(land.path);
    return { picture, x: x - 2, y: y - 2, w: picture.width / scale, h: picture.height / scale };
  });
}
const nameFont = (px) => `italic ${px}px 'IM Fell English', Georgia, serif`;
/** The names of the seas, also as pictures. */
function takeNames(close, ratio) {
  views.names = seas.map(([name, lon, lat, big]) => {
    const px = big * close ** 0.4 * ratio;
    ink.font = nameFont(px);
    const picture = canvasOf(ink.measureText(name).width + px, px * 1.6);
    const c = picture.getContext('2d');
    c.font = nameFont(px);
    c.textAlign = 'center';
    c.fillStyle = '#5D7FB0';
    c.fillText(name, picture.width / 2, px * 1.1);
    const [x, y] = flatMap([lon, lat]);
    return { picture, px, big, x, y };
  });
}

/* When you are where: a moment before the trip, a stay at each checkpoint, the way to the next, and a last look at everything. */
const before = 0.32;
const stay = 0.32;
const move_ = 0.86;
const out = 0.62;
const comesTo = saved.map((_, n) => before + n * (stay + move_));
const leaves = comesTo.map((t) => t + stay);
const tripLong = leaves.at(-1) + out + 0.4; // in screens. The box in the style sheet is one screen longer.
/** Sets off slowly, is quick on the way and arrives slowly. */
const glide = (t) => (t < 0.5 ? 0.5 * (2 * t) ** 3.2 : 1 - 0.5 * (2 - 2 * t) ** 3.2);
const whereAt = (t) => {
  let n = 0;
  while (n < saved.length - 1 && t >= comesTo[n + 1]) n++;
  const on = n < saved.length - 1 ? glide(clamp((t - leaves[n]) / move_)) : 0;
  return { n, on, isThere: t >= comesTo[n] - 0.06 && t < leaves[n] + 0.02 };
};

$('spots').innerHTML = saved.map((c, i) => `<button class="mark ahead" type="button" data-i="${i}" aria-expanded="false" aria-controls="spot-${i}" aria-label="${c.kind}: ${c.title}"><i>${glyphs[c.glyph]}</i><span aria-hidden="true">${c.name}</span></button>`).join('') + saved.map((c, i) => `<article class="pop spot above" id="spot-${i}" aria-label="${c.title}"><div class="pop-spin"><div class="pop-back" aria-hidden="true">${glyphs[c.glyph]}</div><div class="pop-front"><img src="img/${c.image}.webp" alt="${c.alt}" width="640" height="427"><button class="pop-shut" type="button" aria-label="Close ${c.title}">${cross}</button><p class="spot-kind"><span>${c.kind}</span><span>${c.when}</span></p><h3>${c.title}</h3><p class="spot-says">${c.says}</p></div></div></article>`).join('');
const marks = [...$('spots').querySelectorAll('.mark')];
const spots = [...$('spots').querySelectorAll('.spot')];
const markNames = marks.map((m) => m.querySelector('span'));
// Two of the names go above the line, where there is room.
for (const i of [0, 2, 4]) marks[i].classList.add('name-up');
let opened = -1;
/** What you opened or closed yourself wins, until you scroll on. */
let byHand = null;
let tripAt = 0;
let paperDirty = true;
let tall = [];
let broad = [];
let paperSize = [0, 0];
const movesUntil = saved.map(() => 0); // a card that closes still goes along with its place
const openSpot = (i) => {
  if (i === opened) return;
  if (opened >= 0) {
    marks[opened].setAttribute('aria-expanded', 'false');
    movesUntil[opened] = performance.now() + 700;
  }
  if (i >= 0) marks[i].isPlaced = false;
  spots.forEach((spot, n) => spot.classList.toggle('open', n === i));
  if (i >= 0) marks[i].setAttribute('aria-expanded', 'true');
  opened = i;
  paperDirty = true;
};
const closeByHand = () => {
  const i = opened;
  byHand = { at: tripAt, spot: -1 };
  openSpot(-1);
  marks[i]?.focus({ preventScroll: true });
};
$('spots').addEventListener('click', (event) => {
  const button = event.target.closest('.mark');
  if (button) {
    const i = opened === +button.dataset.i ? -1 : +button.dataset.i;
    byHand = { at: tripAt, spot: i };
    return openSpot(i);
  }
  if (event.target.closest('.pop-shut')) closeByHand();
});
addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (opened >= 0 && tripSeen) closeByHand();
  else closePlace(true);
});

/** How close the map is at a checkpoint, and how small at the end. */
const zooms = (W, H) => [phone ? 0.92 : clamp(W / 860, 1.15, 1.9), Math.max(0.05, Math.min((W - (phone ? 16 : 96)) / flatWide, (H - (phone ? 300 : 400)) / flatHigh))];
function layTrip() {
  const ratio = Math.min(2, devicePixelRatio || 1);
  paperSize = [paper.clientWidth, paper.clientHeight];
  paper.width = Math.round(paperSize[0] * ratio);
  paper.height = Math.round(paperSize[1] * ratio);
  paper.ratio = ratio;
  tall = spots.map((spot) => spot.offsetHeight);
  broad = spots.map((spot) => spot.offsetWidth);
  if (drawn) takePictures(...zooms(...paperSize), ratio);
  paperDirty = true;
}
let tripSeen = false;
const write = (el, text) => {
  if (el.textContent !== text) el.textContent = text;
};
function moveTrip() {
  if (!paperDirty || !views) return;
  paperDirty = false;
  const [W, H] = paperSize;
  const t = still ? tripLong : tripAt;
  const { n, on, isThere } = whereAt(t);
  const all_ = still ? 1 : between(t, leaves.at(-1), leaves.at(-1) + out);
  const done = blend(lengths[n], lengths[n + 1] ?? lengths[n], on);
  const here = pointAt(done);
  // The camera follows the tip of the line. Between two places it steps back a little.
  const [close, far] = zooms(W, H);
  const step = close * (1 - 0.36 * Math.sin(Math.PI * on));
  const z = Math.exp(blend(Math.log(step), Math.log(far), all_));
  const look = [blend(here.x, flatWide / 2, all_), blend(here.y, flatHigh / 2, all_)];
  const spot = [blend(phone ? W / 2 : W * 0.68, W / 2, all_), blend(phone ? H * (H < 660 ? 0.7 : 0.67) : H * 0.62, H * (phone ? 0.6 : 0.54), all_)];
  const [tx, ty] = [spot[0] - look[0] * z, spot[1] - look[1] * z];
  const r = paper.ratio;
  const names = views.names ?? takeNames(close, r) ?? views.names;

  ink.setTransform(1, 0, 0, 1, 0, 0);
  ink.fillStyle = '#F5F7FA';
  ink.fillRect(0, 0, paper.width, paper.height);
  ink.setTransform(r * z, 0, 0, r * z, r * tx, r * ty);
  ink.lineJoin = ink.lineCap = 'round';
  const lay_ = ({ picture, scale }) => ink.drawImage(picture, -rim, -rim, picture.width / scale, picture.height / scale);
  // The small picture takes over on the way out.
  const isSmall = still ? 1 : 1 - between(z, far * 1.25, far * 2);
  if (isSmall < 1) {
    lay_(views.big);
    // Each country you come to turns blue.
    views.lands.forEach((land, i) => {
      const lit = between(t, comesTo[i] - 0.12, comesTo[i] + 0.08);
      if (!land || !lit || (land.x + land.w) * z + tx < 0 || land.x * z + tx > W || (land.y + land.h) * z + ty < 0 || land.y * z + ty > H) return;
      ink.globalAlpha = lit;
      ink.drawImage(land.picture, land.x, land.y, land.w, land.h);
    });
  }
  if (isSmall) {
    ink.globalAlpha = isSmall;
    lay_(views.small);
  }
  ink.globalAlpha = 1;
  for (const { picture, px, big, x, y } of names) {
    const now_ = big * z ** 0.4;
    if (now_ < 13 || (all_ > 0.5 && (phone || big < 30)) || y * z + ty > H - (phone ? 190 : 150)) continue;
    const k = now_ / px / z;
    ink.drawImage(picture, x - (picture.width / 2) * k, y - px * 1.1 * k, picture.width * k, picture.height * k);
  }
  // One line: the way to come is faint, the way you went is blue. Only what is on the screen is drawn.
  const reach = clamp((done / wholeLength) * dots, 0, dots);
  const jump = Math.max(1, Math.round(1.6 / z));
  const isOn = ([x, y]) => x * z + tx > -60 && x * z + tx < W + 60 && y * z + ty > -60 && y * z + ty < H + 60;
  const trace = (from_, to) => {
    ink.beginPath();
    let last_ = pointAt((from_ / dots) * wholeLength);
    last_ = [last_.x, last_.y];
    let isDown = false;
    for (let i = Math.floor(from_ / jump) * jump + jump; ; i += jump) {
      const isEnd = i >= to;
      const tip = isEnd ? pointAt((to / dots) * wholeLength) : null;
      const p = isEnd ? [tip.x, tip.y] : along[i];
      if (isOn(last_) || isOn(p)) {
        if (!isDown) ink.moveTo(...last_);
        ink.lineTo(...p);
        isDown = true;
      } else isDown = false;
      last_ = p;
      if (isEnd) return;
    }
  };
  if (reach < dots) {
    trace(reach, dots);
    ink.strokeStyle = 'rgb(11 83 199 / .22)';
    ink.lineWidth = 2.5 / z;
    ink.stroke();
  }
  if (reach > 0) {
    trace(0, reach);
    ink.strokeStyle = '#FCFDFE';
    ink.lineWidth = 8.5 / z;
    ink.stroke();
    ink.strokeStyle = '#0B53C7';
    ink.lineWidth = 4 / z;
    ink.stroke();
  }
  if (all_ < 1) {
    ink.globalAlpha = 1 - all_;
    ink.beginPath();
    ink.arc(here.x, here.y, 20 / z, 0, 7);
    ink.fillStyle = 'rgb(11 83 199 / .2)';
    ink.fill();
    ink.beginPath();
    ink.arc(here.x, here.y, 9 / z, 0, 7);
    ink.fillStyle = '#0B53C7';
    ink.fill();
    ink.strokeStyle = '#fff';
    ink.lineWidth = 3 / z;
    ink.stroke();
    ink.globalAlpha = 1;
  }

  if (byHand && Math.abs(byHand.at - t) > 0.12) byHand = null;
  openSpot(byHand ? byHand.spot : isThere && !still && all_ === 0 ? n : -1);
  const veil = 1 - all_;
  $('trip-veil').style.opacity = veil.toFixed(3);
  // On a phone the explanation makes room once the trip is underway.
  const told = phone ? between(t, before * 0.45, before) : 0;
  put($('trip-veil'), 0, -190 * told);
  fade($('trip-words'), still ? 0 : veil);
  if (still) fade($('trip-words'), 0);
  put($('trip-words'), 0, -all_ * 60);
  $('trip-more').style.opacity = (1 - told).toFixed(3);
  fade($('trip-end'), between(all_, 0.6, 1));
  const small = blend(1, phone ? 0.62 : 0.86, all_);
  const now_ = performance.now();
  marks.forEach((m, i) => {
    const x = tx + spotsAt[i][0] * z;
    const y = ty + spotsAt[i][1] * z;
    const seen_ = x > -40 && x < W + 40 && y > -40 && y < H + 40 && (phone || all_ > 0.4 || x > W * 0.36);
    m.style.visibility = seen_ ? '' : 'hidden';
    if (seen_) put(m, x, y, small);
    m.classList.toggle('ahead', t < comesTo[i] - 0.06);
    markNames[i].style.opacity = i === opened || (phone && all_ > 0.3) ? 0 : '';
    // Only a card you can see goes along. One that is closing needs a few more frames.
    const isClosing = i !== opened && now_ < movesUntil[i];
    if (isClosing) paperDirty = true;
    if (i !== opened && !isClosing) return;
    const wide_ = broad[i];
    const left = clamp(x - wide_ / 2, 12, W - wide_ - 12);
    // A card goes above its place or under it when it opens, and stays on that side until it has closed.
    if (i === opened && !m.isPlaced) {
      m.isPlaced = true;
      m.isAbove = y - tall[i] - 34 * small > (phone ? 60 : 70);
    }
    const isAbove = m.isAbove ?? true;
    if (i === opened) {
      spots[i].classList.toggle('above', isAbove);
      spots[i].classList.toggle('under', !isAbove);
    }
    spots[i].style.setProperty('--tail', `${clamp(x - left, 24, wide_ - 24).toFixed(1)}px`);
    put(spots[i], left, isAbove ? y - tall[i] - 34 * small : y + 32 * small);
  });

  write($('miles'), Math.round(blend(milesAt[n], milesAt[n + 1] ?? milesAt[n], on)).toLocaleString('en-US'));
  const lands_ = still ? saved.length : saved.filter((_, i) => t >= comesTo[i] - 0.06).length || 1;
  write($('lands'), String(lands_));
  write($('lands-word'), lands_ === 1 ? 'Continent' : 'Continents');
  sayTrip(n, on, all_);
}

// --- GO scrolls for you, so there is only ever one place the trip can be
const go = $('go');
const finish = $('finish');
let state = 'ready'; // then moving, paused and done
let riding = 0; // where the page is while GO scrolls it
const tripBox = $('trip');
const tripTop = () => tripBox.offsetTop;
function sayTrip(n, on, all_) {
  let says;
  if (state === 'done' && all_ < 0.5) says = `${Math.round(blend(milesAt[n], milesAt[n + 1] ?? milesAt[n], on)).toLocaleString('en-US')} miles, San Francisco to ${saved[on > 0.5 ? n + 1 : n].name}.`;
  else if (still || all_ > 0.5) says = 'San Francisco to Australia, a sample trip';
  else if (state === 'paused') says = 'Paused. Resume when you set off again.';
  else if (on > 0 && on < 1) says = `On the way to ${saved[n + 1].part}`;
  else says = tripAt < before * 0.6 ? 'A sample trip. Scroll, or press GO.' : saved[n].part;
  if ($('trip-says').textContent !== says) $('trip-says').textContent = says;
}
function setTrip(next_) {
  state = next_;
  $('trip-stage').dataset.state = next_;
  go.textContent = { moving: 'Pause', paused: 'Resume' }[next_] ?? 'GO';
  if (next_ !== 'paused' && document.activeElement === finish) go.focus({ preventScroll: true });
  finish.hidden = next_ !== 'paused';
  riding = scrollY;
  paperDirty = true;
}
function ride(step) {
  if (state !== 'moving') return;
  const end = tripTop() + tripLong * vh;
  const t = (riding - tripTop()) / vh;
  const { isThere } = whereAt(t);
  // It goes slower at a checkpoint, so you can read the card.
  riding = Math.min(end, riding + step * vh * (isThere && t < leaves.at(-1) ? 0.00014 : 0.00044));
  scrollTo({ top: riding, behavior: 'instant' });
  if (riding >= end) setTrip('ready');
}
go.addEventListener('click', () => {
  if (state === 'moving') return setTrip('paused');
  // From the start again, when it was over.
  if (tripAt > leaves.at(-1) || state === 'done') scrollTo({ top: tripTop() + before * 0.5 * vh, behavior: 'instant' });
  setTrip('moving');
});
finish.addEventListener('click', () => setTrip('done'));
// Your own scrolling always wins.
const byYou = () => {
  if (state === 'moving') setTrip('paused');
};
addEventListener('wheel', byYou, { passive: true });
addEventListener('touchmove', byYou, { passive: true });
addEventListener('keydown', (event) => {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) byYou();
});

/* ---------- One card in the light ---------- */

const cards = [
  ['wayfarer', '#26251F', '#DEDBD4', 'Wayfarer, stitched on linen'],
  ['voyager', '#1C1509', '#C08F52', 'Voyager, in brass, with an astrolabe'],
  ['navigator', '#12161C', '#B3BAC1', 'Navigator, in silver, with a chart of the stars'],
  ['cartographer', '#211803', '#DDB04F', 'Cartographer, a coast engraved in gold'],
  ['emissary', '#1B2026', '#EEF0F2', 'Emissary, in platinum, with a compass rose'],
  ['sovereign', '#EEF1F6', '#3B4454', 'Sovereign, the world in obsidian'],
];
$('wheel').innerHTML = cards.map(([id, ink]) => `<li style="--art:url(img/${id}.webp)"><div class="metal" style="background-image:var(--art);color:${ink}"><p><strong>${id[0].toUpperCase() + id.slice(1)}</strong><span>Your name</span><span>User 1 of 1,000</span></p><span class="metal-shine"></span><span class="metal-shade"></span></div><div class="metal-mirror"></div></li>`).join('');
$('metals').innerHTML = cards.map(([id, , metal]) => `<button type="button" style="--metal:${metal}" aria-label="${id[0].toUpperCase() + id.slice(1)}"></button>`).join('');
const stage = $('stage');
const wheel = [...$('wheel').children].map((li) => ({ li, light: li.querySelector('.metal-shine'), dim: li.querySelector('.metal-shade'), mirror: li.querySelector('.metal-mirror') }));
const all = cards.length;
let spun = 0; // which card is in front. Between two cards it is a fraction, and it can go around.
let stopAt = 0;
let roll = 0; // the speed of the wheel
let grip = null;
let rolling = false;
let lastRoll = 0;
let front = -1;
let turnsBySelf = 0;

const layWheel = () => {
  const w = wheel[0].li.offsetWidth;
  wheel.forEach(({ li, light, dim, mirror }, i) => {
    let p = (((i - spun) % all) + all) % all;
    if (p > all / 2) p -= all;
    const d = Math.abs(p);
    if (d > 2.7) return void (li.style.visibility = 'hidden');
    const near = Math.max(0, 1 - d);
    li.style.visibility = '';
    li.style.zIndex = 100 - Math.round(d * 20);
    li.style.opacity = Math.min(1, (2.7 - d) * 1.6).toFixed(3);
    li.style.transform = `translate3d(${(Math.sign(p) * Math.sin(Math.min(d, 3) * 0.5236) * 1.6 * w).toFixed(2)}px, ${(-0.052 * w * Math.min(d, 2)).toFixed(2)}px, 0) scale(${(1 / (1 + 0.36 * d)).toFixed(4)}) rotateY(${(-15 * Math.max(-1, Math.min(1, p))).toFixed(2)}deg)`;
    light.style.opacity = near.toFixed(3);
    light.style.setProperty('--at', `${(50 + p * 95).toFixed(1)}%`);
    dim.style.opacity = Math.min(1, d * 0.86 + Math.max(0, d - 1) * 0.12).toFixed(3);
    dim.style.setProperty('--from', p > 0 ? '90deg' : '270deg');
    mirror.style.opacity = (near ** 2).toFixed(3);
  });
  const now = ((Math.round(spun) % all) + all) % all;
  if (now === front) return;
  front = now;
  $('made').textContent = cards[now][3];
  [...$('metals').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === now)));
};
function rollOn(now) {
  const step = Math.min(40, now - lastRoll) / 1000;
  lastRoll = now;
  if (!grip) {
    // A spring that settles without swinging back.
    roll += ((stopAt - spun) * 70 - roll * 16.7) * step;
    spun += roll * step;
    if (Math.abs(stopAt - spun) < 0.0008 && Math.abs(roll) < 0.004) {
      spun = stopAt;
      roll = 0;
      rolling = false;
      return layWheel();
    }
  }
  layWheel();
  requestAnimationFrame(rollOn);
}
const spinTo = (to) => {
  stopAt = to;
  if (calm.matches) {
    spun = to;
    return layWheel();
  }
  if (rolling) return;
  rolling = true;
  lastRoll = performance.now();
  requestAnimationFrame(rollOn);
};
/** To a card, the short way around. */
const spinToCard = (i) => {
  let by = (((i - stopAt) % all) + all) % all;
  if (by > all / 2) by -= all;
  spinTo(Math.round(stopAt) + by);
};
const takeOver = () => {
  turnsBySelf = -1;
  $('made').setAttribute('aria-live', 'polite');
};
stage.addEventListener('pointerdown', (event) => {
  if (event.button) return;
  takeOver();
  grip = { x: event.clientX, from: spun, moved: false, last: event.clientX, time: event.timeStamp, speed: 0 };
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove', (event) => {
  if (!grip) return;
  const w = wheel[0].li.offsetWidth * 0.8;
  if (!grip.moved && Math.abs(event.clientX - grip.x) < 6) return;
  grip.moved = true;
  const time = Math.max(1, event.timeStamp - grip.time);
  grip.speed = grip.speed * 0.6 + ((grip.last - event.clientX) / w / time) * 400;
  grip.last = event.clientX;
  grip.time = event.timeStamp;
  spun = grip.from + (grip.x - event.clientX) / w;
  if (calm.matches) layWheel();
  else spinTo(spun);
});
const dropGrip = (event) => {
  if (!grip) return;
  const { moved, speed, from, time } = grip;
  grip = null;
  if (moved) {
    const fresh = event.timeStamp - time < 90 ? speed * 0.28 : 0;
    // A short pull is enough to bring the next card.
    const pulled = spun - from;
    const to = Math.round(spun + Math.max(-1.2, Math.min(1.2, fresh)) + (Math.abs(pulled) > 0.16 && Math.abs(pulled) < 1 ? Math.sign(pulled) * 0.34 : 0));
    roll = calm.matches || !fresh ? 0 : Math.max(-8, Math.min(8, speed));
    return spinTo(to);
  }
  stopAt = from;
  if (event.type === 'pointercancel') return spinTo(Math.round(from));
  // A tap on a card at the side brings it to the front.
  const box = stage.getBoundingClientRect();
  const x = event.clientX - box.left - box.width / 2;
  const w = wheel[0].li.offsetWidth;
  if (event.clientY - box.top > w * 0.9) return spinTo(Math.round(from));
  spinTo(Math.round(from) + (Math.abs(x) < w / 2 ? 0 : Math.sign(x) * (Math.abs(x) > w * 1.18 ? 2 : 1)));
};
stage.addEventListener('pointerup', dropGrip);
stage.addEventListener('pointercancel', dropGrip);
let swiped = 0;
stage.addEventListener('wheel', (event) => {
  if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
  event.preventDefault();
  takeOver();
  if (event.timeStamp - swiped < 340 || Math.abs(event.deltaX) < 12) return;
  swiped = event.timeStamp;
  spinTo(Math.round(stopAt) + Math.sign(event.deltaX));
}, { passive: false });
$('metals').addEventListener('click', (event) => {
  const i = [...$('metals').children].indexOf(event.target.closest('button'));
  if (i < 0) return;
  takeOver();
  spinToCard(i);
});
$('metals').addEventListener('keydown', (event) => {
  const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!by) return;
  event.preventDefault();
  takeOver();
  spinTo(Math.round(stopAt) + by);
  $('metals').children[((stopAt % all) + all) % all].focus();
});
new ResizeObserver(layWheel).observe(stage);
layWheel();
/* ---------- Earn badges ---------- */

/** Each has its name, how you earn it, and its steps: names, or how many of what. */
const badges = {
  nordics: ['Nordics', 'Add all 5 Nordic countries.', ['Denmark', 'Finland', 'Iceland', 'Norway', 'Sweden']],
  'silk-road': ['Silk Road', 'Add all 7 countries along it.', ['Turkey', 'Georgia', 'Turkmenistan', 'Uzbekistan', 'Tajikistan', 'Kyrgyzstan', 'China']],
  andes: ['Andes', 'Add all 6 countries of the Andes.', ['Colombia', 'Ecuador', 'Peru', 'Bolivia', 'Chile', 'Argentina']],
  balkans: ['Balkans', 'Add all 9 countries.', [9, 'countries']],
  'low-tide': ['Low Tide', 'Arrive in a country in one of its three quietest months.', ['A quiet month']],
  'party-of-one': ['Party of One', 'Take a trip with nobody tagged.', ['A trip on your own']],
  'co-pilot': ['Co-Pilot', 'Take five trips with the same friend.', [5, 'trips']],
  'second-home': ['Second Home', 'Take three separate trips to the same country.', [3, 'trips']],
  pangaea: ['Pangaea', 'Add somewhere on six continents. You don’t need Antarctica.', ['Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America']],
  antarctica: ['Antarctica', 'Add somewhere in Antarctica.', ['Antarctica']],
  'countries-10': ['10 countries', 'Add ten countries.', [10, 'countries']],
  'countries-25': ['25 countries', 'Add twenty-five countries.', [25, 'countries']],
  'countries-50': ['50 countries', 'Add fifty countries.', [50, 'countries']],
  'countries-100': ['100 countries', 'Add a hundred countries.', [100, 'countries']],
  africa: ['Africa', 'Add somewhere in Africa.', ['Africa']],
  asia: ['Asia', 'Add somewhere in Asia.', ['Asia']],
  europe: ['Europe', 'Add somewhere in Europe.', ['Europe']],
  'north-america': ['North America', 'Add somewhere in North America.', ['North America']],
  oceania: ['Oceania', 'Add somewhere in Oceania.', ['Oceania']],
  'south-america': ['South America', 'Add somewhere in South America.', ['South America']],
};
const ids = Object.keys(badges);
$('board').innerHTML = ids.map((id) => `<li><button type="button" data-id="${id}" aria-label="${badges[id][0]}" aria-pressed="false"><img class="blank" src="img/${id}-blank.webp" alt="" width="240" height="240" loading="lazy"><img class="enamel" src="img/${id}.webp" alt="" width="400" height="400" loading="lazy"></button></li>`).join('');
const tiles = Object.fromEntries([...$('board').querySelectorAll('button')].map((b) => [b.dataset.id, b]));
const coin = $('coin');
let showing = 0; // counts up, so an older badge stops when another one is picked
let earnSeen = false;
const later = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const stepsOf = (id) => {
  const what = badges[id][2];
  const isCount = typeof what[0] === 'number';
  const total = isCount ? what[0] : what.length;
  const pieces = Math.min(total, 25);
  const say = (n) => {
    if (isCount) $('steps').textContent = `${n} of ${total} ${what[1]}`;
    else $('steps').innerHTML = what.map((word, i) => `<span class="${i < n ? 'on' : ''}">${word}</span>`).join(', ');
    [...$('bar').children].forEach((piece, i) => piece.classList.toggle('on', i < Math.round((n / total) * pieces)));
  };
  return { total, pieces, say };
};
/** Shows a badge that isn't earned yet. */
const dress = (id) => {
  const { pieces, say } = stepsOf(id);
  for (const [key, tile] of Object.entries(tiles)) tile.setAttribute('aria-pressed', String(key === id));
  coin.classList.remove('earned');
  tiles[id].classList.remove('got');
  coin.querySelector('.blank').src = `img/${id}-blank.webp`;
  coin.querySelector('.enamel').src = `img/${id}.webp`;
  [$('badge-name').textContent, $('badge-how').textContent] = badges[id];
  $('bar').innerHTML = '<i></i>'.repeat(pieces);
  say(0);
};
dress('nordics');

async function earnBadge(id, isTapped = false) {
  const mine = ++showing;
  const { total, pieces, say } = stepsOf(id);
  dress(id);
  const finishIt = () => {
    say(total);
    coin.classList.add('earned');
    tiles[id].classList.add('got');
  };
  if (calm.matches) return finishIt();
  await later(isTapped ? 300 : 1100);
  const quick = total > 12;
  for (let n = 1; n <= total && mine === showing; n++) {
    say(n);
    await later(quick ? 900 / total : pieces > 7 ? 130 : 330);
  }
  if (mine !== showing) return;
  finishIt();
}
let playsBySelf = true;
$('board').addEventListener('click', (event) => {
  const tile = event.target.closest('button');
  if (!tile) return;
  playsBySelf = false;
  $('says-badge').setAttribute('aria-live', 'polite');
  earnBadge(tile.dataset.id, true);
  // On a phone the badge is above the list.
  const box = coin.getBoundingClientRect();
  if (box.top < 60) scrollBy({ top: box.top - 180, behavior: calm.matches ? 'auto' : 'smooth' });
});
async function playBadges() {
  for (const id of ['nordics', 'low-tide', 'silk-road', 'party-of-one', 'co-pilot', 'andes', 'second-home', 'countries-10', 'balkans', 'pangaea']) {
    while (!earnSeen && playsBySelf) await later(250);
    if (!playsBySelf) return;
    await earnBadge(id);
    if (calm.matches) return;
    await later(2600);
    if (!playsBySelf) return;
  }
}
let hasPlayed = false;
new IntersectionObserver(([entry]) => {
  earnSeen = entry.isIntersecting;
  if (!earnSeen || hasPlayed) return;
  hasPlayed = true;
  if (still) Object.values(tiles).forEach((tile) => tile.classList.add('got'));
  playBadges();
}, { threshold: 0.25 }).observe($('earn'));

/* ---------- Everything moves together ---------- */

const openingBox = document.querySelector('.opening');
const cardsBox = $('cards');
const earnBox = $('earn');
const lastBox = $('last');
const tilesInOrder = [...$('board').children];
let boxes = {};
let laid = '';
function lay() {
  vw = document.documentElement.clientWidth;
  // The height of the pinned screen, which stays the same when Safari's bars come and go.
  still = calm.matches || innerHeight < 520;
  document.documentElement.classList.toggle('still', still);
  vh = still ? innerHeight : $('opening-stage').offsetHeight;
  phone = vw <= 860;
  const now = `${vw} ${vh} ${still}`;
  makePins();
  layOpening();
  if (now !== laid) {
    laid = now;
    layTrip();
    layWheel();
  }
  const top = (el) => el.getBoundingClientRect().top + scrollY;
  boxes = { opening: top(openingBox), trip: top(tripBox), cards: top(cardsBox), earn: top(earnBox), last: top(lastBox) };
  boardTop = $('board').offsetTop;
  boardHigh = $('board').offsetHeight;
  across = tilesInOrder.length ? getComputedStyle($('board')).gridTemplateColumns.split(' ').length : 3;
  lastHigh = lastBox.offsetHeight;
  tileTops = tilesInOrder.map((li) => li.offsetTop + li.offsetHeight / 2);
  fresh = true;
}
let tileTops = []; // from the top of their part of the page
let boardTop = 0;
let boardHigh = 0;
let across = 3;
let lastHigh = 0;
let fresh = true;
let lastTime = 0;
const drift = [0, -110, 60]; // how far each column of badges goes ahead or stays behind
function everything(now) {
  requestAnimationFrame(everything);
  const step = Math.min(60, now - lastTime);
  lastTime = now;
  ride(step);
  const real = scrollY;
  const was = gone;
  // While GO scrolls, the exact place counts. The page itself only moves by whole pixels, and that would shake.
  gone = state === 'moving' ? riding : still ? real : gone + (real - gone) * (1 - Math.exp(-step / 70));
  if (Math.abs(real - gone) < 0.3) gone = real;
  const moved = gone !== was || fresh;
  fresh = false;

  if (moved) {
    $('nav').classList.toggle('is-off', real > 60);
    scene = still ? 0 : clamp((gone - boxes.opening) / vh, 0, 3);
    if (scene < 3 || still) moveOpening();
    if (scene < 1.5 && !still) closePlace();
    pinsMove = true;
  }
  // The globe rests while it is out of sight.
  if (real < boxes.trip + 100) turnGlobe(step);

  const t = (gone - boxes.trip) / vh;
  tripSeen = t > -1.1 && t < tripLong + 1.1;
  if (tripSeen) {
    const at_ = clamp(t, 0, tripLong);
    if (at_ !== tripAt) {
      tripAt = at_;
      paperDirty = true;
      if ((state === 'done' && moved && Math.abs(real - riding) > vh * 0.1) || (state === 'paused' && tripAt > leaves.at(-1))) setTrip('ready');
    }
    moveTrip();
  }

  if (!moved || still) return;
  // The night opens up from a window to the whole screen.
  const c = (gone - boxes.cards) / vh;
  if (c > -1.1 && c < 2.2) {
    const open = between(c, -0.75, 0);
    const inset = (1 - open) * vw * 0.09;
    // On a phone it comes up with round corners instead, which costs nothing.
    $('cards-stage').style.clipPath = open === 1 || phone ? 'none' : `inset(${((1 - open) * 40).toFixed(1)}px ${inset.toFixed(1)}px 0 round ${((1 - open) * 40).toFixed(1)}px ${((1 - open) * 40).toFixed(1)}px 0 0)`;
    $('room').style.opacity = blend(0.25, 1, between(c, -0.4, 0.15)).toFixed(3);
    if (turnsBySelf >= 0) {
      const to = clamp(Math.floor((c - 0.12) / 0.3) + 1, 0, all - 1);
      if (to !== turnsBySelf) {
        turnsBySelf = to;
        spinTo(to);
      }
    }
  }
  const e = (gone - boxes.earn) / vh;
  if (e > -1.2 && e < 3) {
    const middle_ = gone + vh / 2 - boxes.earn - boardTop - boardHigh / 2;
    tilesInOrder.forEach((li, i) => {
      const by = (middle_ / vh) * drift[i % across % 3] * (phone ? 0.35 : 1);
      put(li, 0, by);
      const y = boxes.earn + tileTops[i] + by - gone;
      if (y < vh * 0.8) li.firstElementChild.classList.add('got');
    });
  }
  const l = (gone - boxes.last) / vh;
  if (l > -1.2) put($('last-photo'), 0, clamp(l + 0.5, -1, 1) * lastHigh * 0.11);
}

fetch('world.json').then((r) => r.json()).then(async (list_) => {
  world = list_;
  makeFlatMap();
  laid = '';
  lay();
  ball = makeBall(map, inEnamel, 2048, () => turn) ?? makeFlat();
  map.classList.add('ready');
  dirty = paperDirty = true;
  await document.fonts?.load("italic 20px 'IM Fell English'").catch(() => {});
  views.names = null;
  paperDirty = true;
}).catch((error) => {
  console.error(error);
  $('said').textContent = 'The globe didn’t load';
  $('latest').textContent = 'Reload the page to try again';
});
lay();
requestAnimationFrame(everything);
new ResizeObserver(lay).observe(document.body);
new ResizeObserver(lay).observe(pitch);
// Safari's bars come and go while you scroll. That changes nothing here, so it may not cost anything.
addEventListener('resize', () => {
  const isStill = calm.matches || innerHeight < 520;
  if (document.documentElement.clientWidth !== vw || isStill !== still || still || $('opening-stage').offsetHeight !== vh) lay();
});
calm.addEventListener('change', lay);
document.fonts?.ready.then(lay);
// A link takes you away from the trip, also while GO is scrolling.
for (const link of document.querySelectorAll('a[href^="#"]')) link.addEventListener('click', byYou);
for (const link of document.querySelectorAll('.nav-links a')) {
  link.addEventListener('click', (event) => {
    if (still) return;
    event.preventDefault();
    // Straight to where that part is all there, instead of its first empty moment.
    const to = { '#scores': boxes.opening + 2.25 * vh, '#trip': boxes.trip + before * vh, '#cards': boxes.cards + 0.05 * vh, '#earn': boxes.earn }[link.getAttribute('href')];
    scrollTo({ top: to, behavior: 'smooth' });
  });
}


const more = [
  ['Golden Gate Bridge, San Francisco', 'Frank Schulenburg', sa('4.0'), 'Golden_Gate_Bridge_as_seen_from_Marshall%E2%80%99s_Beach,_March_2018.jpg'],
  ['Hamnøy, Norway', 'Luxil', sa('4.0'), 'Hamnoy_Lofoten_Noorwegen.jpg'],
  ['Serengeti National Park, Tanzania', 'Diego Delso', sa('4.0'), 'Acacia_(Vachellia_tortilis),_parque_nacional_Serengueti,_Tanzania,_2024-05-26,_DD_26.jpg'],
  ['Gásadalur, Faroe Islands', 'Stefan Wisselink', ['CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0'], 'G%C3%A1sadalur_(20691451558).jpg'],
  ['Wale Street, Cape Town', 'Dietmar Rabich', sa('4.0'), 'Cape_Town_(ZA),_Wale_Street_--_2024_--_3544.jpg'],
].map(([what, who, [license, terms], file]) => ({ what, who, license, terms, url: `https://commons.wikimedia.org/wiki/File:${file}` }));
$('credits').innerHTML = [...ranked, ...more].map(({ what, who, license, terms, url }) => `<li>${what}: <a href="${url}">photo by ${who}</a>, <a href="${terms}">${license}</a>, cropped</li>`).join('') + '<li>Coastlines and countries: Natural Earth, public domain</li>';
}
