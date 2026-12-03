const express = require('express');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/jobs - Public search & list of open jobs
router.get('/', async (req, res) => {
  try {
    const { search, location, jobType, experienceLevel } = req.query;
    const filter = { status: 'Open' };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }
    if (jobType) {
      filter.jobType = jobType;
    }
    if (experienceLevel) {
      filter.experienceLevel = experienceLevel;
    }

    const jobs = await Job.find(filter)
      .populate('employer', 'name companyName')
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/jobs/employer/mine - Employer's own posted jobs
router.get('/employer/mine', protect, authorize('employer'), async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/jobs - Employer publishes a job advertisement
router.post('/', protect, authorize('employer'), async (req, res) => {
  try {
    const { title, company, location, jobType, experienceLevel, salary, description, requirements } =
      req.body;

    if (!title || !location || !description) {
      return res.status(400).json({ message: 'Title, location, and description are required' });
    }

    const job = await Job.create({
      title,
      company: company || req.user.companyName || req.user.name,
      location,
      jobType: jobType || 'Full-Time',
      experienceLevel: experienceLevel || 'Entry Level',
      salary: salary || 'Competitive',
      description,
      requirements: requirements || '',
      employer: req.user._id,
    });

    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/jobs/:id - Employer updates job status (Open/Closed)
router.patch('/:id', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, employer: req.user._id });
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (req.body.status && ['Open', 'Closed'].includes(req.body.status)) {
      job.status = req.body.status;
    }
    await job.save();
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/jobs/:id - Employer deletes their job
router.delete('/:id', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, employer: req.user._id });
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    await Application.deleteMany({ job: job._id });
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
