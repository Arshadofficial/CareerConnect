const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// POST /api/applications - Job seeker applies for a vacancy
router.post('/', protect, authorize('seeker'), async (req, res) => {
  try {
    const { jobId, coverNote, resumeLink } = req.body;
    const job = await Job.findById(jobId);

    if (!job || job.status !== 'Open') {
      return res.status(404).json({ message: 'Job is not available' });
    }

    const existing = await Application.findOne({ job: jobId, seeker: req.user._id });
    if (existing) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    const application = await Application.create({
      job: jobId,
      seeker: req.user._id,
      coverNote: coverNote || '',
      resumeLink: resumeLink || '',
    });

    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/applications/mine - Job seeker views their own applications
router.get('/mine', protect, authorize('seeker'), async (req, res) => {
  try {
    const applications = await Application.find({ seeker: req.user._id })
      .populate('job', 'title company location jobType salary status')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/applications/job/:jobId - Employer views applications for one of their jobs
router.get('/job/:jobId', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, employer: req.user._id });
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const applications = await Application.find({ job: job._id })
      .populate('seeker', 'name email phone skills education experience bio')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/applications/:id/status - Employer reviews and updates application status
router.patch('/:id/status', protect, authorize('employer'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Reviewed', 'Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const application = await Application.findById(req.params.id).populate('job');
    if (!application || String(application.job.employer) !== String(req.user._id)) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.status = status;
    await application.save();
    res.json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
