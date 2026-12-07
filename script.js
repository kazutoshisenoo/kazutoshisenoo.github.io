// ==========================================
// Archi Hack - script
// お問い合わせは FormSubmit 経由で k.senoo@archihack.jp に届く
// （初回送信時に FormSubmit から確認メールが届くので、リンクを押して有効化する）
// ==========================================
const FORM_ENDPOINT = 'https://formsubmit.co/ajax/k.senoo@archihack.jp';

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

            const data = new FormData(form);
            data.append('_subject', '【HPお問い合わせ】' + (data.get('件名') || ''));
            data.append('_template', 'table');
            data.append('_captcha', 'false');
            data.append('_replyto', data.get('email') || '');

            fetch(FORM_ENDPOINT, { method: 'POST', body: data, headers: { 'Accept': 'application/json' } })
                .then(res => res.json().then(json => ({ ok: res.ok, json })))
                .then(({ ok, json }) => {
                    if (ok && String(json.success) === 'true') {
                        status.textContent = 'お問い合わせありがとうございます。送信が完了しました。';
                        status.classList.add('ok');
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
