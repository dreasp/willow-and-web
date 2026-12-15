// Shared mobile menu for the Willow & Web Studio concept sites.
// It finds each site's header links, and when the screen is too narrow to show them,
// adds a menu button that opens a panel with those links, styled in the site's own colors.
(function () {
    const header = document.querySelector('header');
    const nav = header && header.querySelector('nav');
    if (!nav) return;

    // The section links in the header (not the logo)
    const links = Array.from(nav.querySelectorAll('a[href^="#"]')).filter(
        (a) => !a.classList.contains('logo') && a.getAttribute('href') !== '#top'
    );
    if (!links.length) return;

    // Pick up the site's own colors and fonts
    const linkStyle = getComputedStyle(links[0]);
    const font = linkStyle.fontFamily;
    const logo = nav.querySelector('.logo') || nav;
    function solidBackground(el) {
        while (el) {
            const bg = getComputedStyle(el).backgroundColor;
            const m = bg.match(/rgba?\(([^)]+)\)/);
            if (m) {
                const parts = m[1].split(',').map((x) => parseFloat(x));
                if (parts.length < 4 || parts[3] > 0.6) return 'rgb(' + parts.slice(0, 3).join(',') + ')';
            }
            el = el.parentElement;
        }
        return '#fff';
    }
    const panelBg = solidBackground(header);

    // Text color: the site's own logo or link color, whichever reads best on the panel
    function rgb(c) { const m = c.match(/[\d.]+/g) || [0, 0, 0]; return m.slice(0, 3).map(Number); }
    function lum(c) {
        return rgb(c).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
            .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
    }
    function contrast(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
    const options = [getComputedStyle(logo).color, linkStyle.color, 'rgb(20,20,20)', 'rgb(255,255,255)'];
    const ink = options.find((c) => contrast(c, panelBg) >= 7) || options.sort((a, b) => contrast(b, panelBg) - contrast(a, panelBg))[0];

    const css = document.createElement('style');
    css.textContent = `
    .mm-btn { display: none; width: 44px; height: 44px; border-radius: 50%; border: 1.5px solid currentColor;
      background: transparent; color: ${getComputedStyle(logo).color}; cursor: pointer; flex-direction: column; justify-content: center;
      align-items: center; gap: 5px; flex-shrink: 0; padding: 0; margin-left: 10px; }
    .mm-btn span { display: block; width: 18px; height: 2px; background: currentColor; border-radius: 2px;
      transition: transform 0.25s, opacity 0.2s; }
    .mm-open .mm-btn span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
    .mm-open .mm-btn span:nth-child(2) { opacity: 0; }
    .mm-open .mm-btn span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
    .mm-on .mm-btn { display: flex; }
    .mm-on nav { display: flex !important; align-items: center; justify-content: space-between; }
    .mm-on nav > .mm-push { margin-left: auto !important; }
    .mm-on nav > .mm-push a { white-space: nowrap; }
    .mm-on nav > .mm-tight { display: none !important; }
    .mm-panel { display: none; position: absolute; left: 0; right: 0; top: 100%; z-index: 100;
      background: ${panelBg}; color: ${ink}; font-family: ${font}; padding: 6px 6% 22px;
      box-shadow: 0 18px 30px rgba(0, 0, 0, 0.18); }
    .mm-open .mm-panel { display: block; }
    .mm-panel a { display: block; padding: 15px 0; font-size: 18px; color: inherit; text-decoration: none;
      border-bottom: 1px solid color-mix(in srgb, currentColor 18%, transparent); }
    .mm-panel a:last-child { border-bottom: none; }
  `;
    document.head.appendChild(css);

    if (getComputedStyle(header).position === 'static') header.style.position = 'relative';

    const btn = document.createElement('button');
    btn.className = 'mm-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Open menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span></span><span></span><span></span>';
    nav.appendChild(btn);

    const panel = document.createElement('div');
    panel.className = 'mm-panel';
    header.appendChild(panel);

    function close() {
        header.classList.remove('mm-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Open menu');
    }

    function fillPanel() {
        // Rebuilt on every open, so it always shows the current text (for example after a language switch)
        panel.innerHTML = '';
        links.forEach((a) => {
            const item = document.createElement('a');
            item.href = a.getAttribute('href');
            item.textContent = a.textContent.replace(/[\u2192\u2190]/g, '').trim();
            item.addEventListener('click', close);
            panel.appendChild(item);
        });
    }

    btn.addEventListener('click', () => {
        const open = !header.classList.contains('mm-open');
        if (open) fillPanel();
        header.classList.toggle('mm-open', open);
        btn.setAttribute('aria-expanded', open);
        btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    document.addEventListener('click', (e) => { if (!header.contains(e.target)) close(); });

    // Show the button only when some header links are hidden
    function check() {
        header.classList.remove('mm-on');
        const hidden = links.some((a) => a.getClientRects().length === 0);
        header.classList.toggle('mm-on', hidden);
        // Keep the logo on the left and the button group on the right
        nav.querySelectorAll('.mm-push, .mm-tight').forEach((el) => el.classList.remove('mm-push', 'mm-tight'));
        if (hidden) {
            const visible = Array.from(nav.children).filter((el) => el !== btn && el.getClientRects().length);
            const last = visible.length > 1 ? visible[visible.length - 1] : null;
            if (last) last.classList.add('mm-push');
            // On very small screens, if the header is too crowded, tuck the button-style link into the menu too
            if (last && nav.scrollWidth > nav.clientWidth + 1 && !last.querySelector('button')) {
                last.classList.add('mm-tight');
            }
        } else {
            close();
        }
    }
    check();
    window.addEventListener('resize', check);
})();