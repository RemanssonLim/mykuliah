/**
 * Pencocokan jurusan mahasiswa dengan nama kategori mata kuliah.
 *
 * Nama jurusan di profil dan nama kategori di katalog tidak selalu identik
 * (mis. "Sistem Informasi" vs "Information Technology"), jadi keduanya
 * dinormalkan lalu dipetakan ke satu kelompok alias yang sama.
 */

const ALIAS_GROUPS: string[][] = [
  // Program magister lebih dulu agar "Magister of Management" tidak
  // dianggap sebagai "Management" biasa.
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
  ['information technology', 'teknologi informasi', 'information system', 'information systems', 'sistem informasi', 's1 sistem informasi'],
  ['computer science', 'ilmu komputer', 'informatika', 'teknik informatika', 's1 informatika'],
  ['archive course', 'mata kuliah arsip', 'arsip'],
  ['miscellaneous', 'lainnya', 'lain lain'],
  ['certification', 'sertifikasi'],
];

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const canonical = (value: string | null | undefined): string => {
  const text = normalize(value ?? '');
  if (!text) return '';
  for (const group of ALIAS_GROUPS) {
    if (group.some((alias) => text === alias || text.includes(alias))) return group[0];
  }
  return text;
};

/** True bila kategori mata kuliah berasal dari jurusan mahasiswa. */
export function matchesMajor(
  categoryName: string | null | undefined,
  major: string | null | undefined,
): boolean {
  const category = canonical(categoryName);
  const own = canonical(major);
  return Boolean(category && own && category === own);
}
