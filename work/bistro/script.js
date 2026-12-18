// Maison Garance: shared script for every page

// Opening hours (0 = Sunday). Closed Monday.
const HOURS = {
    0: [11, 15],   // Sunday brunch
    1: null,       // Monday closed
    2: [17, 22],
    3: [17, 22],
    4: [17, 22],
    5: [17, 23],
    6: [17, 23]
};

// Mobile menu
const header = document.querySelector('header.site');
const toggle = document.querySelector('.nav-toggle');
if (toggle) {
    toggle.addEventListener('click', () => {
        const open = header.classList.toggle('menu-open');
        toggle.setAttribute('aria-expanded', open);
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') header.classList.remove('menu-open');
    });
}

// Open now / closed badge in the top bar
const status = document.getElementById('open-status');
if (status) {
    const now = new Date();
    const h = HOURS[now.getDay()];
    const hr = now.getHours() + now.getMinutes() / 60;
    const fmt = (x) => (x > 12 ? x - 12 : x) + (x >= 12 ? ' pm' : ' am');
    const dot = status.querySelector('.open-dot');
    const text = status.querySelector('span:last-child');
    if (h && hr >= h[0] && hr < h[1]) {
        text.textContent = 'Open now until ' + fmt(h[1]);
    } else {
        dot.classList.add('closed');
        let d = now.getDay(), add = 0;
        if (h && hr < h[0]) {
            text.textContent = 'Closed now, opens today at ' + fmt(h[0]);
        } else {
            do { d = (d + 1) % 7; add++; } while (!HOURS[d]);
            const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            text.textContent = 'Closed now, opens ' + (add === 1 ? 'tomorrow' : names[d]) + ' at ' + fmt(HOURS[d][0]);
        }
    }
}

// Highlight today in the hours card
document.querySelectorAll('[data-day="' + new Date().getDay() + '"]').forEach((el) => el.classList.add('today'));

// Toast message
const toastEl = document.createElement('div');
toastEl.className = 'toast';
toastEl.setAttribute('role', 'status');
document.body.appendChild(toastEl);
let toastTimer;
function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

// Newsletter
document.querySelectorAll('.news').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    f.reset();
    toast('Merci! You are on the list for menus and events.');
}));

// Gift cards
const amtBtns = document.querySelectorAll('.amounts button');
const giftAmt = document.getElementById('gift-amt');
amtBtns.forEach((b) => b.addEventListener('click', () => {
    amtBtns.forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
    if (giftAmt) giftAmt.textContent = '$' + b.dataset.amt;
}));
const buyGift = document.getElementById('buy-gift');
if (buyGift) buyGift.addEventListener('click', () => {
    toast('This is a concept site, so the ' + giftAmt.textContent + ' gift card checkout is only a demo.');
});

// Menus: tabs and dietary filters
const tabs = document.querySelectorAll('.menu-tabs button');
tabs.forEach((t) => t.addEventListener('click', () => {
    tabs.forEach((x) => x.setAttribute('aria-selected', 'false'));
    t.setAttribute('aria-selected', 'true');
    document.querySelectorAll('.menu-panel').forEach((p) => { p.hidden = p.id !== t.dataset.panel; });
}));
const chips = document.querySelectorAll('.chips button');
chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => x.classList.remove('on'));
    c.classList.add('on');
    const f = c.dataset.filter;
    document.querySelectorAll('.item').forEach((i) => {
        i.hidden = f !== 'all' && !(i.dataset.tags || '').split(' ').includes(f);
    });
    document.querySelectorAll('.menu-group').forEach((g) => {
        g.hidden = !g.querySelector('.item:not([hidden])');
    });
}));
// Open a menu tab from the address bar, for example menus.html#wine
if (location.hash && tabs.length) {
    const t = document.querySelector('.menu-tabs button[data-panel="' + location.hash.slice(1) + '"]');
    if (t) t.click();
}

// Reservations
const dateIn = document.getElementById('r-date');
if (dateIn) {
    const slotsEl = document.getElementById('slots');
    const partyIn = document.getElementById('r-party');
    const summary = document.getElementById('r-summary');
    const form = document.getElementById('book-form');
    let chosen = null;
    const pad = (n) => String(n).padStart(2, '0');
    const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const today = new Date();
    dateIn.min = iso(today);
    const max = new Date(); max.setDate(max.getDate() + 60);
    dateIn.max = iso(max);
    // Start on the next open day
    const start = new Date();
    while (!HOURS[start.getDay()]) start.setDate(start.getDate() + 1);
    dateIn.value = iso(start);

    const label = (h) => { const hh = Math.floor(h); const m = h % 1 ? '30' : '00'; return (hh > 12 ? hh - 12 : hh) + ':' + m + (hh >= 12 ? ' pm' : ' am'); };

    function renderSlots() {
        chosen = null;
        updateSummary();
        const d = new Date(dateIn.value + 'T12:00');
        const h = HOURS[d.getDay()];
        slotsEl.innerHTML = '';
        if (Number(partyIn.value) > 8) {
            slotsEl.innerHTML = '<p class="slot-msg">For 9 or more guests, please use our <a href="private-dining.html">private dining enquiry</a> so we can plan your table properly.</p>';
            return;
        }
        if (!h) {
            slotsEl.innerHTML = '<p class="slot-msg">We are closed on Mondays. Please choose another day.</p>';
            return;
        }
        const seed = d.getDate() * 7 + d.getMonth() * 3;
        const isToday = dateIn.value === iso(today);
        const nowH = today.getHours() + today.getMinutes() / 60;
        const grid = document.createElement('div');
        grid.className = 'slots';
        for (let t = h[0]; t <= h[1] - 1.5; t += 0.5) {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = label(t);
            const full = ((seed + t * 4) % 5) === 0 || (isToday && t <= nowH + 1);
            b.disabled = full;
            if (full) b.setAttribute('aria-label', label(t) + ', fully booked');
            b.addEventListener('click', () => {
                grid.querySelectorAll('button').forEach((x) => x.classList.remove('on'));
                b.classList.add('on');
                chosen = label(t);
                updateSummary();
            });
            grid.appendChild(b);
        }
        slotsEl.appendChild(grid);
    }

    function updateSummary() {
        if (!chosen) { summary.hidden = true; return; }
        const d = new Date(dateIn.value + 'T12:00');
        const day = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
        const n = partyIn.value;
        summary.hidden = false;
        summary.innerHTML = '<strong>' + day + ' at ' + chosen + '</strong>, table for ' + n + (n === '1' ? ' guest' : ' guests');
    }

    dateIn.addEventListener('change', renderSlots);
    partyIn.addEventListener('change', renderSlots);
    renderSlots();

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!chosen) { toast('Please choose a time first.'); return; }
        const code = 'MG-' + Math.random().toString(36).slice(2, 7).toUpperCase();
        const name = form.querySelector('#r-name').value.split(' ')[0];
        document.getElementById('book-box').innerHTML =
            '<div class="confirm"><span class="eyebrow">Reservation confirmed</span><h3>Merci, ' + name + '!</h3>' +
            '<p>' + summary.textContent + '</p><div class="code">' + code + '</div>' +
            '<p style="color:var(--muted)">A confirmation is on its way to your email. This is a concept site, so no real booking was made.</p>' +
            '<p style="margin-top:22px"><a class="btn ghost" href="menus.html">See the menus</a></p></div>';
        window.scrollTo({ top: document.getElementById('book-box').offsetTop - 120, behavior: 'smooth' });
    });
}

// Private dining estimate
const guests = document.getElementById('p-guests');
if (guests) {
    const out = document.getElementById('p-guests-out');
    const pairing = document.getElementById('p-pairing');
    const total = document.getElementById('p-total');
    const room = document.getElementById('p-room');
    const pkgs = document.querySelectorAll('.pkg');
    const calc = () => {
        const n = Number(guests.value);
        out.textContent = n;
        const per = Number(document.querySelector('.pkg input:checked').value) + (pairing.checked ? 45 : 0);
        const sub = n * per;
        const sum = Math.round(sub * 1.2);
        total.textContent = '$' + sum.toLocaleString('en-US');
        room.textContent = n <= 14 ? 'The Salon' : n <= 28 ? 'The Cellar' : 'Full buyout';
        pkgs.forEach((p) => p.classList.toggle('on', p.querySelector('input').checked));
    };
    guests.addEventListener('input', calc);
    pairing.addEventListener('change', calc);
    pkgs.forEach((p) => p.querySelector('input').addEventListener('change', calc));
    calc();
    document.getElementById('event-form').addEventListener('submit', (e) => {
        e.preventDefault();
        e.target.reset();
        toast('Thank you! Our events team replies within one business day. (Concept site: nothing was sent.)');
    });
}

// Home hero slideshow
const slides = document.querySelectorAll('.hero-img');
if (slides.length > 1) {
    const dots = document.querySelectorAll('.hero-dots button');
    let cur = 0, timer;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = (n) => {
        slides[cur].classList.remove('on'); dots[cur].classList.remove('on');
        cur = (n + slides.length) % slides.length;
        slides[cur].classList.add('on'); dots[cur].classList.add('on');
    };
    const start = () => { if (!calm) { clearInterval(timer); timer = setInterval(() => show(cur + 1), 5500); } };
    dots.forEach((d, i) => d.addEventListener('click', () => { show(i); start(); }));
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearInterval(timer); else start(); });
    start();
}

// Fade in on scroll
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
    }, { threshold: 0.1 });
    items.forEach((el) => io.observe(el));
} else {
    items.forEach((el) => el.classList.add('visible'));
}
