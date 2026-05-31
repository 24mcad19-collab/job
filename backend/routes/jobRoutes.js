const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/authMiddleware');

// @desc    Get all job listings with filters
// @route   GET /api/jobs
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { keyword, location, jobType, category } = req.query;
    let query = {};

    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { category: { $regex: keyword, $options: 'i' } }
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (jobType) {
      query.jobType = jobType;
    }

    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    const jobs = await Job.find(query)
      .populate('employer', 'name email employerProfile')
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get jobs posted by the logged-in employer
// @route   GET /api/jobs/my-listings
// @access  Private (Employer only)
router.get('/my-listings', protect, authorize('employer'), async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get a single job details
// @route   GET /api/jobs/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('employer', 'name email employerProfile');
    if (!job) {
      return res.status(404).json({ message: 'Job listing not found' });
    }
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new job listing
// @route   POST /api/jobs
// @access  Private (Employer only)
router.post('/', protect, authorize('employer'), async (req, res) => {
  const { title, description, requirements, responsibilities, location, salaryRange, jobType, category } = req.body;

  try {
    const job = await Job.create({
      employer: req.user._id,
      title,
      description,
      requirements: Array.isArray(requirements) ? requirements : (requirements ? requirements.split(',').map(r => r.trim()) : []),
      responsibilities: Array.isArray(responsibilities) ? responsibilities : (responsibilities ? responsibilities.split(',').map(r => r.trim()) : []),
      location,
      salaryRange,
      jobType,
      category
    });

    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update a job listing
// @route   PUT /api/jobs/:id
// @access  Private (Employer only)
router.put('/:id', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job listing not found' });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'User is not authorized to edit this job listing' });
    }

    const { title, description, requirements, responsibilities, location, salaryRange, jobType, category } = req.body;

    job.title = title || job.title;
    job.description = description || job.description;
    job.location = location || job.location;
    job.salaryRange = salaryRange !== undefined ? salaryRange : job.salaryRange;
    job.jobType = jobType || job.jobType;
    job.category = category || job.category;

    if (requirements !== undefined) {
      job.requirements = Array.isArray(requirements) ? requirements : requirements.split(',').map(r => r.trim());
    }
    if (responsibilities !== undefined) {
      job.responsibilities = Array.isArray(responsibilities) ? responsibilities : responsibilities.split(',').map(r => r.trim());
    }

    const updatedJob = await job.save();
    res.json(updatedJob);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a job listing
// @route   DELETE /api/jobs/:id
// @access  Private (Employer only)
router.delete('/:id', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job listing not found' });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'User is not authorized to delete this job listing' });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job listing removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
