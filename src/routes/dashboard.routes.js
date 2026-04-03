const express = require('express');
const router = express.Router();
const { getDashboardSummary, getDashboardCategoryTotals } = require('../controllers/dashboard.controller');
const { protect } = require('../middlewares/auth.middleware');
const { authorizeRoles } = require('../middlewares/role.middleware');

// All dashboard features require login, allowed for Viewer, Analyst, and Admin
router.use(protect);
router.use(authorizeRoles('Viewer', 'Analyst', 'Admin'));

router.get('/summary', getDashboardSummary);
router.get('/category-totals', getDashboardCategoryTotals);

module.exports = router;
