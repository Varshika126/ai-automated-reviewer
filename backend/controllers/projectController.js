const Project = require('../models/Project');
const CodeReview = require('../models/CodeReview');

// @desc    Create project
// @route   POST /api/projects
const createProject = async (req, res) => {
  try {
    const { name, description, tags } = req.body;
    if (!name) return res.status(400).json({ error: 'Project name is required' });

    const project = await Project.create({
      user: req.user._id,
      name,
      description: description || '',
      tags: tags || []
    });

    res.status(201).json({ success: true, project });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create project' });
  }
};

// @desc    Get all projects
// @route   GET /api/projects
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ success: true, projects });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
const getProject = async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, user: req.user._id });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const reviews = await CodeReview.find({
      _id: { $in: project.files.map(f => f.reviewId).filter(Boolean) }
    }).select('-originalCode -optimizedCode');

    res.json({ success: true, project, reviews });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch project' });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
const updateProject = async (req, res) => {
  try {
    const { name, description, tags, isBookmarked, status } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (typeof description !== 'undefined') updates.description = description;
    if (tags) updates.tags = tags;
    if (typeof isBookmarked !== 'undefined') updates.isBookmarked = isBookmarked;
    if (status) updates.status = status;

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updates,
      { new: true }
    );

    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json({ success: true, project });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update project' });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json({ success: true, message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete project' });
  }
};

module.exports = { createProject, getProjects, getProject, updateProject, deleteProject };
