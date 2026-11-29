import type { ComponentProps } from 'react';

import { Ionicons } from '@expo/vector-icons';

import type { Course } from '@/types';

export type CourseIconName = ComponentProps<typeof Ionicons>['name'];

const COURSE_ICONS: Record<string, CourseIconName> = {
  pemweb: 'globe-outline',
  'lab-pemweb': 'terminal-outline',
  basisdata: 'server-outline',
  'lab-basisdata': 'albums-outline',
  algoritma: 'git-network-outline',
  bing: 'language-outline',
};

const KEYWORD_ICONS: Array<{ pattern: RegExp; icon: CourseIconName }> = [
  { pattern: /web|internet|html|css|javascript|frontend|backend/i, icon: 'globe-outline' },
  { pattern: /basis ?data|database|sql/i, icon: 'server-outline' },
  { pattern: /algoritma|struktur data|pemrograman|mobile|aplikasi/i, icon: 'git-network-outline' },
  { pattern: /inggris|english|bahasa|linguistik|mandarin|jepang/i, icon: 'language-outline' },
  { pattern: /matematika|kalkulus|statistik|numerik|biostatistika/i, icon: 'calculator-outline' },
  { pattern: /jaringan|network|komunikasi data/i, icon: 'wifi-outline' },
  { pattern: /desain|design|ui|ux|multimedia|grafis|3d|extended reality/i, icon: 'color-palette-outline' },
  { pattern: /manajemen|bisnis|ekonomi|kewirausahaan|real estate|logistik/i, icon: 'briefcase-outline' },
  { pattern: /fisika|kimia|biologi|tumbuhan|hewan|ekologi|sains/i, icon: 'leaf-outline' },
  { pattern: /sistem|arsitektur|hardware|komputer|informatika/i, icon: 'hardware-chip-outline' },
  { pattern: /hukum|pidana|perdata|sengketa|kontrak|hak/i, icon: 'document-text-outline' },
  { pattern: /sipil|jalan|jembatan|struktur|pondasi|perkerasan|air|tarif/i, icon: 'construct-outline' },
  { pattern: /elektro|rangkaian|elektronika|motor|grid|instrumentasi/i, icon: 'flash-outline' },
  { pattern: /gizi|makanan|nutrisi|penilaian status/i, icon: 'nutrition-outline' },
  { pattern: /kedokteran|klinik|biomedik|anatomi|fisiologi|radiologi|bedah/i, icon: 'medical-outline' },
  { pattern: /pariwisata|hotel|kuliner|pastry|konvensi/i, icon: 'restaurant-outline' },
  { pattern: /machine learning|kecerdasan buatan|artificial intelligence|data science/i, icon: 'code-slash-outline' },
  { pattern: /pendidikan|teaching|edtech| ELT /i, icon: 'school-outline' },
];

export function courseIcon(course: Pick<Course, 'id' | 'name' | 'isLab'>): CourseIconName {
  const byId = COURSE_ICONS[course.id];
  if (byId) return byId;
  const byKeyword = KEYWORD_ICONS.find(({ pattern }) => pattern.test(course.name));
  if (byKeyword) return byKeyword.icon;
  return course.isLab ? 'flask-outline' : 'book-outline';
}
