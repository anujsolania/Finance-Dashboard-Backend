const { z } = require('zod');

const recordSchema = z.object({
  body: z.object({
    amount: z.number({ required_error: 'Amount is required' }).positive('Amount must be positive'),
    type: z.enum(['Income', 'Expense'], { required_error: 'Type must be Income or Expense' }),
    category: z.string({ required_error: 'Category is required' }),
    date: z.string().optional().refine((val) => !val || !isNaN(Date.parse(val)), { message: "Invalid date format" }),
    description: z.string().optional()
  }),
});

module.exports = { recordSchema };
