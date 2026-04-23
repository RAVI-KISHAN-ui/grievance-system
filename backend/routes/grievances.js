const express = require('express');
const router = express.Router();
const Grievance = require('../models/Grievance');
const auth = require('../middleware/auth');

// POST /api/grievances
router.post('/grievances', auth, async (req, res) => {
  try {
    const g = new Grievance({ ...req.body, student: req.student.id });
    await g.save();
    res.json(g);
  } catch { res.status(500).json({ msg: 'Server error' }); }
});

// GET /api/grievances (with search)
router.get('/grievances', auth, async (req, res) => {
  try {
    const filter = { student: req.student.id };
    if (req.query.title)
      filter.title = { $regex: req.query.title, $options: 'i' };
    const grievances = await Grievance.find(filter);
    res.json(grievances);
  } catch { res.status(500).json({ msg: 'Server error' }); }
});

// GET /api/grievances/:id
router.get('/grievances/:id', auth, async (req, res) => {
  try {
    const g = await Grievance.findById(req.params.id);
    if (!g) return res.status(404).json({ msg: 'Not found' });
    res.json(g);
  } catch { res.status(500).json({ msg: 'Server error' }); }
});

// PUT /api/grievances/:id
router.put('/grievances/:id', auth, async (req, res) => {
  try {
    const g = await Grievance.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(g);
  } catch { res.status(500).json({ msg: 'Server error' }); }
});

// DELETE /api/grievances/:id
router.delete('/grievances/:id', auth, async (req, res) => {
  try {
    await Grievance.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Deleted' });
  } catch { res.status(500).json({ msg: 'Server error' }); }
});

module.exports = router;