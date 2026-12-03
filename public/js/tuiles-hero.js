(function () {
    const zone = document.querySelector('.hs-tuiles');
    if (!zone) return;

    let L = zone.clientWidth,
        H = zone.clientHeight;
    let rect = zone.getBoundingClientRect(); // mesuré une seule fois, pas à chaque mouvement
    let couche = 10;
    let enCours = false;
    let dernier = 0;

    // x, y = position affichée ; cx, cy = position visée (là où est la souris)
    const items = Array.from(zone.querySelectorAll('.hs-tuile')).map(function (el) {
        return {
            el: el,
            t: el.offsetWidth,
            rx: parseFloat(el.dataset.x) / 100,
            ry: parseFloat(el.dataset.y) / 100,
            rot: parseFloat(el.dataset.rot) || 0,
            x: 0,
            y: 0,
            cx: 0,
            cy: 0,
            prise: false,
        };
    });

    function libre(it) {
        return { w: Math.max(L - it.t, 1), h: Math.max(H - it.t, 1) };
    }

    function afficher(it) {
        it.el.style.transform =
            'translate3d(' + it.x + 'px,' + it.y + 'px,0) rotate(' + it.rot + 'deg)';
    }

    // Place un carré à sa position de départ (ou après un redimensionnement)
    function placer(it) {
        const f = libre(it);
        it.x = it.cx = it.rx * f.w;
        it.y = it.cy = it.ry * f.h;
        afficher(it);
    }

    function boucle(maintenant) {
        const dt = Math.min(maintenant - dernier || 16, 50);
        dernier = maintenant;
        const k = 1 - Math.exp(-dt / 45); // même fluidité sur écran 60 Hz ou 120 Hz
        let actif = false;

        items.forEach(function (it) {
            const ex = it.cx - it.x,
                ey = it.cy - it.y;
            if (Math.abs(ex) < 0.1 && Math.abs(ey) < 0.1 && !it.prise) {
                it.x = it.cx;
                it.y = it.cy;
            } else {
                it.x += ex * k;
                it.y += ey * k;
                actif = true;
            }
            afficher(it);
        });

        if (actif) {
            requestAnimationFrame(boucle);
        } else {
            enCours = false; // plus rien ne bouge : la boucle s'arrête
        }
    }

    function demarrer() {
        if (enCours) return;
        enCours = true;
        dernier = 0;
        requestAnimationFrame(boucle);
    }

    items.forEach(function (it) {
        let dx = 0,
            dy = 0;

        it.el.addEventListener('pointerdown', function (ev) {
            rect = zone.getBoundingClientRect();
            it.prise = true;
            dx = ev.clientX - rect.left - it.x;
            dy = ev.clientY - rect.top - it.y;
            it.el.setPointerCapture(ev.pointerId);
            it.el.style.zIndex = ++couche;
            it.el.classList.add('hs-prise');
            demarrer();
        });

        it.el.addEventListener('pointermove', function (ev) {
            if (!it.prise) return;
            const f = libre(it);
            it.cx = Math.min(Math.max(ev.clientX - rect.left - dx, 0), f.w);
            it.cy = Math.min(Math.max(ev.clientY - rect.top - dy, 0), f.h);
            it.rx = it.cx / f.w;
            it.ry = it.cy / f.h;
        });

        function lacher() {
            it.prise = false;
            it.el.classList.remove('hs-prise');
        }
        it.el.addEventListener('pointerup', lacher);
        it.el.addEventListener('pointercancel', lacher);
    });

    window.addEventListener(
        'scroll',
        function () {
            rect = zone.getBoundingClientRect();
        },
        { passive: true },
    );
    window.addEventListener('resize', function () {
        L = zone.clientWidth;
        H = zone.clientHeight;
        rect = zone.getBoundingClientRect();
        items.forEach(function (it) {
            it.t = it.el.offsetWidth;
            placer(it);
        });
    });

    items.forEach(placer);
    zone.classList.add('hs-pret');
})();
