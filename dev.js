// Keep Express in development mode even if .env sets NODE_ENV=production.
process.env.NODE_ENV = 'development';
require('./index');
