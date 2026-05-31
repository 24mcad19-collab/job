const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/authMiddleware');

// @desc    Apply for a job listing
// @route   POST /api/applications
// @access  Private (Seeker only)
router.post('/', protect, authorize('seeker'), async (req, res) => {
  const { jobId, coverLetter } = req.body;

  try {
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job listing not found' });
    }

    // Check if user has already applied
    const alreadyApplied = await Application.findOne({
      job: jobId,
      applicant: req.user._id
    });

    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    // Verify applicant has a resume
    if (!req.user.seekerProfile || !req.user.seekerProfile.resumeUrl) {
      return res.status(400).json({ message: 'Please upload a resume in your profile page before applying' });
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      resumeUrl: req.user.seekerProfile.resumeUrl,
      resumeName: req.user.seekerProfile.resumeName || 'Resume',
      coverLetter
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get applications of the logged-in job seeker
// @route   GET /api/applications/my-applications
// @access  Private (Seeker only)
router.get('/my-applications', protect, authorize('seeker'), async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate({
        path: 'job',
        populate: {
          path: 'employer',
          select: 'name email employerProfile'
        }
      })
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all applications for a specific job
// @route   GET /api/applications/job/:jobId
// @access  Private (Employer only)
router.get('/job/:jobId', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({ message: 'Job listing not found' });
    }

    // Ensure the logged in employer owns the job
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view applications for this listing' });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'name email seekerProfile')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update application status
// @route   PUT /api/applications/:id
// @access  Private (Employer only)
router.put('/:id', protect, authorize('employer'), async (req, res) => {
  const { status } = req.body;

  if (!['Pending', 'Reviewed', 'Shortlisted', 'Accepted', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status update value' });
  }

  try {
    const application = await Application.findById(req.params.id).populate('job');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Verify the employer owns the job listing associated with this application
    if (application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to manage this application' });
    }

    application.status = status;
    const updatedApplication = await application.save();

    res.json(updatedApplication);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
