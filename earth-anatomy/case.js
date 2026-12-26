{
const $ = id => document.getElementById(id);

// The 24 trial results published on the app's demo dashboard.
// unsuitable: uses that turn yellow although the plot is more than 100 m from a flood path.
const PLOTS = [
  { id: 'EA-001', en: 'Al Aqoul', ar: 'حي العاقول', metres: 12 },
  { id: 'EA-004', en: 'Quba', ar: 'حي قباء', metres: 45 },
  { id: 'EA-003', en: 'Al Awali', ar: 'حي العوالي', metres: 60 },
  { id: 'EA-005', en: 'Al Aziziyah', ar: 'حي العزيزية', metres: 480, unsuitable: ['invest', 'farm'] },
  { id: 'EA-006', en: 'East of Haramain station', ar: 'شرق محطة قطار الحرمين', metres: 520, unsuitable: ['home', 'farm'] },
  { id: 'EA-002', en: 'Sultanah Road', ar: 'طريق سلطانة', metres: 640, unsuitable: ['home', 'farm'] },
];
const USES = [
  { id: 'home', en: 'Homes', ar: 'سكني' }, { id: 'shop', en: 'Shops', ar: 'تجاري' },
  { id: 'invest', en: 'Investment', ar: 'استثماري' }, { id: 'farm', en: 'Farming', ar: 'زراعي' },
];

// The app's rule: under 30 m is red and comes first; under 100 m, or an unsuitable use, is yellow; anything else is green.
function check(plot, use) {
  const reasons = [], unsuitable = (plot.unsuitable || []).includes(use);
  if (plot.metres < 30) reasons.push('near30');
  else if (plot.metres < 100) reasons.push('near100');
  if (unsuitable) reasons.push('unsuitable');
  const colour = plot.metres < 30 ? 'red' : reasons.length ? 'yellow' : 'green';
  if (!reasons.length) reasons.push('far');
  return { colour, reasons };
}

const SAY = {
  en: { red: 'Red: high risk', yellow: 'Yellow: needs attention', green: 'Green: low risk',
    near30: m => `${m} m from the nearest flood path. Under 30 m is always red.`,
    near100: m => `${m} m from the nearest flood path, inside the 100 m limit.`,
    unsuitable: () => 'This use does not suit the plot.',
    far: m => `${m} m from the nearest flood path, and the use suits the plot.`,
    farOwn: m => `${m} m from the nearest flood path. We assume the use suits the plot.`,
    m: v => `${v} m`, wadi: 'Wadi', floods: 'Flood path' },
  ar: { red: 'أحمر: خطر مرتفع', yellow: 'أصفر: يحتاج انتباهًا', green: 'أخضر: خطر منخفض',
    near30: m => `تبعد ${m} م عن أقرب مجرى سيل، وأقل من 30 م أحمر دائمًا.`,
    near100: m => `تبعد ${m} م عن أقرب مجرى سيل، أي داخل حد 100 م.`,
    unsuitable: () => 'هذا الاستخدام لا يناسب الأرض.',
    far: m => `تبعد ${m} م عن أقرب مجرى سيل، والاستخدام يناسب الأرض.`,
    farOwn: m => `تبعد ${m} م عن أقرب مجرى سيل، ونفترض أن الاستخدام يناسب الأرض.`,
    m: v => `${v} م`, wadi: 'الوادي', floods: 'مجرى السيل' },
};

const ARABIC = {
  back: 'لمى الجهني، معرض الأعمال', title: 'تشريح الأرض',
  lead: 'تطبيق ويب يفحص قطعة أرض في المدينة المنورة قبل شرائها أو البناء عليها، ويوضح قربها من مجرى السيل ومدى مناسبة مشروعك لها.',
  open: 'افتح التطبيق', dash: 'شاهد اللوحة التجريبية',
  k1: 'الدور', v1: 'مشروع فردي: الفكرة والوثائق والتصميم والتنفيذ', k2: 'ضمن', v2: 'مبادرة ومضة تك (الشريك: مسك)، ديسمبر 2026',
  k3: 'الحالة', v3: 'نموذج تعليمي ببيانات تجريبية', k4: 'الأدوات', v4: 'Lovable (منصة بناء بالذكاء الاصطناعي)، ودخول Google، وخرائط Google',
  pick: 'اختر أرضًا تجريبية', use: 'ماذا ستبني عليها؟', move: 'أو حرّك الأرض بنفسك',
  warn: 'فحص أولي توضيحي، وليس رأيًا هندسيًا ولا قرارًا رسميًا.',
  fine: 'يعيد هذا الرسم قاعدة التطبيق ونتائجه التجريبية الأربع والعشرين، لتجربها دون تسجيل دخول. المسافات تجريبية، والرسم ليس بمقياس حقيقي، ولا يصف أي شيء هنا الأرض الحقيقية.',
  h1: 'الإجابة تصل عادةً بعد دفع المال',
  p1: 'من يشتري أرضًا يسأل عن السعر والمساحة والموقع، وقليل من يسأل أين يمر مجرى السيل. وعندما تصل الإجابة بعد بدء التصميم أو البناء، يصبح التصحيح أغلى بكثير.',
  p2: 'بدأت الفكرة من مشروع إسكان بدأ على أرض في مسار سيل. ينقل «تشريح الأرض» السؤال إلى البداية: اختر الأرض، ثم الاستخدام، واقرأ نتيجة واحدة بأسبابها.',
  h2: 'ماذا يقدم التطبيق',
  c1: 'الصفحة الرئيسية: العربية أولًا، والإنجليزية بضغطة، وشريط في كل صفحة يوضح أنه نموذج تعليمي.',
  c2: 'يُثبَّت على الجوال مثل أي تطبيق.', c3: 'ست أراضٍ تجريبية على مواقع حقيقية في المدينة.', c4: 'عشرة أودية في المدينة مذكورة في التطبيق.', c5: 'تصفية حسب الموقع والاستخدام والنتيجة.',
  c6: 'لوحة الموظفين التجريبية: 18 من 24 فحصًا تجريبيًا تحتاج دراسة قبل الترخيص. ترتب المواقع الأكثر خطورة، وتصدّر ملف CSV دون أي أسماء.',
  h3: 'كيف اشتغلت عليه',
  w1: 'كتبت الوثائق أولًا', x1: 'وثيقة متطلبات المنتج، والمواصفات التقنية، ودليل المستخدم، حتى يثبت النطاق قبل التنفيذ.',
  w2: 'خططته على سبع مراحل قصيرة', x2: 'لكل مرحلة أمر واحد في Lovable وفحص واحد، وحددت ثماني حالات اختبار للقبول.',
  w3: 'قاعدة بسيطة ومعلنة', x3: 'الأرض نفسها والاستخدام نفسه يعطيان اللون نفسه دائمًا. المسافة الحمراء لها الأولوية، والأسباب مكتوبة بجانب اللون.',
  w4: 'صممته لمن لا يعتمد على اللون', x4: 'كل لون معه كلمة، بالعربية وبالإنجليزية.',
  w5: 'حماية بيانات المستخدم', x5: 'صفحة الدخول تنبه إلى عدم كتابة رقم الهوية، وزر نفاذ موسوم بأنه تجريبي وليس ربطًا حقيقيًا.',
  h4: 'ما ليس عليه حتى الآن', l1: 'المسافات والنتائج تجريبية، ولا يوجد تحليل هندسي أو هيدرولوجي.', l2: 'لا يصدر عن أمانة منطقة المدينة المنورة، ولا يرتبط بأنظمتها.', l3: 'الفوائد المتوقعة لم تُقس بعد.',
  h5: 'خطوتي التالية', n1: 'اختباره مع ملاك أراضٍ ومشترين.', n2: 'استبدال المسافات التجريبية ببيانات أودية من مصدر معتمد.', n3: 'مراجعة حدّي 30 و100 متر مع مختص.',
  foot: '© 2026 لمى الجهني. صور الأقمار الصناعية في اللقطات: Google ومزودو بياناتها.',
};
const ENGLISH = {};
document.querySelectorAll('[data-t]').forEach(e => { ENGLISH[e.dataset.t] = e.textContent; });

let lang = 'en', use = 'shop', plot = PLOTS[0];

// Slider position (0 to 100) and metres. The square root gives the short, risky distances more room.
const toMetres = v => Math.round(700 * (v / 100) ** 2), toSlider = m => 100 * Math.sqrt(m / 700);

function options() {
  const chip = (name, o, on, colour, label) => `<label><input type="radio" name="${name}" id="${name}-${o.id}" value="${o.id}"${on ? ' checked' : ''}><span>${colour ? `<i class="${colour}"></i>` : ''}${label}</span></label>`;
  $('plots').innerHTML = PLOTS.map(p => chip('plot', p, p === plot, '', p[lang])).join('');
  $('uses').innerHTML = USES.map(u => chip('use', u, u.id === use, check(plot, u.id).colour, u[lang])).join('');
}

// ---- the drawing ----
const BUILDINGS = { // each stands on y = 0, centred on x = 0
  home: '<path d="M-24 0V-28H24V0Z" fill="#fff"/><path d="M-30-28 0-52 30-28Z" fill="#7c4a2d"/><path d="M-6 0V-17H6V0Z" fill="#7c4a2d"/><path d="M-18-22h8v8h-8zM10-22h8v8h-8z" fill="#9cc9de"/>',
  shop: '<path d="M-30 0V-36H30V0Z" fill="#fff"/><path d="M-34-38H34L30-24H-30Z" fill="#1c7f50"/><path d="M-17-38h11l-2 14h-10zM6-38h11l1 14H8z" fill="#fff"/><path d="M-24-18H4V0H-24Z" fill="#9cc9de"/><path d="M11-18H23V0H11Z" fill="#7c4a2d"/>',
  invest: '<path d="M-26 0V-46H-2V0Z" fill="#e8f0ec"/><path d="M-4 0V-74H24V0Z" fill="#fff"/><path d="M1-68h6v7H1zM12-68h6v7h-6zM1-54h6v7H1zM12-54h6v7h-6zM1-40h6v7H1zM12-40h6v7h-6zM1-26h6v7H1zM12-26h6v7h-6zM-21-39h5v6h-5zM-12-39h5v6h-5zM-21-26h5v6h-5zM-12-26h5v6h-5z" fill="#9cc9de"/><path d="M5 0V-13H15V0Z" fill="#7c4a2d"/>',
  farm: '<g fill="none" stroke-linecap="round"><path d="M-20 0Q-17-22-20-42M16 0Q13-16 16-32" stroke="#7c4a2d" stroke-width="5"/><path d="M-20-42q-14-10-22 4M-20-42q-8-16-18-10M-20-42q14-10 22 4M-20-42q8-16 18-10M-20-42v-14M16-32q-11-8-18 3M16-32q11-8 18 3M16-32q6-13 14-8M16-32q-6-13-14-8" stroke="#1c7f50" stroke-width="5"/></g>',
};
const wave = (x, W, y, a, k) => y + a * Math.sin(x / W * k) + a * .5 * Math.sin(x / W * k * 2.3 + 1);

function draw() {
  const svg = $('ground'), W = svg.clientWidth, H = svg.clientHeight;
  if (!W) return;
  const say = SAY[lang], bank = Math.max(92, W * .2), top = H * .47, bed = top + 46;
  const right = W - Math.max(52, W * .06), at = m => bank + 34 + (right - bank - 34) * Math.sqrt(m / 700);
  // Surface: a wadi channel on the left, then ground that climbs gently away from it.
  const surface = x => x < bank ? top + 46 * Math.cos((x / bank - .42) * Math.PI * .86) ** 2 * (x < bank * .42 ? .82 : 1) + (x < bank * .42 ? 8 : 0)
    : top - (x - bank) / (W - bank) * H * .1 + 3 * Math.sin(x / 60);
  const line = f => { let d = ''; for (let x = 0; x <= W; x += 6) d += `${x ? 'L' : 'M'}${x} ${f(x).toFixed(1)}`; return d + `L${W} ${f(W).toFixed(1)}`; };
  const fill = (f, colour) => `<path d="${line(f)}V${H}H0Z" fill="${colour}"/>`;
  const layers = [[.17, '#b9793f'], [.29, '#9a5a30'], [.41, '#6f4128']];
  let pebbles = '';
  for (let i = 0; i < W / 16; i++) { // fixed pattern, so the ground does not change between redraws
    const x = (i * 97.3) % W, b = i % 3, y = H * ([.7, .82, .94][b]) + ((i * 37) % 22) - 8;
    pebbles += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${4 + i % 5}" ry="${2.5 + i % 3}" fill="${['#d79a5c', '#b97544', '#8d5636'][b]}"/>`;
  }
  const palm = (x, s) => `<g transform="translate(${x} ${surface(x)}) scale(${s})">${BUILDINGS.farm}</g>`;
  const { colour } = check(plot, use), px = at(plot.metres), py = surface(px), paint = { red: '#c23b2b', yellow: '#e3a72c', green: '#1c7f50' }[colour];
  const mark = (m, y0) => { const x = at(m), y = surface(x); return `<path d="M${x} ${y}V${y0 - 22}" stroke="#fff" stroke-width="2" stroke-dasharray="5 6"/><text x="${x}" y="${y0}" text-anchor="middle" style="fill:#fff">${say.m(m)}</text>`; };
  const dimY = Math.max(36, Math.min(py, top) - 104);
  const old = $('plot')?.getAttribute('transform');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `
    <circle cx="${W * .8}" cy="${H * .16}" r="${H * .075}" fill="#f3c777"/>
    <path d="${line(x => wave(x, W, H * .36, 20, 7))}V${H}H0Z" fill="#ecd3a8"/>
    <path d="${line(x => wave(x + 200, W, H * .42, 12, 11))}V${H}H0Z" fill="#dfbd88"/>
    <path d="M0 ${top + 18}H${bank}V${H}H0Z" fill="#2f93c4"/>
    <path d="M${bank * .16} ${top + 27}h26m18 8h30" stroke="#bfe3f3" stroke-width="3" stroke-linecap="round"/>
    ${fill(surface, '#d9a25f')}
    ${layers.map(([k, c], i) => fill(x => wave(x + i * 300, W, top + H * k, 6, 9), c)).join('')}
    ${pebbles}
    <path d="${line(surface)}" fill="none" stroke="#1c7f50" stroke-width="7"/>
    <path d="M${bank * .12} ${top + 19}H${bank * .84}L${bank * .7} ${bed - 5}Q${bank * .45} ${bed + 4} ${bank * .26} ${bed - 8}Z" fill="#2f93c4"/>
    ${palm(bank * .96, .72)}
    ${mark(30, W < 600 ? H - 46 : H - 18)}${mark(100, H - 18)}
    <text x="${bank * .47}" y="${top + 2}" text-anchor="middle">${W < 600 ? say.wadi : say.floods}</text>
    <path class="dim" d="M${bank * .84} ${dimY}H${px}M${bank * .84} ${dimY - 7}V${top + 14}M${px} ${dimY - 7}V${dimY + 12}" fill="none" stroke="#16261f" stroke-width="2"/>
    <text x="${Math.max((bank * .84 + px) / 2, 40)}" y="${dimY - 12}" text-anchor="middle" style="font-size:20px">${say.m(plot.metres)}</text>
    <g id="plot" transform="translate(${px} ${py})"><path d="M-42-3H42V9H-42Z" fill="${paint}" stroke="#fff" stroke-width="2"/><g transform="translate(0 -3)">${BUILDINGS[use]}</g></g>`;
  if (old) { // slide from the old place to the new one
    const g = $('plot'), now = g.getAttribute('transform'), css = t => t.replace(/([\d.-]+) ([\d.-]+)/, '$1px,$2px');
    g.style.transition = 'none'; g.style.transform = css(old); g.getBoundingClientRect(); g.style.transition = ''; g.style.transform = css(now);
  }
}

function show() {
  const say = SAY[lang], { colour, reasons } = check(plot, use);
  $('result').className = 'result ' + colour;
  $('verdict').textContent = say[colour];
  $('why').replaceChildren(...reasons.map(r => { const li = document.createElement('li'); li.textContent = say[r === 'far' && !plot.id ? 'farOwn' : r](plot.metres); return li; }));
  $('far').value = toSlider(plot.metres);
  $('far').setAttribute('aria-valuetext', say.m(plot.metres));
  draw();
}

$('form').addEventListener('change', e => {
  if (e.target.name === 'plot') plot = PLOTS.find(p => p.id === e.target.value);
  else if (e.target.name === 'use') use = e.target.value;
  else return;
  const id = e.target.id;
  options(); show(); $(id).focus({ preventScroll: true });
});
$('far').addEventListener('input', e => { plot = { metres: toMetres(e.target.value) }; options(); show(); });
$('form').addEventListener('submit', e => e.preventDefault());

$('lang').addEventListener('click', () => setLang(lang === 'en' ? 'ar' : 'en'));
function setLang(next) {
  lang = next;
  const words = lang === 'ar' ? ARABIC : ENGLISH, other = $('lang');
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = words[e.dataset.t]; });
  other.textContent = lang === 'ar' ? 'English' : 'العربية'; other.lang = lang === 'ar' ? 'en' : 'ar';
  options(); show();
}
options(); show();
new ResizeObserver(draw).observe($('ground'));
}
