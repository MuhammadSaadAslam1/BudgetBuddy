import type { NextApiRequest, NextApiResponse } from 'next';
import { getUserTransactions, createTransaction, deleteTransaction } from '@/utils/db';
import { verifyToken } from '@/utils/auth';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = verifyToken(token);
  if (!userId) {
    return res.status(401).json({ error: 'Invalid token' });
  }

  if (req.method === 'GET') {
    const transactions = getUserTransactions(userId);
    return res.status(200).json(transactions);
  }

  if (req.method === 'POST') {
    const { title, amount, type, date } = req.body;

    if (!title || !amount || !type || !date) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (type !== 'income' && type !== 'expense') {
      return res.status(400).json({ error: 'Type must be income or expense' });
    }

    const transaction = createTransaction(userId, title, Number(amount), type, date);
    return res.status(201).json(transaction);
  }

  // ✅ NEW DELETE METHOD
  if (req.method === 'DELETE') {
    const { id } = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Transaction ID is required' });
    }

    const deleted = deleteTransaction(userId, id);
    if (!deleted) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    return res.status(200).json({ message: 'Transaction deleted successfully' });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
