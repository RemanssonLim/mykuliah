import type { RowDataPacket } from 'mysql2';

export interface AuthUser {
  id: number;
  roleId: number;
  role: string;
  fullName: string;
  nimOrNidn: string | null;
  major: string | null;
  className: string | null;
  semesterCode: string | null;
  needsValidation: boolean;
  email: string;
  phone: string | null;
  permissions: string[];
}

export interface UserRow extends RowDataPacket {
  id: number;
  role_id: number;
  role_name: string;
  full_name: string;
  nim_or_nidn: string | null;
  major: string | null;
  class_name: string | null;
  semester_code: string | null;
  needs_validation: number | boolean;
  email: string;
  phone: string | null;
  status: string;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthUser;
      parsed?: any; // eslint-disable-line @typescript-eslint/no-explicit-any
    }
  }
}
