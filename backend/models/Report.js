const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    feedback: { type: String, default: '' },
    medicines: [{ type: String }],
  },
  { timestamps: true }
);

reportSchema.index({ patientId: 1 });

module.exports = mongoose.model('Report', reportSchema);
