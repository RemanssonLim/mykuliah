const ALIAS_GROUPS: string[][] = [
  ['magister of law', 'magister hukum', 'magister ilmu hukum', 's2 ilmu hukum', 'master of law'],
  ['magister of management', 'magister manajemen', 's2 manajemen', 'master of management'],
  ['science of law', 'ilmu hukum', 's1 ilmu hukum', 'sarjana hukum'],
  ['management', 'manajemen', 's1 manajemen'],
  ['accounting', 'akuntansi', 's1 akuntansi'],
  ['architecture', 'arsitektur', 's1 arsitektur', 'teknik arsitektur'],
  ['civil engineering', 'teknik sipil', 's1 teknik sipil'],
  ['electrical engineering', 'teknik elektro', 's1 teknik elektro'],
  ['english education', 'pendidikan bahasa inggris', 's1 pendidikan bahasa inggris'],
  ['biology', 'biologi', 's1 biologi'],
  ['nutrition', 'gizi', 'ilmu gizi', 's1 gizi'],
  ['medical', 'kedokteran', 'pendidikan dokter', 's1 kedokteran'],
  ['tourism', 'pariwisata', 's1 pariwisata'],
  ['general education', 'pendidikan umum', 'mata kuliah umum'],
  ['preclinical and clinical', 'preklinik dan klinik', 'pra klinik dan klinik'],
  ['information technology', 'teknologi informasi', 's1 teknologi informasi'],
  ['information systems', 'information system', 'sistem informasi', 's1 sistem informasi'],
  ['computer science', 'ilmu komputer', 'informatika', 'teknik informatika', 's1 informatika'],
  ['archive course', 'mata kuliah arsip', 'arsip'],
  ['miscellaneous', 'lainnya', 'lain lain'],
  ['certification', 'sertifikasi'],
];

function canonical(value: string | null | undefined): string {
  const text = (value ?? '').toLocaleLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();
  if (!text) return '';
  for (const group of ALIAS_GROUPS) if (group.some((alias) => text === alias || text.includes(alias))) return group[0];
  return text;
}

export function matchesMajor(category: string | null | undefined, major: string | null | undefined): boolean {
  const categoryName = canonical(category);
  const majorName = canonical(major);
  if (!categoryName || !majorName) return false;
  return categoryName === majorName;
}
