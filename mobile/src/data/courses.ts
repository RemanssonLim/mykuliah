import type { Course } from '@/types';

export const COURSES: Course[] = [
  {
    id: 'pemweb',
    name: 'Pemrograman Web',
    short: 'PW',
    lecturer: 'Budi Santoso',
    room: 'R. 301',
    day: 'Senin',
    time: '10.00–11.40',
    color: '#46515D',
    softColor: '#F0F2F4',
  },
  {
    id: 'lab-pemweb',
    name: 'Lab. Pemrograman Web',
    short: 'LPW',
    lecturer: 'Budi Santoso',
    room: 'Lab. R-204',
    day: 'Rabu',
    time: '08.00–09.40',
    color: '#65786A',
    softColor: '#EFF3EF',
  },
  {
    id: 'basisdata',
    name: 'Basis Data',
    short: 'BD',
    lecturer: 'Siti Nurhaliza',
    room: 'R. 203',
    day: 'Kamis',
    time: '13.00–14.40',
    color: '#8A7047',
    softColor: '#F4F0E8',
  },
  {
    id: 'lab-basisdata',
    name: 'Lab. Basis Data',
    short: 'LBD',
    lecturer: 'Siti Nurhaliza',
    room: 'Lab. R-205',
    day: 'Jumat',
    time: '10.00–11.40',
    color: '#586F87',
    softColor: '#EFF2F5',
  },
  {
    id: 'algoritma',
    name: 'Algoritma & Struktur Data',
    short: 'ASD',
    lecturer: 'Andi Pratama',
    room: 'R. 302',
    day: 'Selasa',
    time: '08.00–09.40',
    color: '#705F70',
    softColor: '#F3F0F3',
  },
  {
    id: 'bing',
    name: 'Bahasa Inggris',
    short: 'BI',
    lecturer: 'Maria Chen',
    room: 'R. 105',
    day: 'Rabu',
    time: '13.00–14.40',
    color: '#68717B',
    softColor: '#F1F2F4',
  },
];

export const COURSE_MAP = Object.fromEntries(COURSES.map((course) => [course.id, course])) as Record<
  string,
  Course
>;

export function getCourse(courseId: string): Course {
  return COURSE_MAP[courseId] ?? COURSES[0];
}
