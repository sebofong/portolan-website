{
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const f1 = (n) => n.toFixed(1);

/* ---------- The form ---------- */

/** Where the emails go. Null in the preview, and then nothing is saved or sent. The key may be public: it can only add to the list. */
const list = { url: 'https://wfsakmpbbkvitjvhlpul.supabase.co', key: 'sb_publishable_iQ3IkYmQ5ZMYrgKO1o49qw_NHV_5nS4' };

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
$('back').addEventListener('click', (event) => {
  event.preventDefault();
  $('join').scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  $('email').focus({ preventScroll: true });
});

/* ---------- The lines of a portolan chart ---------- */

const fan = (x, y, n, turn, from, to) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ((turn + (i * 360) / n) * Math.PI) / 180;
    d += `M${f1(x + from * Math.cos(a))} ${f1(y + from * Math.sin(a))}L${f1(x + to * Math.cos(a))} ${f1(y + to * Math.sin(a))}`;
  }
  return d;
};
const hero = document.querySelector('.hero');
const rays = document.querySelector('.rays');
const drawRays = () => {
  const box = hero.getBoundingClientRect();
  const g = $('globe').getBoundingClientRect();
  const x = g.left - box.left + g.width / 2;
  const y = g.top - box.top + g.height / 2;
  const far = Math.hypot(box.width, box.height);
  rays.innerHTML = `<path d="${fan(x, y, 48, 0, g.width * 0.45, far)}"/>`;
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
  document.querySelector('.rim').innerHTML = `<defs>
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
let turn = [22, -22];
let speed = [calm.matches ? 0 : 0.006, 0]; // degrees in a millisecond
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
function makeHalf(pole, side) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const ctx = canvas.getContext('2d');
  const scale = side / 2 / ((edgeOfHalf * Math.PI) / 180);
  const projection = d3.geoAzimuthalEquidistant().rotate([0, -90 * pole]).scale(scale).translate([side / 2, side / 2]);
  const gold = side / 900;
  ctx.fillStyle = '#14225F';
  ctx.fillRect(0, 0, side, side);
  // Land that lies wholly on the other half is left out.
  const isHere = (point) => point[1] * pole > 90 - edgeOfHalf;
  const land = new Map();
  for (const c of world) {
    const p = c.p.filter((rings) => rings[0].some(isHere));
    if (p.length || (c.d && isHere(c.d))) land.set(c.n, { ...c, p });
  }
  drawAll(ctx, projection, gold, [...land.values()]);
  const path = d3.geoPath(projection, ctx);
  return {
    canvas,
    /** True when this half shows the country, and so has changed. */
    redraw: ({ n }) => {
      const c = land.get(n);
      if (!c) return false;
      drawCountry(ctx, path, c, gold);
      if (c.d) drawDot(ctx, projection, c, gold);
      return true;
    },
  };
}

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

function makeBall() {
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
  const side = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const halves = [1, -1].map((pole, i) => {
    const half = makeHalf(pole, side);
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
      gl.uniform2f(at, (-turn[0] * Math.PI) / 180, (-turn[1] * Math.PI) / 180);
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

const lean = (deg) => Math.max(-55, Math.min(55, deg));
function frame(now) {
  requestAnimationFrame(frame);
  const step = Math.min(100, now - last);
  last = now;
  if (!seen || !ball || !size) return;
  if (!drag && (speed[0] || speed[1])) {
    turn = [turn[0] + speed[0] * step, lean(turn[1] + speed[1] * step)];
    if (gliding) {
      const slow = Math.exp(-step / 380);
      speed = speed.map((v) => (Math.abs(v * slow) < 0.0012 ? 0 : v * slow));
    }
    dirty = true;
  }
  if (!dirty) return;
  dirty = false;
  globe.rotate(turn);
  ball.draw();
}
const measure = () => {
  drawRays();
  const next = map.clientWidth;
  if (next === size) return;
  size = next;
  map.width = map.height = Math.round(size * Math.min(3, devicePixelRatio || 1));
  globe.translate([size / 2, size / 2]).scale(size / 2);
  dirty = true;
};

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
  const spark = $('globe').querySelector('.spark');
  const box = [map.offsetLeft + x, map.offsetTop + y];
  const fresh = spark.cloneNode(true);
  fresh.style.left = `${box[0]}px`;
  fresh.style.top = `${box[1]}px`;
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
  const word = been.size === 1 ? 'country' : 'countries';
  $('count').hidden = been.size === 0;
  $('count').textContent = been.size;
  $('said').textContent = been.size ? word : 'Tap the countries you’ve been to';
  $('latest').textContent = add ? `Now with ${name}` : been.size ? `Without ${name}` : 'Drag to turn the globe';
};
const at = (event) => {
  const box = map.getBoundingClientRect();
  return [event.clientX - box.left, event.clientY - box.top];
};
const stop = () => {
  speed = [0, 0];
  gliding = true;
};
map.addEventListener('pointerdown', (event) => {
  stop();
  const [x, y] = at(event);
  drag = { x, y, from: [x, y], time: event.timeStamp, moved: false, speed: [0, 0] };
  map.setPointerCapture(event.pointerId);
});
let asked = 0;
map.addEventListener('pointermove', (event) => {
  const [x, y] = at(event);
  if (drag) {
    if (!drag.moved && Math.hypot(x - drag.from[0], y - drag.from[1]) < 6) return;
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
    map.style.cursor = find(x, y, 16) ? 'pointer' : '';
  }
});
const letGo = (event) => {
  if (drag?.moved && !calm.matches && event.timeStamp - drag.time < 80) speed = drag.speed.map((v) => Math.max(-0.5, Math.min(0.5, v)));
  drag = null;
};
map.addEventListener('pointerup', (event) => {
  if (drag && !drag.moved) {
    const [x, y] = at(event);
    const c = find(x, y, event.pointerType === 'mouse' ? 16 : 30);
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
  ball = makeBall();
  dirty = true;
});
const watchGlobe = new IntersectionObserver(([entry]) => (seen = entry.isIntersecting));
watchGlobe.observe(map);
const sizeGlobe = new ResizeObserver(measure);
sizeGlobe.observe(hero);
fetch('world.json').then((r) => r.json()).then((list) => {
  world = list;
  ball = makeBall() ?? makeFlat();
  map.classList.add('ready');
  requestAnimationFrame(frame);
}).catch(() => {
  $('said').textContent = 'The globe didn’t load';
  $('latest').textContent = 'Reload the page to try again';
});

/* ---------- Which did you like more? ---------- */

const photos = {
  Portugal: ['portugal.jpg', 'Diego Delso', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Puente_Don_Luis_I,_Oporto,_Portugal,_2012-05-09,_DD_13.JPG', 'https://creativecommons.org/licenses/by-sa/3.0', 'Dom Luís I Bridge, Porto'],
  Japan: ['japan.jpg', 'Basile Morin', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine,_Kyoto,_Japan.jpg', 'https://creativecommons.org/licenses/by-sa/4.0', 'Fushimi Inari, Kyoto'],
  Mexico: ['mexico.jpg', 'Xavier Quetzalcoatl Contreras Castillo', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Bellas_Artes_01.jpg', 'https://creativecommons.org/licenses/by-sa/3.0', 'Palacio de Bellas Artes, Mexico City'],
  Morocco: ['morocco.jpg', 'Badr Rachadi', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Chefchaouen-the-blue-city-of-morocco-with-palm-trees-and-the-mountain-view-in-the-backrgound.jpg', 'https://creativecommons.org/licenses/by-sa/4.0', 'Chefchaouen'],
};
const scores = [96, 91, 84, 78];
let order = ['Japan', 'Portugal', 'Morocco', 'Mexico'];
const rounds = [[1, 0], [2, 1], [3, 2], [2, 0], [3, 1]];
let round = 0;
let busy = false;
const ringLength = 2 * Math.PI * 29;
$('list').innerHTML = order.map((name) => `<li data-n="${name}"><span></span><span>${name}</span><svg viewBox="0 0 68 68" role="img"><circle class="off" cx="34" cy="34" r="29"/><circle class="on" cx="34" cy="34" r="29" transform="rotate(-90 34 34)" stroke-dasharray="${f1(ringLength)}"/><circle class="gap" cx="34" cy="34" r="29" transform="rotate(-91.5 34 34)" stroke-dasharray="1.6 ${(ringLength / 20 - 1.6).toFixed(3)}"/><text x="34" y="41"></text></svg></li>`).join('');
const rows = Object.fromEntries([...$('list').children].map((li) => [li.dataset.n, li]));
const fillList = () => {
  const before = new Map(order.map((n) => [n, rows[n].getBoundingClientRect().top]));
  order.forEach((name, i) => {
    const li = rows[name];
    $('list').append(li);
    li.firstChild.textContent = i + 1;
    li.querySelector('.on').style.strokeDashoffset = f1(ringLength * (1 - scores[i] / 100));
    li.querySelector('text').textContent = scores[i];
    li.querySelector('svg').setAttribute('aria-label', `Score ${scores[i]} out of 100`);
  });
  if (calm.matches) return;
  for (const name of order) {
    const by = before.get(name) - rows[name].getBoundingClientRect().top;
    if (by) rows[name].animate([{ transform: `translateY(${by}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
};
const showPair = () => {
  const pair = rounds[round % rounds.length].map((i) => order[i]);
  $('pair').innerHTML = pair.map((name) => `<button type="button" data-n="${name}"><img src="img/${photos[name][0]}" alt="${photos[name][5]}" width="840" height="560"><span>${name}</span></button>`).join('');
};
const next = (text) => {
  $('moved').textContent = `${text}.`;
  $('ask').textContent = text;
  busy = true;
  setTimeout(() => {
    round++;
    showPair();
    $('ask').textContent = 'Which did you like more?';
    busy = false;
  }, 1300);
};
$('pair').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || busy) return;
  const won = button.dataset.n;
  const lost = [...$('pair').children].find((b) => b !== button).dataset.n;
  button.classList.add('won');
  const [a, b] = [order.indexOf(won), order.indexOf(lost)];
  if (a > b) {
    order.splice(a, 1);
    order.splice(b, 0, won);
    fillList();
    next(`${won} is now above ${lost}`);
  } else next(`${won} stays above ${lost}`);
});
$('close').addEventListener('click', () => {
  if (!busy) next('Your list stays as it is');
});
fillList();
showPair();

/* ---------- One line ---------- */

const trip = [[-9.39, 38.8], [-9.31, 38.93], [-9.26, 39.09], [-9.17, 39.22], [-9.157, 39.36], [-9.07, 39.46], [-8.98, 39.55], [-8.9, 39.66], [-8.81, 39.74], [-8.74, 39.82], [-8.63, 39.91], [-8.57, 40.05], [-8.43, 40.2], [-8.45, 40.36], [-8.53, 40.52], [-8.62, 40.64], [-8.57, 40.79], [-8.55, 40.94], [-8.59, 41.06], [-8.62, 41.13]];
const stops = [[0, 'Sintra'], [4, 'Óbidos'], [12, 'Coimbra'], [19, 'Porto']];
const harbours = [['Vigo', -8.85, 42.2], ['Viana', -8.85, 41.69], ['Aveiro', -8.75, 40.63], ['Figueira', -8.87, 40.15], ['Nazaré', -9.08, 39.6], ['Peniche', -9.4, 39.36], ['Lisboa', -9.42, 38.7], ['Sines', -8.88, 37.95], ['Lagos', -8.67, 37.09]];
const totalMiles = d3.geoLength({ type: 'LineString', coordinates: trip }) * 3958.8;
const totalMinutes = Math.round((totalMiles / 46) * 60);
const chart = $('chart');
const path = $('path'); // the line has a layer of its own, so the coast isn't drawn again every frame
let coast = null;
let along = 0;
let line = null;

const curve = (p) => {
  let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]];
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return d;
};
const rose = (x, y, r, north) => {
  let light = '';
  let deep = '';
  const p = (a, d) => [x + d * Math.sin((a * Math.PI) / 180), y - d * Math.cos((a * Math.PI) / 180)].map(f1).join(' ');
  for (const [from, long, wide] of [[22.5, 0.5, 11], [45, 0.68, 22], [0, 1, 40]]) for (let a = from; a < 360; a += from === 22.5 ? 45 : 90) {
    light += `M${f1(x)} ${f1(y)}L${p(a - wide, r * 0.2)}L${p(a, r * long)}Z`;
    deep += `M${f1(x)} ${f1(y)}L${p(a + wide, r * 0.2)}L${p(a, r * long)}Z`;
  }
  const [nx, ny] = p(north, r + 20).split(' ');
  return `<circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="#122052" stroke="#D9AE5F" stroke-width="2.5"/><path d="${light}" fill="#EAF2FE" stroke="#D9AE5F" stroke-width="1.4" stroke-linejoin="round"/><path d="${deep}" fill="#2A62DA" stroke="#D9AE5F" stroke-width="1.4" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${r * 0.09}" fill="#D9AE5F"/><text x="${nx}" y="${ny}" dy=".35em" text-anchor="middle" font-size="22">N</text>`;
};
function drawChart() {
  if (!coast) return;
  const W = chart.clientWidth;
  const H = chart.clientHeight;
  const wide = W > 760;
  // On a wide screen north is to the right, so the whole coast fits. Old sea charts were turned like this too.
  const pr = d3.geoMercator().angle(wide ? -90 : 0);
  const line_ = { type: 'LineString', coordinates: trip };
  const edge = Math.max(24, (W - 1288) / 2 + 24);
  if (wide) {
    const x0 = edge + W * 0.05;
    const x1 = W - edge - W * 0.07;
    pr.fitWidth(x1 - x0, line_);
    const b = d3.geoPath(pr).bounds(line_);
    const [tx, ty] = pr.translate();
    pr.translate([tx + x0 - b[0][0], ty + Math.min(H * 0.72, foot.offsetTop - 56) - b[1][1]]);
  } else {
    const from = document.querySelector('.track-top').offsetHeight + 34;
    const to = document.querySelector('.track-foot').offsetTop - 6;
    pr.fitExtent([[W * 0.45, from], [W - 92, to]], line_);
  }
  const land = coast.map((r) => 'M' + r.map((c) => pr(c).map(f1).join(' ')).join('L') + 'Z').join('');
  const p = trip.map((c) => pr(c));
  const node = wide ? [edge + 92, 150] : [74, 470];
  const far = W + H;
  line = curve(p);
  const names = harbours.filter(([, , lat]) => wide || (lat < 41 && lat > 38.5)).map(([name, lon, lat]) => {
    const [x, y] = pr([lon, lat]);
    return `<circle class="harbour-dot" cx="${f1(x)}" cy="${f1(y)}" r="3"/>` + (wide ? `<text class="harbour" transform="translate(${f1(x + 5)} ${f1(y - 14)}) rotate(-90)">${name}</text>` : `<text class="harbour" x="${f1(x - 11)}" y="${f1(y + 5)}" text-anchor="end">${name}</text>`);
  }).join('');
  const marks = stops.map(([i, name]) => {
    const [x, y] = p[i];
    return `<circle class="stop" cx="${f1(x)}" cy="${f1(y)}" r="9"/>` + (wide ? `<text class="name" x="${f1(x - (i === 4 ? 26 : 0))}" y="${f1(y + 40)}" text-anchor="middle" font-size="23">${name}</text>` : `<text class="name" x="${f1(x + 17)}" y="${f1(y + 6)}" font-size="18">${name}</text>`);
  }).join('');
  for (const svg of [chart, path]) svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  chart.innerHTML = `${[34, 21, 10].map((w) => `<path class="shelf" d="${land}" stroke-width="${w}"/>`).join('')}<path class="rhumb" d="${fan(...node, 32, 0, 30, far)}${fan(wide ? W * 1.03 : W * 0.9, wide ? H * 0.3 : H * 0.2, 32, 0, 20, far)}"/><path class="land" d="${land}"/>${names}${rose(...node, wide ? 66 : 44, wide ? 90 : 0)}`;
  path.innerHTML = `<path class="plan" d="${line}"/><path class="case" d="${line}"/><path class="route" d="${line}"/>${marks}<circle class="halo" r="19"/><circle class="here" r="9.5"/>`;
  // How long the drawn line is at each point of the trip, so it reaches a town exactly when the miles do.
  const route = path.querySelector('.route');
  const parts = line.split('C');
  path.lengths = parts.map((_, i) => {
    route.setAttribute('d', parts.slice(0, i + 1).join('C'));
    return i ? route.getTotalLength() : 0;
  });
  path.length = path.lengths.at(-1);
  showTrip();
}
/** Towns along the way, so a trip that ends early still has a name. */
const towns = [['Sintra', -9.39, 38.8], ['Torres Vedras', -9.259, 39.091], ['Óbidos', -9.157, 39.36], ['Caldas da Rainha', -9.138, 39.403], ['Leiria', -8.807, 39.744], ['Pombal', -8.628, 39.916], ['Coimbra', -8.43, 40.2], ['Mealhada', -8.451, 40.378], ['Aveiro', -8.654, 40.641], ['Estarreja', -8.57, 40.752], ['Santa Maria da Feira', -8.543, 40.925], ['Porto', -8.62, 41.13]];
/** How far along the trip each of its points is, from 0 to 1. */
const reached = trip.map((_, i) => (d3.geoLength({ type: 'LineString', coordinates: trip.slice(0, i + 1) }) * 3958.8) / totalMiles);
const wholeTrip = 13000; // milliseconds from Sintra to Porto
const go = $('go');
const finish = $('finish');
const foot = $('foot');
let state = 'ready'; // then moving, paused and done
let pace = 0; // 1 is full speed
let ticking = false;
let inView = false;
let lastTick = 0;
let endedAt = 0;

const nearestTown = () => {
  const i = Math.max(1, reached.findIndex((r) => r >= along));
  const point = d3.geoInterpolate(trip[i - 1], trip[i])((along - reached[i - 1]) / (reached[i] - reached[i - 1]));
  return d3.least(towns, ([, lon, lat]) => d3.geoDistance([lon, lat], point))[0];
};
const nextStop = () => stops.find(([i]) => reached[i] > along + 0.004)?.[1] ?? 'Porto';

function showTrip() {
  // Without motion the line grows from town to town instead of gliding.
  const shown = calm.matches && state !== 'done' ? Math.max(...reached.filter((r) => r <= along + 1e-6)) : along;
  $('miles').textContent = (totalMiles * shown).toFixed(1);
  const minutes = Math.round(totalMinutes * shown);
  $('time').textContent = `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
  if (!path.length) return;
  const i = Math.max(1, reached.findIndex((r) => r >= shown));
  const done = path.lengths[i - 1] + ((path.lengths[i] - path.lengths[i - 1]) * (shown - reached[i - 1])) / (reached[i] - reached[i - 1]);
  for (const c of ['.route', '.case']) {
    path.querySelector(c).style.strokeDasharray = `${done} ${path.length + 20}`;
    path.querySelector(c).style.visibility = shown ? '' : 'hidden';
  }
  const { x, y } = path.querySelector('.route').getPointAtLength(done);
  for (const c of ['.halo', '.here']) path.querySelector(c).setAttribute('transform', `translate(${f1(x)} ${f1(y)})`);
  path.querySelectorAll('.stop').forEach((stop, i) => stop.classList.toggle('ahead', reached[stops[i][0]] > shown + 0.004));
  if (state === 'moving') sayTrip();
}
function sayTrip() {
  const near = nearestTown();
  const passed = stops.slice(1, -1).filter(([i, name]) => reached[i] <= along + 0.004 && name !== near).map(([, name]) => name);
  const says = {
    ready: 'A sample trip, Sintra to Porto',
    moving: `A sample trip, on the way to ${nextStop()}`,
    paused: `Paused near ${near}. Resume when you set off again.`,
    done: `${passed.length ? `By way of ${passed.join(' and ')}. ` : ''}Press GO to start again.`,
  }[state];
  if ($('trip-says').textContent !== says) $('trip-says').textContent = says;
  $('trip-name').hidden = state !== 'done';
  $('trip-name').textContent = state !== 'done' ? '' : near === 'Sintra' ? 'Around Sintra' : `Sintra to ${near}`;
}
function setTrip(next) {
  const numbers = foot.querySelector('dl');
  const before = numbers.offsetLeft;
  state = next;
  foot.dataset.state = path.dataset.state = next;
  go.textContent = { moving: 'Pause', paused: 'Resume' }[next] ?? 'GO';
  if (next === 'paused') finish.hidden = false;
  else {
    if (document.activeElement === finish) go.focus({ preventScroll: true });
    finish.hidden = true;
  }
  // The numbers make room for Finish, and take it back.
  const by = before - numbers.offsetLeft;
  if (by && !calm.matches) numbers.animate([{ transform: `translateX(${by}px)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2, .8, .2, 1)' });
  showTrip();
  sayTrip();
  if (!ticking) {
    ticking = true;
    lastTick = performance.now();
    requestAnimationFrame(tick);
  }
}
function tick(now) {
  const step = Math.min(100, Math.max(0, now - lastTick));
  lastTick = now;
  // Sets off gently, and rolls to a stop when you pause or arrive.
  const wanted = state === 'moving' ? Math.min(1, 0.12 + (1 - along) * 14) : 0;
  pace += (wanted - pace) * (1 - Math.exp(-step / (wanted ? 260 : 90)));
  if (state === 'done' || (!wanted && pace < 0.02)) {
    pace = 0;
    ticking = false;
    if (state === 'paused') sayTrip();
    return;
  }
  // It waits for you when you scroll away.
  if (inView) {
    along = Math.min(1, along + (step / wholeTrip) * pace);
    showTrip();
    if (along === 1) {
      endedAt = now;
      setTrip('done');
    }
  }
  requestAnimationFrame(tick);
}
go.addEventListener('click', () => {
  if (state === 'moving') return setTrip('paused');
  // A tap meant for Pause can land just after the trip has ended.
  if (state === 'done' && performance.now() - endedAt < 600) return;
  if (state !== 'paused') along = pace = 0;
  setTrip('moving');
});
finish.addEventListener('click', () => {
  pace = 0;
  // Right beside a stop, the trip ends at that stop instead of drawing two rings over each other.
  const beside = stops.find(([i]) => Math.abs(reached[i] - along) * path.length < 32);
  if (beside?.[0]) along = reached[beside[0]];
  setTrip('done');
});
// VoiceOver follows the trip once someone takes the wheel, and not while it plays by itself.
for (const key of [go, finish]) key.addEventListener('click', () => $('says').setAttribute('aria-live', 'polite'), { capture: true });
fetch('coast.json').then((r) => r.json()).then((rings) => {
  coast = rings;
  if (calm.matches) {
    along = 1;
    setTrip('done');
  }
  drawChart();
  const sizeChart = new ResizeObserver(drawChart);
  sizeChart.observe(chart);
  const watchTrip = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (state === 'ready' && entry.intersectionRatio >= 0.45) setTrip('moving');
  }, { threshold: [0, 0.45] });
  watchTrip.observe($('track'));
});

/* ---------- Cards and pins ---------- */

const cards = [['wayfarer', '#26251F', -2.6, 4], ['voyager', '#1C1509', 1.4, -8], ['navigator', '#12161C', -1.2, 6], ['cartographer', '#211803', 2.2, -4], ['emissary', '#1B2026', -1.8, 8], ['sovereign', '#EEF1F6', 2.8, -2]];
$('spread').innerHTML = cards.map(([id, ink, r, y]) => `<li style="--r:${r}deg;--y:${y}px"><div class="card" style="background-image:url(img/${id}.webp);color:${ink}"><p><strong>${id[0].toUpperCase() + id.slice(1)}</strong><span>Your name</span><span>User 1 of 1,000</span></p></div></li>`).join('');
if (!calm.matches && matchMedia('(hover: hover)').matches) for (const li of $('spread').children) {
  const card = li.firstChild;
  li.addEventListener('pointermove', (event) => {
    const box = li.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    card.style.cssText += `;--rx:${f1((0.5 - y) * 12)}deg;--ry:${f1((x - 0.5) * 14)}deg;--gx:${f1(x * 100)}%;--gy:${f1(y * 100)}%;--g:1`;
  });
  li.addEventListener('pointerleave', () => (card.style.cssText += ';--rx:0deg;--ry:0deg;--g:0'));
}
const pins = [['nordics', 'Nordics', 'All five Nordic countries'], ['silk-road', 'Silk Road', 'Seven countries, from Turkey to China'], ['low-tide', 'Low Tide', 'Arrive in one of a country’s quietest months'], ['party-of-one', 'Party of One', 'A trip on your own'], ['co-pilot', 'Co-Pilot', 'Five trips with the same friend'], ['second-home', 'Second Home', 'Three trips to the same country'], ['countries-50', '50 countries', 'Fifty countries on your list'], ['pangaea', 'Pangaea', 'Somewhere on six continents']];
$('pins').innerHTML = pins.map(([id, name, how]) => `<li><img src="img/${id}.webp" alt="" width="300" height="300" loading="lazy"><p><b>${name}</b><span>${how}</span></p></li>`).join('');

$('credits').innerHTML = Object.values(photos).map(([, who, license, url, terms, what]) => `<li>${what}: <a href="${url}">photo by ${who}</a>, <a href="${terms}">${license}</a>, cropped</li>`).join('') + '<li>Coastlines and countries: Natural Earth, public domain</li>';
}
