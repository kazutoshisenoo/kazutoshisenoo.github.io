// ==========================================
// Archi Hack - script
// お問い合わせは Google Apps Script（事務所HP\form-gas\Code.gs）経由で
// k.senoo@archihack.jp / home@ / office@inspection-partners.com に届く
// ==========================================
const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycby3M6aoS7_IVt6oaAoTwAf03PEIgFKipVQKPSuH_DGh2MN23xZgYR7EYn2gU9A20CsG/exec';

document.addEventListener('DOMContentLoaded', function () {
    const header = document.getElementById('header');
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const nav = document.getElementById('nav');
    const menuOverlay = document.getElementById('menuOverlay');
    const mobileCta = document.getElementById('mobileFixedCta');

    // ---------- Header / mobile CTA on scroll ----------
    function onScroll() {
        const y = window.scrollY;
        if (header) header.classList.toggle('scrolled', y > 40);
        if (mobileCta) {
            const contact = document.getElementById('contact');
            const nearContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.8;
            mobileCta.classList.toggle('show', y > window.innerHeight * 0.6 && !nearContact);
        }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ---------- Mobile menu ----------
    function setMenu(open) {
        if (!menuBtn || !nav) return;
        menuBtn.classList.toggle('active', open);
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
        nav.classList.toggle('active', open);
        if (menuOverlay) menuOverlay.classList.toggle('active', open);
        document.body.classList.toggle('menu-open', open);
    }
    if (menuBtn) {
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('active')));
    }
    if (menuOverlay) menuOverlay.addEventListener('click', () => setMenu(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

    // ---------- Smooth scroll with header offset ----------
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const id = this.getAttribute('href');
            const target = id === '#top' ? document.body : document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            setMenu(false);
            const offset = header ? header.offsetHeight : 0;
            const top = id === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });

    // ---------- Fade-in ----------
    const io = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    document.querySelectorAll('.fade-in-up').forEach(el => io.observe(el));

    // ---------- 代表メッセージ「続きを読む」（スマホ） ----------
    const moreBtn = document.querySelector('.more-btn');
    const more = document.getElementById('messageMore');
    if (moreBtn && more) {
        moreBtn.addEventListener('click', () => {
            const open = more.classList.toggle('open');
            moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            moreBtn.textContent = open ? '閉じる' : '続きを読む';
        });
    }

    // ---------- Contact form ----------
    const form = document.getElementById('contactForm');
    const status = document.getElementById('formStatus');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            const btn = form.querySelector('.btn-submit');
            const original = btn.innerHTML;
            btn.textContent = '送信中...';
            btn.disabled = true;
            status.textContent = '';
            status.className = 'form-status';

            // URLSearchParams で送ると、Apps Script 側でそのまま e.parameter で受け取れる
            const data = new URLSearchParams(new FormData(form));

            fetch(FORM_ENDPOINT, { method: 'POST', body: data })
                .then(res => res.json().then(json => ({ ok: res.ok, json })))
                .then(({ ok, json }) => {
                    if (ok && String(json.success) === 'true') {
                        status.textContent = 'お問い合わせありがとうございます。送信が完了しました。';
                        status.classList.add('ok');
                        if (typeof gtag === 'function') {
                            gtag('event', 'generate_lead', { method: 'hp_form' });
                        }
                        form.reset();
                    } else {
                        throw new Error(json.message || 'send failed');
                    }
                })
                .catch(() => {
                    status.textContent = '送信できませんでした。時間をおいて、もう一度お試しください。';
                    status.classList.add('err');
                })
                .finally(() => {
                    btn.innerHTML = original;
                    btn.disabled = false;
                });
        });
    }
});
