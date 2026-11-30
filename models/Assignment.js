const mongoose = require('mongoose');
// The schema defines the fields and validation for each stored assignment.
const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  course: { type: String, required: true, trim: true, maxlength: 80 },
  dueDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  status: { type: String, enum: ['Not started', 'In progress', 'Completed'], default: 'Not started' },
  notes: { type: String, trim: true, maxlength: 500, default: '' }
}, { timestamps: true });
module.exports = mongoose.model('Assignment', assignmentSchema);
