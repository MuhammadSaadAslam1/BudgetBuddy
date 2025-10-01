import type { NextApiRequest, NextApiResponse } from 'next';
import { findUserByEmail, createUser } from '@/utils/db';
import { hashPassword, generateToken } from '@/utils/auth';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const existingUser = findUserByEmail(email);
  if (existingUser) {
    return res.status(409).json({ error: 'User already exists' });
  }

  const hashedPassword = hashPassword(password);
  const user = createUser(email, hashedPassword);
  const token = generateToken(user.id);

  res.status(201).json({
    userId: user.id,
    email: user.email,
    token,
  });
}
