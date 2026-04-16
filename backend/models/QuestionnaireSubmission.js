const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    option: { type: String, required: true },
    duration: { type: String, required: true },
    severity: { type: String, required: true },
  },
  { _id: false }
);

const questionnaireSubmissionSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    answers: [answerSchema],
    healthScore: { type: Number },
    clientSubmittedAt: { type: Date },
  },
  { timestamps: true }
);

questionnaireSubmissionSchema.index({ patientId: 1 });

module.exports = mongoose.model('QuestionnaireSubmission', questionnaireSubmissionSchema);
