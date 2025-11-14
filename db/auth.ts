import { sql } from "bun";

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
  await sql`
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
  `;
}

// Create sessions table
export async function createSessionsTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS sessions (
      id VARCHAR(255) PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      token VARCHAR(500) NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
}

// Create todos table with user relationship
export async function createTodosTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS todos (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      completed BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
}

// Initialize all tables
export async function initializeDatabase() {
  await createUsersTable();
  await createSessionsTable();
  await createTodosTable();
  
  // Create admin user if no users exist
  const existingUsers = await sql`SELECT COUNT(*) as count FROM users`;
  if (existingUsers[0].count === 0) {
    const bcrypt = require('bcryptjs');
    const adminPassword = await bcrypt.hash('admin123', 10);
    
    await sql`
      INSERT INTO users (email, password_hash, name, role, subscription_tier)
      VALUES ('admin@saas.com', ${adminPassword}, 'Administrador', 'admin', 'enterprise')
    `;
  }
}

// User functions
export async function createUser(email: string, password: string, name: string): Promise<User> {
  const bcrypt = require('bcryptjs');
  const passwordHash = await bcrypt.hash(password, 10);
  
  const [user] = await sql`
    INSERT INTO users (email, password_hash, name)
    VALUES (${email}, ${passwordHash}, ${name})
    RETURNING *
  `;
  return user;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const [user] = await sql`
    SELECT * FROM users WHERE email = ${email}
  `;
  return user || null;
}

export async function getUserById(id: number): Promise<User | null> {
  const [user] = await sql`
    SELECT * FROM users WHERE id = ${id}
  `;
  return user || null;
}

export async function verifyUserPassword(email: string, password: string): Promise<User | null> {
  const user = await getUserByEmail(email);
  if (!user) return null;
  
  const bcrypt = require('bcryptjs');
  const isValid = await bcrypt.compare(password, user.password_hash);
  return isValid ? user : null;
}

// Session functions
export async function createSession(userId: number): Promise<Session> {
  const crypto = require('crypto');
  const sessionId = crypto.randomUUID();
  const token = crypto.randomBytes(64).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  
  const [session] = await sql`
    INSERT INTO sessions (id, user_id, token, expires_at)
    VALUES (${sessionId}, ${userId}, ${token}, ${expiresAt})
    RETURNING *
  `;
  return session;
}

export async function getSessionByToken(token: string): Promise<Session | null> {
  const [session] = await sql`
    SELECT * FROM sessions WHERE token = ${token} AND expires_at > CURRENT_TIMESTAMP
  `;
  return session || null;
}

export async function deleteSession(token: string): Promise<void> {
  await sql`
    DELETE FROM sessions WHERE token = ${token}
  `;
}

// Todo functions with user filtering
export async function getUserTodos(userId: number): Promise<any[]> {
  return await sql`
    SELECT * FROM todos 
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
  `;
}

export async function createUserTodo(userId: number, title: string): Promise<any> {
  const [todo] = await sql`
    INSERT INTO todos (user_id, title)
    VALUES (${userId}, ${title})
    RETURNING *
  `;
  return todo;
}

export async function getUserStats(userId: number): Promise<any> {
  const [stats] = await sql`
    SELECT 
      COUNT(*)::int as total,
      COUNT(*) FILTER (WHERE completed = true)::int as completed,
      COUNT(*) FILTER (WHERE completed = false)::int as pending
    FROM todos
    WHERE user_id = ${userId}
  `;
  return {
    total: Number(stats.total),
    completed: Number(stats.completed),
    pending: Number(stats.pending)
  };
}

export async function getAllUsers(): Promise<User[]> {
  return await sql`
    SELECT id, email, name, role, subscription_tier, subscription_status, created_at, updated_at
    FROM users
    ORDER BY created_at DESC
  `;
}

export async function updateUserSubscription(userId: number, tier: string, status: string): Promise<User | null> {
  const [user] = await sql`
    UPDATE users 
    SET subscription_tier = ${tier}, subscription_status = ${status}, updated_at = CURRENT_TIMESTAMP
    WHERE id = ${userId}
    RETURNING *
  `;
  return user || null;
}