(function () {
    const texte = document.querySelector('.hero-sombre-texte');
    if (!texte || !window.gsap) return;

    const lignes = Array.from(texte.querySelectorAll('.ln'));
    if (lignes.length < 2) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const TOURS = -1; // -1 = boucle infinie ; 2 = deux tours, puis les quatre lignes restent affichées
    const PAUSE = 1.8; // secondes pendant lesquelles chaque ligne reste visible

    texte.classList.add('ticker');
    gsap.set(lignes, { yPercent: 110, opacity: 0 });

    // La hauteur du bloc = celle de la ligne la plus haute
    // (utile si un texte passe sur deux lignes, en français comme en anglais)
    function mesurer() {
        texte.style.height =
            Math.max.apply(
                null,
                lignes.map(function (l) {
                    return l.offsetHeight;
                }),
            ) + 'px';
    }
    mesurer();
    window.addEventListener('resize', mesurer);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mesurer);

    // Chaque ligne entre par le bas, reste visible, puis sort par le haut
    const tl = gsap.timeline({
        repeat: TOURS === -1 ? -1 : TOURS - 1,
        paused: true,
        onComplete: function () {
            tl.kill();
            texte.classList.remove('ticker');
            texte.style.height = '';
            gsap.set(lignes, { clearProps: 'all' });
        },
    });
    lignes.forEach(function (ligne) {
        tl.to(ligne, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }).to(
            ligne,
            { yPercent: -110, opacity: 0, duration: 0.5, ease: 'power3.in' },
            '+=' + PAUSE,
        );
    });

    // L'animation ne tourne que si le texte est visible, et s'arrête au survol de la souris
    let visible = false,
        survol = false;
    function maj() {
        visible && !survol ? tl.play() : tl.pause();
    }
    new IntersectionObserver(function (e) {
        visible = e[0].isIntersecting;
        maj();
    }).observe(texte);
    texte.addEventListener('pointerenter', function () {
        survol = true;
        maj();
    });
    texte.addEventListener('pointerleave', function () {
        survol = false;
        maj();
    });
})();
