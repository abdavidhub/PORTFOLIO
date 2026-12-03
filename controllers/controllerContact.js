const nodemailer = require('nodemailer');
const { contactMessages } = require('../utils/i18n');

function retournerAccueilContact(res, donnees, lang) {
    const resultat = donnees.succes ? 'success' : donnees.type || 'error';
    return res.redirect(303, `/?lang=${lang}&contact=${resultat}#contact`);
}

exports.envoyerMessage = async (req, res) => {
    const lang = req.body.lang === 'en' ? 'en' : 'fr';
    const messages = contactMessages[lang];
    const valeurs = {
        nom: (req.body.nom || '').trim(),
        email: (req.body.email || '').trim(),
        objet: (req.body.objet || '').trim(),
        message: (req.body.message || '').trim(),
    };

    if (Object.values(valeurs).some((valeur) => !valeur)) {
        return retournerAccueilContact(
            res,
            {
                succes: null,
                erreur: messages.required,
                type: 'warning',
                valeurs,
            },
            lang,
        );
    }

    if (!/^\S+@\S+\.\S+$/.test(valeurs.email)) {
        return retournerAccueilContact(
            res,
            {
                succes: null,
                erreur: messages.invalidEmail,
                type: 'warning',
                valeurs,
            },
            lang,
        );
    }

    const variablesRequises = [
        'SMTP_HOST',
        'SMTP_PORT',
        'SMTP_USER',
        'SMTP_PASS',
        'BREVO_SENDER_EMAIL',
        'CONTACT_EMAIL',
    ];

    if (variablesRequises.some((nom) => !process.env[nom])) {
        console.error('Configuration SMTP incomplète.');

        return retournerAccueilContact(
            res,
            {
                succes: null,
                erreur: messages.unavailable,
                valeurs,
            },
            lang,
        );
    }

    const port = Number(process.env.SMTP_PORT);

    const transporteur = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });

    try {
        const info = await transporteur.sendMail({
            from: `"Portfolio Abdoul David" <${process.env.BREVO_SENDER_EMAIL}>`,
            to: process.env.CONTACT_EMAIL,
            replyTo: valeurs.email,
            subject: `[Portfolio] ${valeurs.objet}`,
            text: [`Nom : ${valeurs.nom}`, `Courriel : ${valeurs.email}`, '', valeurs.message].join(
                '\n',
            ),
        });

        if (!info.accepted?.includes(process.env.CONTACT_EMAIL)) {
            throw new Error('L’adresse destinataire n’a pas été acceptée par le serveur SMTP.');
        }

        return retournerAccueilContact(
            res,
            {
                succes: 'Votre message a bien été envoyé.',
                erreur: null,
                valeurs: {},
            },
            lang,
        );
    } catch (error) {
        console.error("Erreur lors de l'envoi du message :", error);

        return retournerAccueilContact(
            res,
            {
                succes: null,
                erreur: messages.failed,
                valeurs,
            },
            lang,
        );
    }
};
