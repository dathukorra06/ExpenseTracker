const express  = require('express');
const router   = express.Router();
const Expense  = require('../models/Expense');
const { protect } = require('../middleware/auth');

// ─── Helper ───────────────────────────────────────────────────
const validateExpense = ({ amount, category, date }) => {
  if (amount === undefined || amount === null || isNaN(Number(amount)))
    return 'Amount is required and must be a number';
  if (Number(amount) <= 0)
    return 'Amount must be greater than 0';
  if (!category || !category.trim())
    return 'Category is required';
  if (date && isNaN(new Date(date).getTime()))
    return 'Invalid date format';
  return null;
};

// ─── GET all expenses ─────────────────────────────────────────
// GET /api/expenses
router.get('/', protect, async (req, res, next) => {
  try {
    // Support optional category filter and date range via query params
    const filter = { user: req.user._id };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.from || req.query.to) {
      filter.date = {};
      if (req.query.from) filter.date.$gte = new Date(req.query.from);
      if (req.query.to)   filter.date.$lte = new Date(req.query.to);
    }

    const expenses = await Expense.find(filter).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    next(error);
  }
});

// ─── GET expense summary by category ─────────────────────────
// GET /api/expenses/summary
router.get('/summary', protect, async (req, res, next) => {
  try {
    const summary = await Expense.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id:   '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);
    res.json(summary);
  } catch (error) {
    next(error);
  }
});

// ─── POST create expense ──────────────────────────────────────
// POST /api/expenses
router.post('/', protect, async (req, res, next) => {
  try {
    const { amount, category, date, note } = req.body;

    const validationError = validateExpense({ amount, category, date });
    if (validationError) return res.status(400).json({ message: validationError });

    const expense = await Expense.create({
      user:     req.user._id,
      amount:   Number(amount),
      category: category.trim(),
      date:     date ? new Date(date) : new Date(),
      note:     note ? note.trim() : '',
    });

    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
});

// ─── PUT update expense ───────────────────────────────────────
// PUT /api/expenses/:id
router.put('/:id', protect, async (req, res, next) => {
  try {
    const { amount, category, date, note } = req.body;

    const validationError = validateExpense({ amount, category, date });
    if (validationError) return res.status(400).json({ message: validationError });

    const expense = await Expense.findById(req.params.id);

    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this expense' });
    }

    expense.amount   = Number(amount);
    expense.category = category.trim();
    expense.date     = date ? new Date(date) : expense.date;
    expense.note     = note !== undefined ? note.trim() : expense.note;

    const updated = await expense.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

// ─── CLEAR all expenses ───────────────────────────────────────
// DELETE /api/expenses/clear/all
router.delete('/clear/all', protect, async (req, res, next) => {
  try {
    const result = await Expense.deleteMany({ user: req.user._id });
    res.json({ message: 'All expenses cleared', deletedCount: result.deletedCount });
  } catch (error) {
    next(error);
  }
});

// ─── DELETE expense ───────────────────────────────────────────
// DELETE /api/expenses/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this expense' });
    }

    await expense.deleteOne();
    res.json({ message: 'Expense removed', id: req.params.id });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
