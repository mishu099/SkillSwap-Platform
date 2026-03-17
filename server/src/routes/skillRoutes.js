import express from 'express';
import {
  getSkills,
  getCategories,
  createSkill,
  addSkillToTeach,
  removeSkillToTeach,
  updateSkillToTeach,
  addSkillToLearn,
  removeSkillToLearn,
  updateSkillToLearn
} from '../controllers/skillController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route   GET /api/skills
 * @desc    Get all skills with pagination and search
 * @access  Public
 */
router.get('/', getSkills);

/**
 * @route   GET /api/skills/categories
 * @desc    Get skill categories
 * @access  Public
 */
router.get('/categories', getCategories);

/**
 * @route   POST /api/skills
 * @desc    Create new skill
 * @access  Private
 */
router.post('/', authenticate, createSkill);

/**
 * @route   POST /api/users/skills/teach
 * @desc    Add skill to teaching list
 * @access  Private
 */
router.post('/users/teach', authenticate, addSkillToTeach);

/**
 * @route   DELETE /api/users/skills/teach/:skillId
 * @desc    Remove skill from teaching list
 * @access  Private
 */
router.delete('/users/teach/:skillId', authenticate, removeSkillToTeach);

/**
 * @route   PUT /api/users/skills/teach/:skillId
 * @desc    Update skill in teaching list
 * @access  Private
 */
router.put('/users/teach/:skillId', authenticate, updateSkillToTeach);

/**
 * @route   POST /api/users/skills/learn
 * @desc    Add skill to learning list
 * @access  Private
 */
router.post('/users/learn', authenticate, addSkillToLearn);

/**
 * @route   DELETE /api/users/skills/learn/:skillId
 * @desc    Remove skill from learning list
 * @access  Private
 */
router.delete('/users/learn/:skillId', authenticate, removeSkillToLearn);

/**
 * @route   PUT /api/users/skills/learn/:skillId
 * @desc    Update skill in learning list
 * @access  Private
 */
router.put('/users/learn/:skillId', authenticate, updateSkillToLearn);

export default router;
