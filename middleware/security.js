const crypto = require('crypto');
// Compare fixed length hashes to avoid simple timing leaks in credential checks.
function equal(a, b) {
  const hash = s => crypto.createHash('sha256').update(s).digest();
  return crypto.timingSafeEqual(hash(String(a)), hash(String(b)));
}
// Public visitors can read the directory. Only the editor can change records.
function requireEditor(req, res, next) {
  const header = req.get('authorization') || '';
  const decoded = header.startsWith('Basic ') ? Buffer.from(header.slice(6), 'base64').toString('utf8') : '';
  const colon = decoded.indexOf(':');
  if (colon >= 0 && equal(decoded.slice(0, colon), process.env.EDITOR_USERNAME) && equal(decoded.slice(colon + 1), process.env.EDITOR_PASSWORD)) return next();
  res.set('WWW-Authenticate', 'Basic realm="StudyTrack editor", charset="UTF-8"');
  return res.status(401).send('Editor credentials required.');
}
// A random, same site cookie token must also be submitted with every write form.
function csrfCookie(req, res, next) {
  let token = req.cookies.studytrack_csrf;
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
    token = crypto.randomBytes(32).toString('hex');
    res.cookie('studytrack_csrf', token, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/' });
  }
  res.locals.csrfToken = token;
  next();
}
function verifyCsrf(req, res, next) {
  const cookie = req.cookies.studytrack_csrf;
  if (typeof cookie !== 'string' || typeof req.body._csrf !== 'string' || !equal(cookie, req.body._csrf)) return res.status(403).render('error', { title: 'Request rejected', message: 'Reload the page and try again.' });
  next();
}
module.exports = { requireEditor, csrfCookie, verifyCsrf };
