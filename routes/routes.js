const express = require('express');
const bcrypt = require('bcryptjs');
const Projet = require('../models/Projet');
const upload = require('../middleware/uploadCloudinary');
const cloudinary = require('../utils/cloudinary');
const { requireAuth } = require('../middleware/auth');
const contactController = require('../controllers/controllerContact');

const router = express.Router();

const parcours = [
    {
        date: 'Sept. 2026 – aujourd’hui',
        actuel: true,
        poste: 'Stagiaire full-stack',
        lieu: 'Leesee',
        texte: ' Développer des composants d’interface responsives (Next.js, React, Tailwind CSS) : menu hamburger mobile, modal «Télécharger l’app », cartes de service et d’outils adaptées au mobile et au bureau. Concevoir une page Blog bilingue (FR/EN) : mise en page de type magazine, cartes interactives, animations Framer Motion et textes gérés par fichiers de traduction. Effectuer des tests fonctionnels sur différentes interfaces, puis analyser et documenter les bogues. Collaborer avec l’équipe via Git/GitHub (branches, commits, demandes de fusion).',
    },
    {
        date: 'Févr. 2025 – aujourd’hui',
        actuel: true,
        poste: 'Conseiller service à la clientèle',
        lieu: 'Consignaction',
        texte: ' Accueil et accompagnement des clients, gestion des demandes et réclamations. Traitement des transactions via une application interne de scan et gestion des remboursements sur système POR',
    },
    {
        date: 'Déc. 2023 – févr. 2025',
        actuel: false,
        poste: 'Gérant de restaurant',
        lieu: 'Grace',
        texte: ' Gestion d’une équipe de 8 personnes, coordination des horaires et résolution des enjeux opérationnels. Participation à un mandat de service à la Base militaire de Valcartier et à un mandat d’un an à la Base militaire de Shawinigan. Réponse et préparation à des appels d’offres, prospection de nouveaux contrats et soutien administratif.',
    },
    {
        date: 'Mai – déc. 2023',
        actuel: false,
        poste: 'Responsable des opérations',
        lieu: 'Grace',
        texte: 'Coordination des opérations, gestion de la relation client, soutien administratif et amélioration du service.',
    },
    {
        date: 'Sept. 2020 – oct. 2022',
        actuel: false,
        poste: 'Agent de stock en entrepôt',
        lieu: 'Sobeys',
        texte: ' Exécution des commandes et gestion des stocks selon les procédures opérationnelles.',
    },
];

const parcoursEn = [
    {
        date: 'Sep. 2026 – Present',
        actuel: true,
        poste: 'Full-stack Intern',
        lieu: 'Leesee',
        texte: 'Develop responsive interface components (Next.js, React, Tailwind CSS), including a mobile hamburger menu, an app-download modal, and service and tool cards for mobile and desktop. Build a bilingual (FR/EN) blog page with a magazine-style layout, interactive cards, Framer Motion animations, and text managed through translation files. Run functional tests across interfaces, then analyze and document bugs. Collaborate with the team using Git/GitHub (branches, commits, and pull requests).',
    },
    {
        date: 'Feb. 2025 – Present',
        actuel: true,
        poste: 'Customer Service Advisor',
        lieu: 'Consignaction',
        texte: 'Welcome and assist customers, manage inquiries and complaints, process transactions using an internal scanning application, and handle refunds through the POR system.',
    },
    {
        date: 'Dec. 2023 – Feb. 2025',
        actuel: false,
        poste: 'Restaurant Manager',
        lieu: 'Grace',
        texte: 'Managed a team of eight, coordinated schedules, and resolved operational issues. Supported service contracts at Valcartier Military Base and a one-year contract at Shawinigan Military Base. Prepared responses to requests for proposals, sought new contracts, and provided administrative support.',
    },
    {
        date: 'May – Dec. 2023',
        actuel: false,
        poste: 'Operations Manager',
        lieu: 'Grace',
        texte: 'Coordinated operations, managed customer relationships, provided administrative support, and improved service.',
    },
    {
        date: 'Sep. 2020 – Oct. 2022',
        actuel: false,
        poste: 'Warehouse Stock Clerk',
        lieu: 'Sobeys',
        texte: 'Prepared orders and managed inventory in accordance with operating procedures.',
    },
];

function informationsImageCloudinary(file) {
    if (!file) return { url: null, publicId: null };

    const resultat = file.path && typeof file.path === 'object' ? file.path : file;
    const chemin =
        typeof file.path === 'string' && file.path !== '[object Object]' ? file.path : null;
    const url =
        chemin || resultat.secure_url || resultat.url || file.secure_url || file.url || null;
    const publicId = file.filename || resultat.public_id || file.public_id || null;

    return { url, publicId };
}

async function supprimerImageCloudinary(publicId) {
    if (publicId) await cloudinary.uploader.destroy(publicId);
}

function messageErreurUpload(error) {
    if (typeof error === 'string') return error;
    if (error && typeof error.message === 'string') return error.message;
    if (error && error.error && typeof error.error.message === 'string') return error.error.message;

    try {
        return JSON.stringify(error);
    } catch {
        return 'Erreur Cloudinary inconnue.';
    }
}

function uploadImage(req, res, next) {
    upload.single('image')(req, res, (error) => {
        if (!error) return next();

        const message = messageErreurUpload(error);
        console.error('Erreur upload Cloudinary :', error);
        return res.status(400).send('Erreur lors de l upload de l image : ' + message);
    });
}

router.get('/', async (req, res) => {
    const contactStatus = req.query.contact;

    try {
        const projets = await Projet.find().sort({ createdAt: -1 });
        return res.render('index', {
            projets,
            parcours: res.locals.lang === 'en' ? parcoursEn : parcours,
            succes: contactStatus === 'success' ? res.locals.t.contactStatusSuccess : null,
            avertissement:
                contactStatus === 'warning' ? res.locals.t.contactStatusWarning : null,
            erreur: contactStatus === 'error' ? res.locals.t.contactStatusError : null,
            valeurs: {},
        });
    } catch (error) {
        console.error('Erreur chargement des projets de l’accueil :', error);
        return res.status(500).send('Impossible de charger la page d’accueil.');
    }
});

router.get(['/projets-accueil', '/projet'], (req, res) =>
    res.redirect(`/?lang=${res.locals.lang}#projets`),
);

router.get('/apropos', (req, res) => {
    const stack = [
        { titre: res.locals.t.frontend, skills: ['HTML5', 'CSS3', 'JavaScript', 'Vue.js'] },
        {
            titre: 'Backend',
            skills: [
                'Node.js',
                'Express.js',
                'Django (Python)',
                'SQL',
                'C# / .NET',
                'Entity Framework',
                'PHP',
            ],
        },
        { titre: res.locals.t.data, skills: ['MongoDB', 'SQL Server', 'MySQL'] },
        {
            titre: res.locals.t.tools,
            skills: ['Git', 'GitHub', 'VS Code', 'AWS', 'MongoDB Compass', 'Android Studio'],
        },
        {
            titre: res.locals.lang === 'en' ? 'Other' : 'Autres',
            skills: ['SCRUM / Agile (basic knowledge)'],
        },
    ];
    return res.render('apropos', { stack });
});

router.get('/contact', (req, res) => {
    const lang = req.query.lang === 'en' ? 'en' : 'fr';
    return res.redirect(`/?lang=${lang}#contact`);
});

router.post('/contact', contactController.envoyerMessage);

router.get('/admin/login', (req, res) => res.render('login'));

router.post('/admin/login', async (req, res) => {
    try {
        const motDePasseValide = await bcrypt.compare(
            req.body.motDePasse || '',
            process.env.ADMIN_PASSWORD_HASH || '',
        );

        if (motDePasseValide) {
            req.session.estAdmin = true;
            return res.redirect('/admin');
        }

        return res.status(401).render('login', {
            erreur: res.locals.lang === 'en' ? 'Incorrect password.' : 'Mot de passe incorrect.',
        });
    } catch (error) {
        console.error('Erreur de connexion administrateur :', error);
        return res
            .status(500)
            .render('login', { erreur: 'Connexion temporairement indisponible.' });
    }
});

router.get('/admin/logout', (req, res) => {
    req.session.destroy(() => res.redirect('/admin/login'));
});

router.get('/admin', requireAuth, async (req, res) => {
    try {
        const projets = await Projet.find().sort({ createdAt: -1 });
        return res.render('admin', { projets });
    } catch (error) {
        console.error('Erreur chargement administration :', error);
        return res.status(500).send('Impossible de charger administration.');
    }
});

router.post('/admin/projets', requireAuth, uploadImage, async (req, res) => {
    try {
        const imageCloudinary = informationsImageCloudinary(req.file);
        if (req.file && !imageCloudinary.url) {
            throw new Error('URL Cloudinary absente de la réponse upload.');
        }

        const {
            titre,
            titreEn,
            technologie,
            description,
            descriptionEn,
            lienCode,
            lienDemo,
            categorie,
            categorieEn,
            stack,
        } = req.body;

        const nouveauProjet = new Projet({
            titre,
            titreEn,
            technologie,
            description,
            descriptionEn,
            lienCode,
            lienDemo,
            stack,
            categorie,
            image: imageCloudinary.url,
            imagePublicId: imageCloudinary.publicId,
        });

        await nouveauProjet.save();

        return res.redirect('/admin');
    } catch (error) {
        console.error('Erreur ajout projet :', error);

        const imageCloudinary = informationsImageCloudinary(req.file);
        await supprimerImageCloudinary(imageCloudinary.publicId).catch(() => {});

        return res.status(500).send('Impossible d’ajouter le projet.');
    }
});

router.post('/admin/projets/:id/modifier', requireAuth, uploadImage, async (req, res) => {
    try {
        const nouvelleImage = informationsImageCloudinary(req.file);
        if (req.file && !nouvelleImage.url) {
            throw new Error('URL Cloudinary absente de la réponse upload.');
        }

        const projet = await Projet.findById(req.params.id);
        if (!projet) {
            await supprimerImageCloudinary(nouvelleImage.publicId);
            return res.status(404).send('Projet introuvable.');
        }

        const ancienPublicId = projet.imagePublicId;
        projet.titre = req.body.titre;
        projet.titreEn = req.body.titreEn;
        projet.description = req.body.description;
        projet.descriptionEn = req.body.descriptionEn;
        projet.technologie = req.body.technologie;
        projet.lienCode = req.body.lienCode;
        projet.lienDemo = req.body.lienDemo;
        projet.categorie = req.body.categorie;
        projet.categorieEn = req.body.categorieEn;
        projet.stack = req.body.stack;
        if (req.file) {
            projet.image = nouvelleImage.url;
            projet.imagePublicId = nouvelleImage.publicId;
        }

        await projet.save();
        if (req.file && ancienPublicId) {
            await supprimerImageCloudinary(ancienPublicId).catch((error) => {
                console.error('Erreur suppression ancienne image Cloudinary :', error);
            });
        }
        return res.redirect('/admin');
    } catch (error) {
        console.error('Erreur modification projet :', error);
        const nouvelleImage = informationsImageCloudinary(req.file);
        await supprimerImageCloudinary(nouvelleImage.publicId).catch(() => {});
        return res.status(500).send('Impossible de modifier le projet.');
    }
});

router.post('/admin/projets/:id/supprimer', requireAuth, async (req, res) => {
    try {
        const projet = await Projet.findById(req.params.id);

        if (!projet) {
            return res.status(404).send('Projet introuvable.');
        }

        await supprimerImageCloudinary(projet.imagePublicId);

        await projet.deleteOne();

        return res.redirect('/admin');
    } catch (error) {
        console.error('Erreur suppression projet :', error);

        return res.status(500).send('Impossible de supprimer le projet.');
    }
});

module.exports = router;
