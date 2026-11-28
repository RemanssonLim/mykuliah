import { extname, basename } from 'node:path';
import type { Express } from 'express';
import { badRequest } from './errors';
import { config } from '../config';

/** MIME umum untuk keperluan pratinjau/unduhan. Ekstensi lain tetap diterima. */
export const MIME_BY_EXT: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  txt: 'text/plain',
  csv: 'text/csv',
  json: 'application/json',
  xml: 'application/xml',
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  md: 'text/markdown',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  zip: 'application/zip',
  rar: 'application/vnd.rar',
  '7z': 'application/x-7z-compressed',
  tar: 'application/x-tar',
  gz: 'application/gzip',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
  deb: 'application/vnd.debian.binary-package',
};

export function getExtension(fileName: string): string {
  return extname(fileName).replace(/^\./, '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24);
}

export function sanitizeFileName(fileName: string): string {
  return basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 180);
}

export function mimeForExtension(ext: string | null | undefined): string {
  if (!ext) return 'application/octet-stream';
  return MIME_BY_EXT[ext.toLowerCase()] ?? 'application/octet-stream';
}

/** Semua format diterima; hanya ukuran dan nama file yang divalidasi. */
export function validateUploadedFile(file: Express.Multer.File): string {
  if (file.size <= 0) throw badRequest('Berkas tidak boleh kosong.');
  if (file.size > config.maxFileSizeBytes) {
    throw badRequest(`Ukuran berkas maksimal ${Math.round(config.maxFileSizeBytes / 1024 / 1024)} MB.`);
  }
  const ext = getExtension(file.originalname);
  return ext || 'bin';
}

export function generateStoredName(taskId: number, studentId: number, ext: string): string {
  return `task${taskId}_student${studentId}_${Date.now()}.${ext || 'bin'}`;
}

export function isValidSubmissionUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length === 0 || value.length > 500) return false;
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && Boolean(url.hostname);
  } catch {
    return false;
  }
}
