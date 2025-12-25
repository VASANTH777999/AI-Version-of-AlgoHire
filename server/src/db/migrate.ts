import { readFileSync } from 'fs';
import { join } from 'path';
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL || 'postgresql://algohire:algohire123@localhost:5432/algohire_ai';

export async function runMigrations() {
    const sql = postgres(connectionString);

    try {
        console.log('[Migrations] Running database migrations...');

        // Read and execute migration files in order
        const migration1 = readFileSync(join(__dirname, 'migrations', '001_initial.sql'), 'utf-8');
        await sql.unsafe(migration1);

        const migration2 = readFileSync(join(__dirname, 'migrations', '002_video_processing.sql'), 'utf-8');
        await sql.unsafe(migration2);

        console.log('[Migrations] Database migrations completed successfully');
    } catch (error) {
        console.error('[Migrations] Error running migrations:', error);
        throw error;
    } finally {
        await sql.end();
    }
}
