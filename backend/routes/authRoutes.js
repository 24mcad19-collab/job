const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// JWT Generator helper
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretjwtkey12345', {
    expiresIn: '30d'
  });
};

// Set up Multer for Resume Uploads
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadDir);
  },
  filename(req, file, cb) {
    cb(null, `${req.user ? req.user._id : 'temp'}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  fileFilter(req, file, cb) {
    const filetypes = /pdf|docx|doc/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname || mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only resumes of PDF, DOC, or DOCX files are allowed!'));
    }
  }
});

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update user profile details
// @route   PUT /api/auth/profile
// @access  Private
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = req.body.name || user.name;
    if (req.body.email) {
      user.email = req.body.email;
    }

    if (user.role === 'seeker') {
      const { skills, experience, education, bio, contactPhone } = req.body;
      user.seekerProfile = {
        skills: Array.isArray(skills) ? skills : (skills ? skills.split(',').map(s => s.trim()) : user.seekerProfile.skills),
        experience: experience !== undefined ? experience : user.seekerProfile.experience,
        education: education !== undefined ? education : user.seekerProfile.education,
        bio: bio !== undefined ? bio : user.seekerProfile.bio,
        contactPhone: contactPhone !== undefined ? contactPhone : user.seekerProfile.contactPhone,
        resumeUrl: req.body.resumeUrl !== undefined ? req.body.resumeUrl : user.seekerProfile.resumeUrl,
        resumeName: req.body.resumeName !== undefined ? req.body.resumeName : user.seekerProfile.resumeName
      };
    } else if (user.role === 'employer') {
      const { companyName, companyWebsite, companyBio, companyLocation, contactPhone } = req.body;
      user.employerProfile = {
        companyName: companyName !== undefined ? companyName : user.employerProfile.companyName,
        companyWebsite: companyWebsite !== undefined ? companyWebsite : user.employerProfile.companyWebsite,
        companyBio: companyBio !== undefined ? companyBio : user.employerProfile.companyBio,
        companyLocation: companyLocation !== undefined ? companyLocation : user.employerProfile.companyLocation,
        contactPhone: contactPhone !== undefined ? contactPhone : user.employerProfile.contactPhone
      };
    }

    const updatedUser = await user.save();
    // Return sanitized user object
    const returnedUser = await User.findById(updatedUser._id).select('-password');
    res.json(returnedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Upload user resume
// @route   POST /api/auth/resume
// @access  Private (seeker only)
router.post('/resume', protect, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'seeker') {
      return res.status(403).json({ message: 'Only job seekers can upload resumes' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    user.seekerProfile.resumeUrl = fileUrl;
    user.seekerProfile.resumeName = req.file.originalname;

    await user.save();
    res.json({
      message: 'Resume uploaded successfully',
      resumeUrl: fileUrl,
      resumeName: req.file.originalname
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
