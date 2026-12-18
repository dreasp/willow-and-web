// Linden House: shared script for every page

// Larger text option, remembered for the next visit when the browser allows it
const sizeBtns = document.querySelectorAll('.text-size button');
function setSize(big) {
    document.documentElement.classList.toggle('big-text', big);
    sizeBtns.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.size === 'big') === big)));
    try { localStorage.setItem('lh-big-text', big ? '1' : '0'); } catch (e) { /* storage not available */ }
}
try { if (localStorage.getItem('lh-big-text') === '1') setSize(true); } catch (e) { /* ignore */ }
sizeBtns.forEach((b) => b.addEventListener('click', () => setSize(b.dataset.size === 'big')));

// Mobile menu
const header = document.querySelector('header.site');
const toggle = document.querySelector('.nav-toggle');
if (toggle) {
    toggle.addEventListener('click', () => {
        const open = header.classList.toggle('menu-open');
        toggle.setAttribute('aria-expanded', String(open));
        toggle.querySelector('.lbl').textContent = open ? 'Close' : 'Menu';
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') header.classList.remove('menu-open'); });
}

// Visiting hours status (visitors welcome 9 am to 8 pm every day)
const vs = document.getElementById('visit-status');
if (vs) {
    const h = new Date().getHours();
    vs.textContent = h >= 9 && h < 20 ? 'Visiting hours: open now until 8 pm' : 'Visiting hours: 9 am to 8 pm daily';
}

// Toast
const toastEl = document.createElement('div');
toastEl.className = 'toast';
toastEl.setAttribute('role', 'status');
document.body.appendChild(toastEl);
let toastTimer;
function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3600);
}
document.querySelectorAll('[data-toast]').forEach((el) => el.addEventListener('click', (e) => {
    e.preventDefault();
    toast(el.dataset.toast);
}));

// Monthly cost estimator (Care and Services page)
const est = document.getElementById('estimator');
if (est) {
    const out = document.getElementById('est-total');
    const list = document.getElementById('est-list');
    const money = (n) => '$' + n.toLocaleString('en-US');
    const calc = () => {
        const rows = [];
        let total = 0;
        est.querySelectorAll('input:checked').forEach((i) => {
            const v = Number(i.value);
            total += v;
            if (v) rows.push('<li><span>' + i.dataset.label + '</span><span>' + money(v) + '</span></li>');
        });
        out.textContent = money(total);
        list.innerHTML = rows.join('');
    };
    est.addEventListener('change', calc);
    calc();
}

// Weekly activities tabs (Daily Life page)
const dayTabs = document.querySelectorAll('.week-tabs button');
dayTabs.forEach((t) => t.addEventListener('click', () => {
    dayTabs.forEach((x) => x.setAttribute('aria-selected', 'false'));
    t.setAttribute('aria-selected', 'true');
    document.querySelectorAll('.week-panel').forEach((p) => { p.hidden = p.id !== t.dataset.panel; });
}));
if (dayTabs.length) {
    const names = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const todayTab = document.querySelector('.week-tabs button[data-panel="d-' + names[new Date().getDay()] + '"]');
    if (todayTab) todayTab.click();
}

// Gallery filters and lightbox (Daily Life page)
const gal = document.querySelector('.gallery');
if (gal) {
    const items = [...gal.querySelectorAll('button')];
    const fBtns = document.querySelectorAll('.filters button');
    fBtns.forEach((b) => b.addEventListener('click', () => {
        fBtns.forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
        items.forEach((i) => { i.hidden = b.dataset.f !== 'all' && i.dataset.cat !== b.dataset.f; });
    }));
    const lb = document.querySelector('.lightbox');
    const img = lb.querySelector('img');
    const cap = lb.querySelector('figcaption');
    let idx = 0;
    const visible = () => items.filter((i) => !i.hidden);
    const open = (i) => {
        const v = visible();
        idx = (i + v.length) % v.length;
        img.src = v[idx].dataset.full;
        img.alt = v[idx].dataset.caption;
        cap.textContent = v[idx].dataset.caption;
        lb.classList.add('open');
        lb.querySelector('.close').focus();
    };
    items.forEach((b) => b.addEventListener('click', () => open(visible().indexOf(b))));
    lb.querySelector('.close').addEventListener('click', () => lb.classList.remove('open'));
    lb.querySelector('.prev').addEventListener('click', () => open(idx - 1));
    lb.querySelector('.next').addEventListener('click', () => open(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.classList.remove('open'); });
    document.addEventListener('keydown', (e) => {
        if (!lb.classList.contains('open')) return;
        if (e.key === 'Escape') lb.classList.remove('open');
        if (e.key === 'ArrowRight') open(idx + 1);
        if (e.key === 'ArrowLeft') open(idx - 1);
    });
}

// "Is it time?" checklist (Families page)
const quiz = document.getElementById('quiz');
if (quiz) {
    const res = document.getElementById('quiz-result');
    const update = () => {
        const n = quiz.querySelectorAll('input:checked').length;
        let cls = '', title, text;
        if (n === 0) {
            title = 'Tick anything that sounds familiar';
            text = 'There are no wrong answers. This simply helps you see the whole picture.';
        } else if (n <= 2) {
            title = n + ' sign' + (n > 1 ? 's' : '') + ' to keep an eye on';
            text = 'Extra help at home or a short respite stay may be enough for now. We are happy to talk it through, with no pressure at all.';
        } else if (n <= 4) {
            cls = 'mid';
            title = n + ' signs: it may be time to explore options';
            text = 'Many families start with a visit and a cup of tea. Seeing a home in person makes the decision much clearer.';
        } else {
            cls = 'high';
            title = n + ' signs: your loved one may need daily support';
            text = 'You do not have to carry this alone. Call us any day on (828) 555-0172 and we will help you plan the next step.';
        }
        res.className = 'result ' + cls;
        res.innerHTML = '<h3>' + title + '</h3><p>' + text + '</p>';
    };
    quiz.addEventListener('change', update);
    update();
}

// Tour booking (Visit page)
const tDate = document.getElementById('t-date');
if (tDate) {
    const slotsEl = document.getElementById('t-slots');
    const pad = (n) => String(n).padStart(2, '0');
    const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const first = new Date(); first.setDate(first.getDate() + 1);
    tDate.min = iso(first);
    tDate.value = iso(first);
    let chosen = null;
    const times = ['10:00 am', '11:00 am', '1:00 pm', '2:00 pm', '3:00 pm', '4:00 pm'];
    const render = () => {
        chosen = null;
        const d = new Date(tDate.value + 'T12:00');
        slotsEl.innerHTML = '';
        times.forEach((t, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = t;
            b.disabled = (d.getDate() + i) % 4 === 0;
            b.addEventListener('click', () => {
                slotsEl.querySelectorAll('button').forEach((x) => x.classList.remove('on'));
                b.classList.add('on');
                chosen = t;
            });
            slotsEl.appendChild(b);
        });
    };
    tDate.addEventListener('change', render);
    render();
    document.getElementById('tour-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!chosen) { toast('Please choose a time for your visit.'); return; }
        const d = new Date(tDate.value + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
        const how = document.querySelector('input[name="t-type"]:checked').value;
        const name = document.getElementById('t-name').value.split(' ')[0];
        const box = document.getElementById('tour-box');
        box.innerHTML = '<div class="confirm"><div class="ic">&#10003;</div><h3>Thank you, ' + name + '!</h3>' +
            '<p>Your ' + how + ' is booked for <strong>' + d + ' at ' + chosen + '</strong>.</p>' +
            '<p style="color:var(--muted);margin-top:10px">Rosa will call you the day before to say hello and answer any questions. This is a concept site, so no real booking was made.</p></div>';
        box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
}

// Simple forms (respite enquiry, newsletter)
document.querySelectorAll('form[data-thanks]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    toast(f.dataset.thanks);
    f.reset();
}));

// Fade in on scroll
const rev = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
    }, { threshold: 0.1 });
    rev.forEach((el) => io.observe(el));
} else {
    rev.forEach((el) => el.classList.add('visible'));
}
