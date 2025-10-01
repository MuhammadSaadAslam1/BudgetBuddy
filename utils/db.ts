import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const DB_PATH = path.join(process.cwd(), 'db.json');

export interface User {
  id: string;
  email: string;
  password: string;
}

export interface Transaction {
  id: string;
  userId: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
}

interface Database {
  users: User[];
  transactions: Transaction[];
}

function readDB(): Database {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return { users: [], transactions: [] };
  }
}

function writeDB(data: Database): void {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export function findUserByEmail(email: string): User | undefined {
  const db = readDB();
  return db.users.find((user) => user.email === email);
}

export function createUser(email: string, password: string): User {
  const db = readDB();
  const newUser: User = {
    id: uuidv4(),
    email,
    password,
  };
  db.users.push(newUser);
  writeDB(db);
  return newUser;
}

export function getUserTransactions(userId: string): Transaction[] {
  const db = readDB();
  return db.transactions.filter((transaction) => transaction.userId === userId);
}

export function createTransaction(
  userId: string,
  title: string,
  amount: number,
  type: 'income' | 'expense',
  date: string
): Transaction {
  const db = readDB();
  const newTransaction: Transaction = {
    id: uuidv4(),
    userId,
    title,
    amount,
    type,
    date,
  };
  db.transactions.push(newTransaction);
  writeDB(db);
  return newTransaction;
}

export function deleteTransaction(userId: string, id: string): boolean {
  const db = readDB();
  const index = db.transactions.findIndex(
    (t) => t.id === id && t.userId === userId
  );
  if (index === -1) return false;

  db.transactions.splice(index, 1);
  writeDB(db);
  return true;
}
