const express = require('express');
const controller = require('../controllers/assignments');
const { requireEditor, verifyCsrf } = require('../middleware/security');
const router = express.Router();
// Express 4 needs rejected async promises forwarded to error middleware.
const run = handler => (req, res, next) => Promise.resolve().then(() => handler(req, res)).catch(next);
router.get('/', run(controller.list));
router.get('/new', requireEditor, run(controller.newForm));
router.post('/', requireEditor, verifyCsrf, run(controller.create));
router.get('/:id/edit', requireEditor, run(controller.editForm));
router.post('/:id/edit', requireEditor, verifyCsrf, run(controller.update));
router.post('/:id/delete', requireEditor, verifyCsrf, run(controller.remove));
module.exports = router;
