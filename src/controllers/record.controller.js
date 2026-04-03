const Record = require('../models/record.model');

// @desc    Get all records
// @route   GET /api/records
// @access  Private (Analyst, Admin)
const getRecords = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, limit = 50, skip = 0 } = req.query;
    
    // Build query
    let query = {};
    if (type) query.type = type;
    if (category) query.category = category;
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const records = await Record.find(query)
      .populate('createdBy', 'name email status') // Only return necessary user fields
      .sort({ date: -1 })
      .limit(Number(limit))
      .skip(Number(skip));
      
    const total = await Record.countDocuments(query);

    res.json({
      records,
      total,
      limit: Number(limit),
      skip: Number(skip)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single record
// @route   GET /api/records/:id
// @access  Private (Analyst, Admin)
const getRecordById = async (req, res, next) => {
  try {
    const record = await Record.findById(req.params.id).populate('createdBy', 'name email');
    
    if (!record) {
      res.status(404);
      throw new Error('Record not found');
    }

    res.json(record);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a record
// @route   POST /api/records
// @access  Private (Admin Only)
const createRecord = async (req, res, next) => {
  try {
    const { amount, type, category, date, description } = req.body;

    const record = await Record.create({
      amount,
      type,
      category,
      date: date || Date.now(),
      description,
      createdBy: req.user._id
    });

    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a record
// @route   PUT /api/records/:id
// @access  Private (Admin Only)
const updateRecord = async (req, res, next) => {
  try {
    const record = await Record.findById(req.params.id);

    if (!record) {
      res.status(404);
      throw new Error('Record not found');
    }

    const updatedRecord = await Record.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedRecord);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a record
// @route   DELETE /api/records/:id
// @access  Private (Admin Only)
const deleteRecord = async (req, res, next) => {
  try {
    const record = await Record.findById(req.params.id);

    if (!record) {
      res.status(404);
      throw new Error('Record not found');
    }

    await record.deleteOne();
    
    res.json({ message: 'Record removed successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord
};
