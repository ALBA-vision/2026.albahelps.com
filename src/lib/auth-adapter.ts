import { Adapter, AdapterUser, AdapterAccount, AdapterSession } from 'next-auth/adapters';
import { pool } from './db';

export function PostgresAdapter(): Adapter {
  const schema = process.env.DATABASE_SCHEMA || '2026';
  
  return {
    async createUser(user) {
      const result = await pool.query(
        `INSERT INTO "${schema}".users (email, name, image, email_verified)
         VALUES ($1, $2, $3, $4)
         RETURNING id, email, name, image, email_verified as "emailVerified", credits, created_at`,
        [user.email, user.name, user.image, user.emailVerified]
      );
      return result.rows[0] as AdapterUser;
    },

    async getUser(id) {
      const result = await pool.query(
        `SELECT id, email, name, image, email_verified as "emailVerified", credits
         FROM "${schema}".users WHERE id = $1`,
        [id]
      );
      return result.rows[0] as AdapterUser | null;
    },

    async getUserByEmail(email) {
      const result = await pool.query(
        `SELECT id, email, name, image, email_verified as "emailVerified", credits
         FROM "${schema}".users WHERE email = $1`,
        [email]
      );
      return result.rows[0] as AdapterUser | null;
    },

    async getUserByAccount({ providerAccountId, provider }) {
      const result = await pool.query(
        `SELECT u.id, u.email, u.name, u.image, u.email_verified as "emailVerified", u.credits
         FROM "${schema}".users u
         JOIN "${schema}".accounts a ON u.id = a.user_id
         WHERE a.provider = $1 AND a.provider_account_id = $2`,
        [provider, providerAccountId]
      );
      return result.rows[0] as AdapterUser | null;
    },

    async updateUser(user) {
      const result = await pool.query(
        `UPDATE "${schema}".users
         SET name = COALESCE($2, name),
             email = COALESCE($3, email),
             image = COALESCE($4, image),
             email_verified = COALESCE($5, email_verified),
             updated_at = NOW()
         WHERE id = $1
         RETURNING id, email, name, image, email_verified as "emailVerified", credits`,
        [user.id, user.name, user.email, user.image, user.emailVerified]
      );
      return result.rows[0] as AdapterUser;
    },

    async deleteUser(userId) {
      // alba_app role cannot delete - this will fail intentionally
      // Deletions should go through Database Dave if ever needed
      throw new Error('Delete not permitted via app role');
    },

    async linkAccount(account) {
      await pool.query(
        `INSERT INTO "${schema}".accounts 
         (user_id, type, provider, provider_account_id, refresh_token, access_token, expires_at, token_type, scope, id_token, session_state)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          account.userId,
          account.type,
          account.provider,
          account.providerAccountId,
          account.refresh_token,
          account.access_token,
          account.expires_at,
          account.token_type,
          account.scope,
          account.id_token,
          account.session_state,
        ]
      );
      return account as AdapterAccount;
    },

    async unlinkAccount({ providerAccountId, provider }) {
      throw new Error('Delete not permitted via app role');
    },

    async createSession(session) {
      const result = await pool.query(
        `INSERT INTO "${schema}".sessions (user_id, session_token, expires)
         VALUES ($1, $2, $3)
         RETURNING id, user_id as "userId", session_token as "sessionToken", expires`,
        [session.userId, session.sessionToken, session.expires]
      );
      return result.rows[0] as AdapterSession;
    },

    async getSessionAndUser(sessionToken) {
      const result = await pool.query(
        `SELECT 
           s.id as session_id,
           s.user_id as "userId",
           s.session_token as "sessionToken",
           s.expires,
           u.id,
           u.email,
           u.name,
           u.image,
           u.email_verified as "emailVerified",
           u.credits
         FROM "${schema}".sessions s
         JOIN "${schema}".users u ON s.user_id = u.id
         WHERE s.session_token = $1`,
        [sessionToken]
      );
      
      if (!result.rows[0]) return null;
      
      const row = result.rows[0];
      return {
        session: {
          userId: row.userId,
          sessionToken: row.sessionToken,
          expires: row.expires,
        },
        user: {
          id: row.id,
          email: row.email,
          name: row.name,
          image: row.image,
          emailVerified: row.emailVerified,
          credits: row.credits,
        },
      };
    },

    async updateSession(session) {
      const result = await pool.query(
        `UPDATE "${schema}".sessions
         SET expires = COALESCE($2, expires)
         WHERE session_token = $1
         RETURNING user_id as "userId", session_token as "sessionToken", expires`,
        [session.sessionToken, session.expires]
      );
      return result.rows[0] as AdapterSession;
    },

    async deleteSession(sessionToken) {
      throw new Error('Delete not permitted via app role');
    },

    async createVerificationToken(token) {
      const result = await pool.query(
        `INSERT INTO "${schema}".verification_tokens (identifier, token, expires)
         VALUES ($1, $2, $3)
         RETURNING identifier, token, expires`,
        [token.identifier, token.token, token.expires]
      );
      return result.rows[0];
    },

    async useVerificationToken({ identifier, token }) {
      // Can't delete, so just select
      const result = await pool.query(
        `SELECT identifier, token, expires
         FROM "${schema}".verification_tokens
         WHERE identifier = $1 AND token = $2`,
        [identifier, token]
      );
      return result.rows[0] || null;
    },
  };
}



