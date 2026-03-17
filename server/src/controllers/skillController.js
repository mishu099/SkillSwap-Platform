import Skill from '../models/Skill.js';
import User from '../models/User.js';

/**
 * Get all skills with pagination and search
 * GET /api/skills
 */
export const getSkills = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      search = '',
      category = '',
      sortBy = 'name'
    } = req.query;

    // Build query
    const query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    if (category) {
      query.category = category.toLowerCase();
    }

    // Build sort
    let sort = {};
    if (sortBy === 'popular') {
      sort = { userCount: -1, name: 1 };
    } else {
      sort = { [sortBy]: 1 };
    }

    // Execute query with pagination
    const skills = await Skill.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Skill.countDocuments(query);

    res.status(200).json({
      skills,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get skills error:', error);
    res.status(500).json({
      error: 'Error fetching skills',
      details: error.message
    });
  }
};

/**
 * Get skill categories
 * GET /api/skills/categories
 */
export const getCategories = async (req, res) => {
  try {
    const categories = await Skill.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const formattedCategories = categories.map(cat => ({
      name: cat._id,
      count: cat.count,
      displayName: cat._id.charAt(0).toUpperCase() + cat._id.slice(1)
    }));

    res.status(200).json({
      categories: formattedCategories
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      error: 'Error fetching categories',
      details: error.message
    });
  }
};

/**
 * Create new skill (auto-create if doesn't exist)
 * POST /api/skills
 */
export const createSkill = async (req, res) => {
  try {
    const { name, category, description, tags } = req.body;

    if (!name || !category) {
      return res.status(400).json({
        error: 'Name and category are required'
      });
    }

    // Check if skill already exists
    const existing = await Skill.findOne({ name: name.toLowerCase() });
    if (existing) {
      return res.status(200).json({
        skill: existing,
        message: 'Skill already exists'
      });
    }

    // Create new skill
    const skill = await Skill.create({
      name: name.toLowerCase(),
      category: category.toLowerCase(),
      description,
      tags: tags || []
    });

    res.status(201).json({
      skill,
      message: 'Skill created successfully'
    });
  } catch (error) {
    console.error('Create skill error:', error);
    res.status(500).json({
      error: 'Error creating skill',
      details: error.message
    });
  }
};

/**
 * Add skill to teach
 * POST /api/users/skills/teach
 */
export const addSkillToTeach = async (req, res) => {
  try {
    const userId = req.user.id;
    const { skillId, proficiencyLevel, description, yearsOfExperience } = req.body;

    if (!skillId) {
      return res.status(400).json({
        error: 'Skill ID is required'
      });
    }

    // Verify skill exists
    const skill = await Skill.findById(skillId);
    if (!skill) {
      return res.status(404).json({
        error: 'Skill not found'
      });
    }

    // Check if user already has this skill to teach
    const user = await User.findById(userId);
    const alreadyHas = user.skillsToTeach.some(s => s.skillId.toString() === skillId);

    if (alreadyHas) {
      return res.status(400).json({
        error: 'You already have this skill in your teaching list'
      });
    }

    // Add skill to user's skillsToTeach
    user.skillsToTeach.push({
      skillId,
      proficiencyLevel: proficiencyLevel || 'intermediate',
      description: description || '',
      yearsOfExperience: yearsOfExperience || 0
    });

    await user.save();

    // Increment skill's userCount
    await Skill.findByIdAndUpdate(skillId, { $inc: { userCount: 1 } });

    // Populate and return updated user
    await user.populate('skillsToTeach.skillId', 'name category displayName');
    await user.populate('skillsToLearn.skillId', 'name category displayName');

    res.status(200).json({
      message: 'Skill added to teaching list',
      user
    });
  } catch (error) {
    console.error('Add skill to teach error:', error);
    res.status(500).json({
      error: 'Error adding skill',
      details: error.message
    });
  }
};

/**
 * Remove skill to teach
 * DELETE /api/users/skills/teach/:skillId
 */
export const removeSkillToTeach = async (req, res) => {
  try {
    const userId = req.user.id;
    const { skillId } = req.params;

    const user = await User.findById(userId);

    // Remove skill from array
    user.skillsToTeach = user.skillsToTeach.filter(
      s => s.skillId.toString() !== skillId
    );

    await user.save();

    // Decrement skill's userCount
    await Skill.findByIdAndUpdate(skillId, { $inc: { userCount: -1 } });

    // Populate and return updated user
    await user.populate('skillsToTeach.skillId', 'name category displayName');
    await user.populate('skillsToLearn.skillId', 'name category displayName');

    res.status(200).json({
      message: 'Skill removed from teaching list',
      user
    });
  } catch (error) {
    console.error('Remove skill to teach error:', error);
    res.status(500).json({
      error: 'Error removing skill',
      details: error.message
    });
  }
};

/**
 * Update skill to teach
 * PUT /api/users/skills/teach/:skillId
 */
export const updateSkillToTeach = async (req, res) => {
  try {
    const userId = req.user.id;
    const { skillId } = req.params;
    const { proficiencyLevel, description, yearsOfExperience } = req.body;

    const user = await User.findById(userId);
    const skillIndex = user.skillsToTeach.findIndex(
      s => s.skillId.toString() === skillId
    );

    if (skillIndex === -1) {
      return res.status(404).json({
        error: 'Skill not found in teaching list'
      });
    }

    // Update fields
    if (proficiencyLevel) user.skillsToTeach[skillIndex].proficiencyLevel = proficiencyLevel;
    if (description !== undefined) user.skillsToTeach[skillIndex].description = description;
    if (yearsOfExperience !== undefined) user.skillsToTeach[skillIndex].yearsOfExperience = yearsOfExperience;

    await user.save();

    // Populate and return updated user
    await user.populate('skillsToTeach.skillId', 'name category displayName');
    await user.populate('skillsToLearn.skillId', 'name category displayName');

    res.status(200).json({
      message: 'Skill updated successfully',
      user
    });
  } catch (error) {
    console.error('Update skill to teach error:', error);
    res.status(500).json({
      error: 'Error updating skill',
      details: error.message
    });
  }
};

/**
 * Add skill to learn
 * POST /api/users/skills/learn
 */
export const addSkillToLearn = async (req, res) => {
  try {
    const userId = req.user.id;
    const { skillId, desiredLevel, priority, notes } = req.body;

    if (!skillId) {
      return res.status(400).json({
        error: 'Skill ID is required'
      });
    }

    // Verify skill exists
    const skill = await Skill.findById(skillId);
    if (!skill) {
      return res.status(404).json({
        error: 'Skill not found'
      });
    }

    // Check if user already wants to learn this skill
    const user = await User.findById(userId);
    const alreadyHas = user.skillsToLearn.some(s => s.skillId.toString() === skillId);

    if (alreadyHas) {
      return res.status(400).json({
        error: 'You already have this skill in your learning list'
      });
    }

    // Add skill to user's skillsToLearn
    user.skillsToLearn.push({
      skillId,
      desiredLevel: desiredLevel || 'intermediate',
      priority: priority || 'medium',
      notes: notes || ''
    });

    await user.save();

    // Populate and return updated user
    await user.populate('skillsToTeach.skillId', 'name category displayName');
    await user.populate('skillsToLearn.skillId', 'name category displayName');

    res.status(200).json({
      message: 'Skill added to learning list',
      user
    });
  } catch (error) {
    console.error('Add skill to learn error:', error);
    res.status(500).json({
      error: 'Error adding skill',
      details: error.message
    });
  }
};

/**
 * Remove skill to learn
 * DELETE /api/users/skills/learn/:skillId
 */
export const removeSkillToLearn = async (req, res) => {
  try {
    const userId = req.user.id;
    const { skillId } = req.params;

    const user = await User.findById(userId);

    // Remove skill from array
    user.skillsToLearn = user.skillsToLearn.filter(
      s => s.skillId.toString() !== skillId
    );

    await user.save();

    // Populate and return updated user
    await user.populate('skillsToTeach.skillId', 'name category displayName');
    await user.populate('skillsToLearn.skillId', 'name category displayName');

    res.status(200).json({
      message: 'Skill removed from learning list',
      user
    });
  } catch (error) {
    console.error('Remove skill to learn error:', error);
    res.status(500).json({
      error: 'Error removing skill',
      details: error.message
    });
  }
};

/**
 * Update skill to learn
 * PUT /api/users/skills/learn/:skillId
 */
export const updateSkillToLearn = async (req, res) => {
  try {
    const userId = req.user.id;
    const { skillId } = req.params;
    const { desiredLevel, priority, notes } = req.body;

    const user = await User.findById(userId);
    const skillIndex = user.skillsToLearn.findIndex(
      s => s.skillId.toString() === skillId
    );

    if (skillIndex === -1) {
      return res.status(404).json({
        error: 'Skill not found in learning list'
      });
    }

    // Update fields
    if (desiredLevel) user.skillsToLearn[skillIndex].desiredLevel = desiredLevel;
    if (priority) user.skillsToLearn[skillIndex].priority = priority;
    if (notes !== undefined) user.skillsToLearn[skillIndex].notes = notes;

    await user.save();

    // Populate and return updated user
    await user.populate('skillsToTeach.skillId', 'name category displayName');
    await user.populate('skillsToLearn.skillId', 'name category displayName');

    res.status(200).json({
      message: 'Skill updated successfully',
      user
    });
  } catch (error) {
    console.error('Update skill to learn error:', error);
    res.status(500).json({
      error: 'Error updating skill',
      details: error.message
    });
  }
};
