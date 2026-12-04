const express = require('express');
const { downloadProjectFile } = require('../controllers/projectController');
const { optionalAuth } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/:id/download', optionalAuth, validateObjectId('id'), downloadProjectFile);

module.exports = router;
