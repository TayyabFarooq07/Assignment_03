require('dotenv').config();
const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const connectDatabase = require('./config/database');
const { csrfCookie } = require('./middleware/security');
const app = express();
// Configure EJS and static assets; Bootstrap is served locally from npm.
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
// Safari may upgrade localhost to HTTPS if this directive is enabled in development.
const production = process.env.NODE_ENV === 'production';
app.use(helmet({
  contentSecurityPolicy: { directives: { upgradeInsecureRequests: production ? [] : null } },
  strictTransportSecurity: production
}));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/vendor/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist/css')));
app.use(express.urlencoded({ extended: false, limit: '16kb' }));
app.use(cookieParser());
app.use(csrfCookie);
app.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
// Mount the homepage and the assignment router.
app.get('/', (req, res) => res.render('index', { title: 'Home' }));
app.use('/assignments', require('./routes/assignments'));
app.use((req, res) => res.status(404).render('error', { title: 'Not found', message: 'This page does not exist.' }));
app.use((err, req, res, next) => {
  console.error('Request failed:', err.name);
  if (res.headersSent) return next(err);
  res.status(500).render('error', { title: 'Something went wrong', message: 'Please try again later.' });
});
// Start accepting requests only after the database connects.
async function start() {
  if (!process.env.EDITOR_USERNAME || !process.env.EDITOR_PASSWORD || process.env.EDITOR_PASSWORD.length < 12) throw new Error('Set EDITOR_USERNAME and a password of at least 12 characters');
  await connectDatabase();
  app.listen(process.env.PORT || 3000, '0.0.0.0', () => console.log('StudyTrack listening'));
}
if (require.main === module) start().catch(err => { console.error('Startup failed:', err.message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[redacted URI]')); process.exit(1); });
module.exports = app;
