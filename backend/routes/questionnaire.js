const express = require('express');
const mongoose = require('mongoose');
const QuestionnaireSubmission = require('../models/QuestionnaireSubmission');
const User = require('../models/User');
const { authMiddleware, requireRole } = require('../middleware/auth');
const { computeHealthScore } = require('../utils/healthScore');

const router = express.Router();

router.post(
  '/submit',
  authMiddleware,
  requireRole('patient'),
  async (req, res) => {
    try {
      const { answers, clientSubmittedAt } = req.body;
      if (!Array.isArray(answers)) {
        return res.status(400).json({ error: 'answers array required' });
      }
      const healthScore = computeHealthScore(answers);
      const doc = await QuestionnaireSubmission.findOneAndUpdate(
        { patientId: req.user._id },
        {
          patientId: req.user._id,
          answers,
          healthScore,
          clientSubmittedAt: clientSubmittedAt
            ? new Date(clientSubmittedAt)
            : new Date(),
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      res.json({ submission: doc });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
);

router.get(
  '/patient/:patientId',
  authMiddleware,
  requireRole('doctor'),
  async (req, res) => {
    try {
      const { patientId } = req.params;
      if (!mongoose.Types.ObjectId.isValid(patientId)) {
        return res.status(400).json({ error: 'Invalid patient id' });
      }
      const patient = await User.findById(patientId).select('name email role');
      if (!patient || patient.role !== 'patient') {
        return res.status(404).json({ error: 'Patient not found' });
      }
      const submission = await QuestionnaireSubmission.findOne({
        patientId,
      }).sort({ updatedAt: -1 });
      res.json({ patient, submission });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
);

router.get(
  '/recent',
  authMiddleware,
  requireRole('doctor'),
  async (req, res) => {
    try {
      const list = await QuestionnaireSubmission.find()
        .sort({ updatedAt: -1 })
        .limit(50)
        .populate('patientId', 'name email');
      const mapped = list.map((s) => ({
        id: s._id,
        updatedAt: s.updatedAt,
        healthScore: s.healthScore,
        patient: s.patientId
          ? {
              id: s.patientId._id,
              name: s.patientId.name,
              email: s.patientId.email,
            }
          : null,
      }));
      res.json({ submissions: mapped });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
);

router.get(
  '/score/:patientId',
  authMiddleware,
  requireRole('doctor'),
  async (req, res) => {
    try {
      const { patientId } = req.params;
      if (!mongoose.Types.ObjectId.isValid(patientId)) {
        return res.status(400).json({ error: 'Invalid patient id' });
      }
      const submission = await QuestionnaireSubmission.findOne({ patientId }).sort({
        updatedAt: -1,
      });
      if (!submission) {
        return res.json({ score: null, breakdown: { message: 'No submission' } });
      }
      res.json({
        score: submission.healthScore,
        breakdown: { answerCount: submission.answers.length },
      });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
);

module.exports = router;
