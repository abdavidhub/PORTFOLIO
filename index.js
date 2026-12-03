require('dotenv').config();

const dns = require('dns');
const express = require('express');
const path = require('path');
const app = express();
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const mongoose = require('mongoose');
const routes = require('./routes/routes');
const { translations } = require('./utils/i18n');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'ejs');
app.use('/bootstrap', express.static('node_modules/bootstrap/dist'));
app.use('/fontawesome', express.static('node_modules/@fortawesome/fontawesome-free'));
// GSAP hébergé en local (évite le blocage du CDN)
app.use('/vendor/gsap', express.static(path.join(__dirname, 'node_modules/gsap/dist')));

dns.setServers(['8.8.8.8', '8.8.4.4']);
mongoose.set('strictQuery', false);

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log('Connecté à MongoDB Atlas'))
    .catch((error) => console.error('Erreur de connexion MongoDB :', error));

app.set('trust proxy', 1);
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
            mongoUrl: process.env.MONGO_URI,
            collectionName: 'sessions',
        }),

        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 1000 * 60 * 60 * 4,
        },
    }),
);
app.use((req, res, next) => {
    res.locals.currentUrl = req.path;
    res.locals.lang = req.query.lang === 'en' ? 'en' : 'fr';
    res.locals.t = translations[res.locals.lang];

    const url = new URL(req.originalUrl, 'http://localhost');
    url.searchParams.set('lang', res.locals.lang === 'fr' ? 'en' : 'fr');
    res.locals.langSwitchUrl = `${url.pathname}${url.search}${url.hash}`;
    next();
});

app.use('/', routes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, '0.0.0.0', () => {
    console.log('Application démarrée sur le port ${PORT}');
});
