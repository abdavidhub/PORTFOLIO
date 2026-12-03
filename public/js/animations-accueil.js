(function () {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    if (window.Lenis) {
        const lenis = new Lenis({ lerp: 0.1 });
        window.portfolioLenis = lenis;
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(function (t) {
            lenis.raf(t * 1000);
        });
        gsap.ticker.lagSmoothing(0);
    }

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', function () {
        function apparition(cible, vars, declencheur, depart) {
            if (typeof cible === 'string' && !document.querySelector(cible)) return;
            gsap.from(
                cible,
                Object.assign(
                    {
                        opacity: 0,
                        duration: 0.9,
                        ease: 'power3.out',
                        clearProps: 'transform,opacity',
                        scrollTrigger: {
                            trigger: declencheur || cible,
                            start: depart || 'top 85%',
                            once: true,
                        },
                    },
                    vars,
                ),
            );
        }

        gsap.timeline({ defaults: { ease: 'power3.out' } })
            .from('.hero-sombre-titre', { y: 80, opacity: 0, duration: 1 })
            .from('.hero-sombre-avatar', { opacity: 0, duration: 0.8 }, '-=0.5')
            .from(
                '.hero-sombre-texte, .hero-sombre-boutons',
                { y: 30, opacity: 0, duration: 0.7, stagger: 0.12 },
                '-=0.4',
            );

        gsap.to('.hero-sombre-titre', {
            yPercent: -35,
            opacity: 0.15,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
                trigger: '.hero-sombre',
                start: 'top top',
                end: 'bottom top',
                scrub: true,
            },
        });

        apparition('.works-titre', { x: 120 }, '.works-entete');
        gsap.from('.works-barre', {
            scaleX: 0,
            transformOrigin: 'right center',
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.works-entete', start: 'top 85%', once: true },
        });

        gsap.utils.toArray('.work').forEach(function (w) {
            const sens = w.classList.contains('work--inverse') ? 1 : -1; // côté d'où arrive l'image
            const distance = window.matchMedia('(max-width: 600px)').matches ? 35 : 120;
            gsap.timeline({
                defaults: { ease: 'power3.out', duration: 0.9, clearProps: 'transform,opacity' },
                scrollTrigger: { trigger: w, start: 'top 80%', once: true },
            })
                .from(w.querySelector('.work-visuel'), { x: distance * sens, opacity: 0 })
                .from(
                    w.querySelector('.work-contenu'),
                    { x: -distance * sens, opacity: 0 },
                    '-=0.6',
                )
                .from(
                    w.querySelector('.work-numero'),
                    { opacity: 0, scale: 0.6, duration: 0.6 },
                    '-=0.4',
                );
        });

        gsap.utils.toArray('.work-image img').forEach(function (img) {
            gsap.fromTo(
                img,
                { yPercent: -8, scale: 1.18 },
                {
                    yPercent: 8,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: img.closest('.work'),
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: true,
                    },
                },
            );
        });

        apparition('.ap-titre', { y: 60 });
        gsap.from('.ap-barre', {
            scaleX: 0,
            transformOrigin: 'left center',
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: '.ap-barre', start: 'top 90%', once: true },
        });
        apparition('.ap-texte p', { y: 40, stagger: 0.15 }, '.ap-texte');
        apparition(
            '.ap-carte',
            { y: 70, scale: 0.9, stagger: 0.12, ease: 'back.out(1.6)' },
            '.ap-cartes',
        );
        apparition('.ap-sous', { x: -60 });
        gsap.utils.toArray('.ap-ligne').forEach(function (ligne) {
            apparition(ligne, { y: 30 }, ligne, 'top 90%');
        });
        apparition('.ap-btn', { y: 30 }, '.ap-btn', 'top 95%');
        const liste = document.querySelector('.ap-parcours');
        if (liste) {
            gsap.fromTo(
                '.ap-fil-on',
                { scaleY: 0 },
                {
                    scaleY: 1,
                    transformOrigin: 'top',
                    ease: 'none',
                    scrollTrigger: {
                        trigger: liste,
                        start: 'top 60%',
                        end: 'bottom 60%',
                        scrub: true,
                    },
                },
            );
            gsap.utils.toArray('.ap-ligne').forEach(function (ligne) {
                ScrollTrigger.create({
                    trigger: ligne,
                    // s'allume quand la ligne atteint le centre du point (position lue dans le CSS)
                    start: function () {
                        return (
                            'top+=' +
                            (parseFloat(getComputedStyle(ligne, '::before').top) + 9) +
                            ' 60%'
                        );
                    },
                    end: 'max', // reste allumée jusqu'en bas de la page
                    toggleClass: { targets: ligne, className: 'on' },
                });
            });
        }

        apparition('.footer-pilule', { y: 30 }, '.contact-titre');
        gsap.from('.contact-mots .mot-int', {
            yPercent: 110,
            duration: 0.9,
            ease: 'power4.out',
            stagger: 0.1,
            scrollTrigger: { trigger: '.contact-mots', start: 'top 85%', once: true },
        });
        apparition('.contact-liens li', { x: -40, stagger: 0.12 }, '.contact-liens');
        apparition('.contact-carte', { x: 80, scale: 0.96 }, '.contact-carte');
        apparition(
            '.contact-carte h3, .contact-carte .champ, .contact-carte button',
            { y: 20, stagger: 0.08, delay: 0.25 },
            '.contact-carte',
        );

        apparition('footer', { y: 40 }, 'footer', 'top 98%');
    });

    // Mouvement réduit : pas de ligne animée, toutes les dates sont allumées
    mm.add('(prefers-reduced-motion: reduce)', function () {
        document.querySelectorAll('.ap-ligne').forEach(function (l) {
            l.classList.add('on');
        });
    });

    // Recalcule les positions quand toutes les images sont chargées
    window.addEventListener('load', function () {
        ScrollTrigger.refresh();
    });
})();
