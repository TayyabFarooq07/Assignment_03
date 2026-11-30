const Assignment = require('../models/Assignment');
const mongoose = require('mongoose');
const statuses = ['Not started', 'In progress', 'Completed'];
// Explicitly select allowed fields rather than saving the entire request body.
function fields(body) {
  const result = {};
  for (const key of ['title', 'course', 'dueDate', 'status', 'notes']) result[key] = typeof body[key] === 'string' ? body[key].trim() : '';
  return result;
}
function validate(data) {
  const errors = [];
  if (!data.title || data.title.length > 100) errors.push('Title must contain 1–100 characters.');
  if (!data.course || data.course.length > 80) errors.push('Course must contain 1–80 characters.');
  const date = new Date(data.dueDate + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== data.dueDate) errors.push('Enter a valid due date.');
  if (!statuses.includes(data.status)) errors.push('Select a valid status.');
  if (data.notes.length > 500) errors.push('Notes must be 500 characters or fewer.');
  return errors;
}
function renderForm(res, assignment, editing, errors = []) {
  return res.status(errors.length ? 400 : 200).render('form', { title: editing ? 'Edit assignment' : 'Add assignment', assignment, editing, errors, statuses });
}
function notFound(res) { return res.status(404).render('error', { title: 'Not found', message: 'Assignment not found.' }); }
// query every document and sort by the ISO format due date.
exports.list = async (req, res) => {
  const assignments = await Assignment.find().sort({ dueDate: 1, createdAt: -1 }).lean();
  res.render('assignments', { title: 'Assignment directory', assignments });
};
exports.newForm = (req, res) => renderForm(res, { title: '', course: '', dueDate: '', status: 'Not started', notes: '' }, false);
// validate input and insert a new MongoDB document.
exports.create = async (req, res) => {
  const data = fields(req.body), errors = validate(data);
  if (errors.length) return renderForm(res, data, false, errors);
  await Assignment.create(data);
  res.redirect(303, '/assignments');
};
exports.editForm = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return notFound(res);
  const assignment = await Assignment.findById(req.params.id).lean();
  if (!assignment) return notFound(res);
  renderForm(res, assignment, true);
};
// change only the allowed fields on the selected document.
exports.update = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return notFound(res);
  const data = fields(req.body), errors = validate(data);
  if (errors.length) return renderForm(res, { ...data, _id: req.params.id }, true, errors);
  const assignment = await Assignment.findByIdAndUpdate(req.params.id, data, { runValidators: true });
  if (!assignment) return notFound(res);
  res.redirect(303, '/assignments');
};
// use POST so visiting a link cannot delete a document.
exports.remove = async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) return notFound(res);
  const assignment = await Assignment.findByIdAndDelete(req.params.id);
  if (!assignment) return notFound(res);
  res.redirect(303, '/assignments');
};
