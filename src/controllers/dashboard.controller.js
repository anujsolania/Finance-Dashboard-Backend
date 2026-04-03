const Record = require('../models/record.model');

// @desc    Get total summary (Income, Expense, Net Balance)
// @route   GET /api/dashboard/summary
// @access  Private (Viewer, Analyst, Admin)
const getDashboardSummary = async (req, res, next) => {
  try {
    const summary = await Record.aggregate([
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);

    let totalIncome = 0;
    let totalExpense = 0;

    summary.forEach(item => {
      if (item._id === 'Income') totalIncome = item.total;
      if (item._id === 'Expense') totalExpense = item.total;
    });

    res.json({
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get totals by category
// @route   GET /api/dashboard/category-totals
// @access  Private (Viewer, Analyst, Admin)
const getDashboardCategoryTotals = async (req, res, next) => {
  try {
    const { type } = req.query; // optional filter by type (Income | Expense)

    const matchStage = {};
    if (type) matchStage.type = type;

    const categoryTotals = await Record.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amount' }
        }
      },
      {
        $project: {
          _id: 0,
          type: '$_id.type',
          category: '$_id.category',
          total: 1
        }
      },
      { $sort: { total: -1 } }
    ]);

    res.json(categoryTotals);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardSummary,
  getDashboardCategoryTotals
};
