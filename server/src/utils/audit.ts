import { execute } from '../db';
import type { AuthUser } from '../types';

export async function logActivity(user: AuthUser | undefined, message: string, courseId?: number | null): Promise<void> {
  try {
    await execute(
      'INSERT INTO announcements_and_logs (record_type, user_id, course_id, message) VALUES (?, ?, ?, ?)',
      ['activity_log', user?.id ?? null, courseId ?? null, message.slice(0, 4000)],
    );
  } catch (error) {
    // Log gagal tidak boleh menggagalkan operasi utama.
    console.warn('[audit] gagal menulis log:', error);
  }
}
