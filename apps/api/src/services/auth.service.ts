import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { env } from '../config.js';
import { db } from '../db/index.js';
import { users, customers, companies } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import type { RegisterInput, LoginInput } from '@carpenters-ranking/shared';

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'customer' | 'company' | 'admin';
}

export class AuthService {
  /**
   * Hash password using Argon2id
   */
  async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1,
    });
  }

  /**
   * Verify password against hash
   */
  async verifyPassword(hash: string, password: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }

  /**
   * Generate access token (short-lived)
   */
  generateAccessToken(payload: JWTPayload): string {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    });
  }

  /**
   * Generate refresh token (long-lived)
   */
  generateRefreshToken(payload: JWTPayload): string {
    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    });
  }

  /**
   * Verify access token
   */
  verifyAccessToken(token: string): JWTPayload {
    return jwt.verify(token, env.JWT_ACCESS_SECRET) as JWTPayload;
  }

  /**
   * Verify refresh token
   */
  verifyRefreshToken(token: string): JWTPayload {
    return jwt.verify(token, env.JWT_REFRESH_SECRET) as JWTPayload;
  }

  /**
   * Register new user
   */
  async register(input: RegisterInput) {
    const {
      email,
      password,
      role,
      firstName,
      lastName,
      companyName,
      address,
      city,
      zipCode,
      phone,
      description,
    } = input;

    // Check if user already exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const passwordHash = await this.hashPassword(password);

    // Create user in transaction
    const result = await db.transaction(async tx => {
      // Insert user
      const [user] = await tx
        .insert(users)
        .values({
          email,
          passwordHash,
          role,
        })
        .returning();

      // Create role-specific profile
      if (role === 'customer') {
        await tx.insert(customers).values({
          userId: user.id,
          firstName: firstName || null,
          lastName: lastName || null,
          phone: phone || null,
        });
      } else if (role === 'company') {
        await tx.insert(companies).values({
          userId: user.id,
          name: companyName!,
          address: address || null,
          city: city || null,
          zipCode: zipCode || null,
          phone: phone || null,
          description: description || null,
        });
      }

      return user;
    });

    return result;
  }

  /**
   * Login user
   */
  async login(input: LoginInput) {
    const { email, password } = input;

    // Find user
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isValid = await this.verifyPassword(user.passwordHash, password);

    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    // Generate tokens
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as 'customer' | 'company' | 'admin',
    };

    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string) {
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
      with: {
        customer: true,
        company: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      customer: user.customer || undefined,
      company: user.company || undefined,
    };
  }
}

export const authService = new AuthService();
