const express = require('express');
const router = express.Router();
const {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord
} = require('../controllers/record.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');
const { validate } = require('../validations/auth.validation'); // Reuse validate wrapper
const { recordSchema } = require('../validations/record.validation');

// Require authentication for all record routes
router.use(protect);

// GET routes available to Analyst & Admin
router.get('/', authorizeRoles('Analyst', 'Admin'), getRecords);
router.get('/:id', authorizeRoles('Analyst', 'Admin'), getRecordById);

// POST, PUT, DELETE exclusively for Admin
router.post('/', authorizeRoles('Admin'), validate(recordSchema), createRecord);
router.put('/:id', authorizeRoles('Admin'), updateRecord); // Should use partial validation here, kept simple for now
router.delete('/:id', authorizeRoles('Admin'), deleteRecord);

module.exports = router;
