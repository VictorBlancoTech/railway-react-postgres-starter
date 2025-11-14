import bcrypt from 'bcryptjs';
import { query } from './postgres';

// User type definition
export interface User {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  role: 'user' | 'admin';
  subscription_tier: 'free' | 'pro' | 'enterprise';
  subscription_status: 'active' | 'inactive' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

// Session type definition
export interface Session {
  id: string;
  user_id: number;
  token: string;
  expires_at: Date;
  created_at: Date;
}

// Create users table
export async function createUsersTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'user',
      subscription_tier VARCHAR(50) DEFAULT 'free',
      subscription_status VARCHAR(50) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

// Create sessions table
export async function createSessionsTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS sessions (
      id VARCHAR(255) PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      token VARCHAR(500) NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

// Create todos table with user relationship
export async function createTodosTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS todos (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      completed BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

// Initialize all tables
export async function initializeDatabase() {
  await createUsersTable();
  await createSessionsTable();
  await createTodosTable();
  
  // Create admin user if no users exist
  const existingUsers = await query('SELECT COUNT(*) as count FROM users');
  if (existingUsers.rows[0].count === '0') {
    const adminPassword = await bcrypt.hash('admin123', 10);
    
    await query(`
      INSERT INTO users (email, password_hash, name, role, subscription_tier)
      VALUES ($1, $2, $3, $4, $5)
    `, ['admin@saas.com', adminPassword, 'Administrador', 'admin', 'enterprise']);
  }
}

// User functions
export async function createUser(email: string, password: string, name: string): Promise<User> {
  const passwordHash = await bcrypt.hash(password, 10);
  
  const result = await query(`
    INSERT INTO users (email, password_hash, name)
    VALUES ($1, $2, $3)
    RETURNING *
  `, [email, passwordHash, name]);
  
  return result.rows[0];
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const result = await query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] || null;
}

export async function getUserById(id: number): Promise<User | null> {
  const result = await query('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows[0] || null;
}

export async function verifyUserPassword(email: string, password: string): Promise<User | null> {
  const user = await getUserByEmail(email);
  if (!user) return null;
  
  const isValid = await bcrypt.compare(password, user.password_hash);
  return isValid ? user : null;
}

// Session functions
export async function createSession(userId: number): Promise<Session> {
  const crypto = await import('crypto');
  const sessionId = crypto.randomUUID();
  const token = crypto.randomBytes(64).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  
  const result = await query(`
    INSERT INTO sessions (id, user_id, token, expires_at)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `, [sessionId, userId, token, expiresAt]);
  
  return result.rows[0];
}

export async function getSessionByToken(token: string): Promise<Session | null> {
  const result = await query(`
    SELECT * FROM sessions WHERE token = $1 AND expires_at > CURRENT_TIMESTAMP
  `, [token]);
  return result.rows[0] || null;
}

export async function deleteSession(token: string): Promise<void> {
  await query('DELETE FROM sessions WHERE token = $1', [token]);
}

// Todo functions with user filtering
export async function getUserTodos(userId: number): Promise<any[]> {
  const result = await query(`
    SELECT * FROM todos 
    WHERE user_id = $1
    ORDER BY created_at DESC
  `, [userId]);
  return result.rows;
}

export async function createUserTodo(userId: number, title: string): Promise<any> {
  const result = await query(`
    INSERT INTO todos (user_id, title)
    VALUES ($1, $2)
    RETURNING *
  `, [userId, title]);
  return result.rows[0];
}

export async function getUserStats(userId: number): Promise<any> {
  const result = await query(`
    SELECT 
      COUNT(*)::int as total,
      COUNT(*) FILTER (WHERE completed = true)::int as completed,
      COUNT(*) FILTER (WHERE completed = false)::int as pending
    FROM todos
    WHERE user_id = $1
  `, [userId]);
  
  const stats = result.rows[0];
  return {
    total: Number(stats.total),
    completed: Number(stats.completed),
    pending: Number(stats.pending)
  };
}

export async function getAllUsers(): Promise<User[]> {
  const result = await query(`
    SELECT id, email, name, role, subscription_tier, subscription_status, created_at, updated_at
    FROM users
    ORDER BY created_at DESC
  `);
  return result.rows;
}

export async function updateUserSubscription(userId: number, tier: string, status: string): Promise<User | null> {
  const result = await query(`
    UPDATE users 
    SET subscription_tier = $1, subscription_status = $2, updated_at = CURRENT_TIMESTAMP
    WHERE id = $3
    RETURNING *
  `, [tier, status, userId]);
  return result.rows[0] || null;
}