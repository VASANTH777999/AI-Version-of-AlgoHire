import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';
import * as videoSchema from './video-schema';

const connectionString = process.env.DATABASE_URL || 'postgresql://algohire:algohire123@localhost:5432/algohire_ai';

// Create postgres connection
const client = postgres(connectionString);

// Combine schemas
const combinedSchema = { ...schema, ...videoSchema };

// Create drizzle instance
export const db = drizzle(client, { schema: combinedSchema });

// Export schemas
export * from './schema';
export * from './video-schema';
