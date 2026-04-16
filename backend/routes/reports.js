const express = require('express');
const mongoose = require('mongoose');
const Report = require('../models/Report');
const User = require('../models/User');
const { authMiddleware, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/me', authMiddleware, requireRole('patient'), async (req, res) => {
  try {
    const report = await Report.findOne({ patientId: req.user._id })
      .sort({ updatedAt: -1 })
      .populate('doctorId', 'name email');
    if (!report) {
      return res.json({ report: null });
    }
    res.json({
      report: {
        feedback: report.feedback,
        medicines: report.medicines,
        updatedAt: report.updatedAt,
        doctor: report.doctorId
          ? { name: report.doctorId.name, email: report.doctorId.email }
          : null,
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post(
  '/:patientId',
  authMiddleware,
  requireRole('doctor'),
  async (req, res) => {
    try {
      const { patientId } = req.params;
      if (!mongoose.Types.ObjectId.isValid(patientId)) {
        return res.status(400).json({ error: 'Invalid patient id' });
      }
      const patient = await User.findById(patientId);
      if (!patient || patient.role !== 'patient') {
        return res.status(404).json({ error: 'Patient not found' });
      }
      const { feedback, medicines } = req.body;
      const meds = Array.isArray(medicines)
        ? medicines.filter(Boolean)
        : typeof medicines === 'string'
          ? [medicines]
          : [];
      const report = await Report.findOneAndUpdate(
        { patientId },
        {
          patientId,
          doctorId: req.user._id,
          feedback: feedback || '',
          medicines: meds,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      res.json({ report });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
);

module.exports = router;
