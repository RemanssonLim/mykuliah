import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { useActivity } from '@/store/ActivityProvider';
import { useAnnouncements } from '@/store/AnnouncementProvider';
import { useCategories } from '@/store/CategoryProvider';
import { useCourseStore } from '@/store/CourseProvider';
import { useProfileStore, type StudentProfile } from '@/store/ProfileProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';
import { courseIcon } from '@/utils/courseIcon';
import { formatDateTime } from '@/utils/date';

type Section = 'users' | 'categories' | 'courses' | 'announcements' | 'activity';
type Deletion = { kind: 'user' | 'category' | 'announcement'; id: string; label: string } | null;
type ProfileDraft = Omit<StudentProfile, 'id'>;
const EMPTY_PROFILE: ProfileDraft = { name: '', role: 'mahasiswa', username: '', password: '', npm: '', major: 'Teknologi Informasi', className: '', semester: '20261', email: '', phone: '', university: 'Universitas Internasional Batam', course: '', gender: 'Laki-laki', address: '' };
const SECTION_ITEMS: { id: Section; label: string; icon: ComponentProps<typeof Ionicons>['name'] }[] = [
  { id: 'users', label: 'Pengguna', icon: 'people-outline' },
  { id: 'categories', label: 'Kategori', icon: 'albums-outline' },
  { id: 'courses', label: 'Mata kuliah', icon: 'book-outline' },
  { id: 'announcements', label: 'Pengumuman', icon: 'megaphone-outline' },
  { id: 'activity', label: 'Aktivitas', icon: 'time-outline' },
];

export default function LocalAdminScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ section?: string }>();
  const { profiles, profile, addProfile, updateProfileById, deleteProfile } = useProfileStore();
  const { courses } = useCourseStore();
  const { tasks } = useTaskStore();
  const { announcements, addAnnouncement, deleteAnnouncement } = useAnnouncements();
  const { categories, addCategory, updateCategory, deleteCategory } = useCategories();
  const { activities } = useActivity();
  const { showToast } = useToast();
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  const [section, setSection] = useState<Section>('users');
  const [profileDraft, setProfileDraft] = useState<ProfileDraft>(EMPTY_PROFILE);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [showUserForm, setShowUserForm] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [categoryArchived, setCategoryArchived] = useState(false);
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [compose, setCompose] = useState(false);
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementBody, setAnnouncementBody] = useState('');
  const [announcementCourse, setAnnouncementCourse] = useState('Umum');
  const [announcementTarget, setAnnouncementTarget] = useState('');
  const [deletion, setDeletion] = useState<Deletion>(null);

  useEffect(() => {
    if (SECTION_ITEMS.some((item) => item.id === params.section)) setSection(params.section as Section);
  }, [params.section]);

  const filteredUsers = useMemo(() => profiles.filter((item) => `${item.name} ${item.npm} ${item.email} ${item.role ?? ''}`.toLowerCase().includes(userSearch.trim().toLowerCase())), [profiles, userSearch]);
  const roleLabel = (role?: StudentProfile['role']) => role === 'admin' ? 'Admin' : role === 'dosen' ? 'Pengajar' : 'Mahasiswa';

  const openUserForm = (item?: StudentProfile) => {
    if (item) {
      const { id: _id, ...values } = item;
      setProfileDraft(values);
      setEditingUser(item.id);
    } else {
      setProfileDraft(EMPTY_PROFILE);
      setEditingUser(null);
    }
    setShowUserForm(true);
  };
  const saveUser = () => {
    if (profileDraft.name.trim().length < 2 || !profileDraft.npm.trim() || !(profileDraft.username ?? '').trim() || !(profileDraft.password ?? '').trim()) { showToast('Nama, NPM/NIDN, nama pengguna, dan kata sandi wajib diisi.', 'error'); return; }
    const username = (profileDraft.username ?? '').trim().toLocaleLowerCase();
    if (profiles.some((item) => item.id !== editingUser && (item.username ?? item.npm).trim().toLocaleLowerCase() === username)) { showToast('Nama pengguna sudah dipakai. Gunakan nama lain.', 'error'); return; }
    if (editingUser) updateProfileById(editingUser, { ...profileDraft, name: profileDraft.name.trim(), npm: profileDraft.npm.trim(), username: profileDraft.username?.trim(), password: profileDraft.password?.trim(), email: profileDraft.email.trim(), phone: profileDraft.phone.trim(), address: profileDraft.address.trim() });
    else addProfile({ ...profileDraft, name: profileDraft.name.trim(), npm: profileDraft.npm.trim(), username: profileDraft.username?.trim(), password: profileDraft.password?.trim(), email: profileDraft.email.trim(), phone: profileDraft.phone.trim(), address: profileDraft.address.trim() });
    setShowUserForm(false); setEditingUser(null); setProfileDraft(EMPTY_PROFILE);
    showToast(editingUser ? 'Data pengguna diperbarui.' : 'Pengguna ditambahkan ke perangkat.', 'success');
  };
  const saveCategory = () => {
    if (categoryName.trim().length < 2) { showToast('Nama kategori minimal 2 karakter.', 'error'); return; }
    if (categories.some((item) => item.id !== editingCategory && item.name.trim().toLocaleLowerCase() === categoryName.trim().toLocaleLowerCase())) { showToast('Jurusan atau kategori itu sudah ada.', 'error'); return; }
    if (editingCategory) updateCategory(editingCategory, categoryName, categoryArchived);
    else addCategory(categoryName, categoryArchived);
    setCategoryName(''); setCategoryArchived(false); setEditingCategory(null);
    showToast('Kategori tersimpan pada perangkat.', 'success');
  };
  const publishAnnouncement = () => {
    if (announcementTitle.trim().length < 3 || announcementBody.trim().length < 3) { showToast('Isi judul dan pesan pengumuman.', 'error'); return; }
    addAnnouncement(announcementTitle, announcementBody, announcementCourse, announcementTarget);
    setAnnouncementTitle(''); setAnnouncementBody(''); setAnnouncementCourse('Umum'); setAnnouncementTarget(''); setCompose(false);
    showToast('Pengumuman diterbitkan di perangkat ini.', 'success');
  };
  const confirmDelete = () => {
    if (!deletion) return;
    if (deletion.kind === 'user') deleteProfile(deletion.id);
    if (deletion.kind === 'category') deleteCategory(deletion.id);
    if (deletion.kind === 'announcement') deleteAnnouncement(deletion.id);
    showToast(`${deletion.label} dihapus dari data lokal.`, 'success');
    setDeletion(null);
  };

  const styles = useMemo(() => StyleSheet.create({
    stats: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: spacing.sm, marginBottom: spacing.md },
    stat: { width: '48.5%', minHeight: 78, justifyContent: 'center', gap: 2 },
    scopeNote: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, backgroundColor: c.primarySoft, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.md },
    scopeText: { flex: 1 },
    tabs: { gap: 7, paddingBottom: spacing.md },
    tab: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingHorizontal: 12, borderRadius: radius.pill, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border },
    tabActive: { backgroundColor: c.primary, borderColor: c.primary },
    section: { marginBottom: spacing.xl },
    sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
    form: { gap: spacing.md, marginBottom: spacing.md },
    roles: { flexDirection: 'row', gap: spacing.sm },
    role: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border, borderRadius: radius.md },
    roleActive: { backgroundColor: c.primary, borderColor: c.primary },
    field: { gap: 5 },
    input: { minHeight: 44, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, color: c.text, backgroundColor: c.surface, fontSize: 13 },
    multiline: { minHeight: 110 },
    genderRow: { flexDirection: 'row', gap: spacing.sm },
    genderChip: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border, borderRadius: radius.md },
    genderChipActive: { borderColor: c.primary, backgroundColor: c.primarySoft },
    pressedSoft: { opacity: 0.72 },
    archiveToggle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    formActions: { flexDirection: 'row', gap: spacing.sm },
    formButton: { flex: 1 },
    userCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
    personIcon: { width: 38, height: 38, borderRadius: radius.pill, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    userCopy: { flex: 1, gap: 2 },
    rowCopy: { flex: 1, minWidth: 0, gap: 3 },
    iconAction: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surfaceAlt },
    itemRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
    usedLabel: { paddingHorizontal: 5 },
    courseMark: { width: 36, height: 36, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
    quickLinks: { gap: spacing.sm, marginTop: spacing.md },
    quickLink: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11, borderBottomWidth: 1, borderColor: c.border },
    announcementCard: { gap: spacing.sm, marginBottom: spacing.sm },
    itemHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    activityRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.sm },
    activityMark: { width: 30, height: 30, borderRadius: radius.pill, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' },
  }), [c]);

  return <AppScreen header={<ScreenHeader title="Administrasi" subtitle="Data aplikasi yang tersimpan di perangkat" onBack={() => router.back()} />}>
    <View style={styles.stats}>
      {[[profiles.length, 'Pengguna'], [categories.length, 'Kategori'], [courses.length, 'Mata kuliah'], [tasks.length, 'Tugas']].map(([value, label]) => <Card key={String(label)} style={styles.stat}><Txt variant="h2">{value}</Txt><Txt variant="tiny" color={c.muted}>{label}</Txt></Card>)}
    </View>
    <View style={styles.scopeNote}><Ionicons name="phone-portrait-outline" size={16} color={c.primary} /><Txt variant="tiny" color={c.textSoft} style={styles.scopeText}>Semua perubahan disimpan di perangkat ini.</Txt></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
      {SECTION_ITEMS.map((item) => <Pressable key={item.id} accessibilityRole="tab" accessibilityState={{ selected: section === item.id }} onPress={() => setSection(item.id)} style={[styles.tab, section === item.id && styles.tabActive]}><Ionicons name={item.icon} size={15} color={section === item.id ? c.white : c.textSoft} /><Txt variant="tiny" color={section === item.id ? c.white : c.textSoft}>{item.label}</Txt></Pressable>)}
    </ScrollView>

    {section === 'users' ? <View style={styles.section}>
      <View style={styles.sectionHead}><View><Txt variant="h3">Data pengguna</Txt><Txt variant="tiny" color={c.muted}>{filteredUsers.length} profil lokal</Txt></View><Button label={showUserForm ? 'Tutup' : 'Tambah'} icon={showUserForm ? 'close-outline' : 'add-outline'} size="sm" onPress={() => showUserForm ? (setShowUserForm(false), setEditingUser(null)) : openUserForm()} /></View>
      <TextInput value={userSearch} onChangeText={setUserSearch} placeholder="Cari nama, NPM, atau email" placeholderTextColor={c.mutedLight} style={styles.input} />
      {showUserForm ? <Card style={styles.form}>
        <Txt variant="bodySemibold">{editingUser ? 'Ubah data pengguna' : 'Tambah pengguna'}</Txt>
        <View style={styles.roles}>{(['mahasiswa', 'dosen'] as const).map((role) => <Pressable key={role} onPress={() => setProfileDraft((value) => ({ ...value, role }))} style={[styles.role, profileDraft.role === role && styles.roleActive]}><Txt variant="captionMedium" color={profileDraft.role === role ? c.white : c.textSoft}>{roleLabel(role)}</Txt></Pressable>)}</View>
        {([["name", "Nama lengkap"], ["username", "Nama pengguna"], ["password", "Kata sandi"], ["npm", "NPM / NIDN"], ["major", "Program studi"], ["className", "Kelas / jabatan"], ["semester", "Semester"], ["email", "Email"], ["phone", "Nomor telepon"]] as const).map(([key, label]) => <View key={key} style={styles.field}><Txt variant="tiny" color={c.muted}>{label}</Txt><TextInput value={profileDraft[key] ?? ''} secureTextEntry={key === 'password'} autoCapitalize={key === 'username' ? 'none' : 'sentences'} onChangeText={(value) => setProfileDraft((current) => ({ ...current, [key]: value }))} placeholder={label} placeholderTextColor={c.mutedLight} style={styles.input} /></View>)}
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Jenis kelamin</Txt><View style={styles.genderRow}>{(['Laki-laki', 'Perempuan'] as const).map((option) => {
          const active = profileDraft.gender === option;
          return <Pressable key={option} accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={`Jenis kelamin ${option}`} onPress={() => setProfileDraft((current) => ({ ...current, gender: option }))} style={({ pressed }) => [styles.genderChip, active && styles.genderChipActive, pressed && styles.pressedSoft]}><Txt variant="captionMedium" color={active ? c.primary : c.textSoft}>{option}</Txt></Pressable>;
        })}</View></View>
        <View style={styles.field}><Txt variant="tiny" color={c.muted}>Alamat</Txt><TextInput value={profileDraft.address} onChangeText={(value) => setProfileDraft((current) => ({ ...current, address: value }))} placeholder="Alamat" placeholderTextColor={c.mutedLight} multiline textAlignVertical="top" style={[styles.input, styles.multiline]} /></View>
        <View style={styles.formActions}><Button label="Batal" variant="secondary" onPress={() => { setShowUserForm(false); setEditingUser(null); }} style={styles.formButton} /><Button label="Simpan" icon="save-outline" onPress={saveUser} style={styles.formButton} /></View>
      </Card> : null}
      {filteredUsers.map((item) => <Card key={item.id} style={styles.userCard}><View style={styles.personIcon}><Ionicons name={item.role === 'dosen' ? 'easel-outline' : item.role === 'admin' ? 'settings-outline' : 'person-outline'} size={18} color={c.primary} /></View><View style={styles.userCopy}><Txt variant="bodySemibold" numberOfLines={1}>{item.name}</Txt><Txt variant="tiny" color={c.muted}>{item.npm} · {roleLabel(item.role)}</Txt><Txt variant="tiny" color={c.muted} numberOfLines={1}>{item.email || item.className}</Txt></View><Pressable accessibilityLabel={`Edit ${item.name}`} onPress={() => openUserForm(item)} style={styles.iconAction}><Ionicons name="create-outline" size={18} color={c.textSoft} /></Pressable>{item.id !== profile.id ? <Pressable accessibilityLabel={`Hapus ${item.name}`} onPress={() => setDeletion({ kind: 'user', id: item.id, label: item.name })} style={styles.iconAction}><Ionicons name="trash-outline" size={18} color={c.danger} /></Pressable> : null}</Card>)}
      {filteredUsers.length === 0 ? <EmptyState title="Tidak ada pengguna" description="Tambahkan profil atau ubah kata pencarian." /> : null}
    </View> : null}

    {section === 'categories' ? <View style={styles.section}>
      <View style={styles.sectionHead}><View><Txt variant="h3">Kategori program studi</Txt><Txt variant="tiny" color={c.muted}>Digunakan untuk mengelompokkan mata kuliah</Txt></View></View>
      <Card style={styles.form}><Txt variant="bodySemibold">{editingCategory ? 'Ubah kategori' : 'Tambah kategori'}</Txt><TextInput value={categoryName} onChangeText={setCategoryName} placeholder="Nama kategori" placeholderTextColor={c.mutedLight} style={styles.input} /><Pressable onPress={() => setCategoryArchived((value) => !value)} style={styles.archiveToggle}><Ionicons name={categoryArchived ? 'checkbox' : 'square-outline'} size={19} color={categoryArchived ? c.primary : c.muted} /><Txt variant="caption" color={c.textSoft}>Arsip / non-prodi</Txt></Pressable><View style={styles.formActions}>{editingCategory ? <Button label="Batal" variant="secondary" onPress={() => { setEditingCategory(null); setCategoryName(''); setCategoryArchived(false); }} style={styles.formButton} /> : null}<Button label={editingCategory ? 'Simpan perubahan' : 'Tambah kategori'} icon="save-outline" onPress={saveCategory} style={styles.formButton} /></View></Card>
      {categories.map((item) => <Card key={item.id} style={styles.itemRow}><View style={styles.rowCopy}><Txt variant="bodySemibold">{item.name}</Txt><Txt variant="tiny" color={c.muted}>{item.archived ? 'Arsip / non-prodi' : 'Program studi'}</Txt></View><Pressable accessibilityLabel={`Ubah ${item.name}`} onPress={() => { setEditingCategory(item.id); setCategoryName(item.name); setCategoryArchived(item.archived); }} style={styles.iconAction}><Ionicons name="create-outline" size={18} color={c.textSoft} /></Pressable>{!courses.some((course) => course.category === item.name) ? <Pressable accessibilityLabel={`Hapus ${item.name}`} onPress={() => setDeletion({ kind: 'category', id: item.id, label: item.name })} style={styles.iconAction}><Ionicons name="trash-outline" size={18} color={c.danger} /></Pressable> : <View style={styles.usedLabel}><Txt variant="tiny" color={c.muted}>Dipakai</Txt></View>}</Card>)}
    </View> : null}

    {section === 'courses' ? <View style={styles.section}>
      <View style={styles.sectionHead}><View><Txt variant="h3">Semua mata kuliah</Txt><Txt variant="tiny" color={c.muted}>{courses.length} kelas tersimpan lokal</Txt></View><Button label="Kelola" icon="create-outline" size="sm" onPress={() => router.push('/course-manage' as Href)} /></View>
      {courses.map((course) => <Card key={course.id} style={styles.itemRow}><View style={[styles.courseMark, { backgroundColor: course.softColor }]}><Ionicons name={courseIcon(course)} size={17} color={course.color} /></View><View style={styles.rowCopy}><Txt variant="bodySemibold" numberOfLines={1}>{course.name}</Txt><Txt variant="tiny" color={c.muted}>{course.category || 'Tanpa kategori'} · Semester {course.semesterCode} · {course.credits} SKS</Txt><Txt variant="tiny" color={c.muted}>{course.lecturer} · {course.day} · {course.time} · {course.room}</Txt></View><Txt variant="tiny" color={c.textSoft}>{course.isLab ? 'Lab.' : course.short}</Txt></Card>)}
      <View style={styles.quickLinks}>{[{ label: 'Kelola tugas', path: '/lecturer' }, { label: 'Kelola jadwal', path: '/schedule-manage' }, { label: 'Penilaian', path: '/grading' }].map((item) => <Pressable key={item.path} onPress={() => router.push(item.path as Href)} style={styles.quickLink}><Txt variant="captionMedium" color={c.primary}>{item.label}</Txt><Ionicons name="arrow-forward" size={14} color={c.primary} /></Pressable>)}</View>
    </View> : null}

    {section === 'announcements' ? <View style={styles.section}>
      <View style={styles.sectionHead}><View><Txt variant="h3">Pengumuman kampus</Txt><Txt variant="tiny" color={c.muted}>{announcements.length} informasi tersimpan</Txt></View><Button label={compose ? 'Tutup' : 'Buat'} icon={compose ? 'close-outline' : 'add-outline'} size="sm" onPress={() => setCompose((value) => !value)} /></View>
      {compose ? <Card style={styles.form}><TextInput value={announcementTitle} onChangeText={setAnnouncementTitle} placeholder="Judul pengumuman" placeholderTextColor={c.mutedLight} style={styles.input} /><TextInput value={announcementBody} onChangeText={setAnnouncementBody} placeholder="Tulis informasi untuk kelas..." placeholderTextColor={c.mutedLight} multiline textAlignVertical="top" style={[styles.input, styles.multiline]} /><Txt variant="tiny" color={c.muted}>Mata kuliah</Txt><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}><Pressable onPress={()=>setAnnouncementCourse('Umum')} style={[styles.tab,announcementCourse==='Umum'&&styles.tabActive]}><Txt variant="tiny" color={announcementCourse==='Umum'?c.white:c.textSoft}>Umum</Txt></Pressable>{courses.map((course)=><Pressable key={course.id} onPress={()=>setAnnouncementCourse(course.name)} style={[styles.tab,announcementCourse===course.name&&styles.tabActive]}><Txt variant="tiny" color={announcementCourse===course.name?c.white:c.textSoft}>{course.short}</Txt></Pressable>)}</ScrollView><TextInput value={announcementTarget} onChangeText={setAnnouncementTarget} placeholder="Target kelas (opsional), mis. 3TIMA" placeholderTextColor={c.mutedLight} style={styles.input} /><Button label="Terbitkan" icon="send-outline" onPress={publishAnnouncement} /></Card> : null}
      {announcements.map((item) => <Card key={item.id} style={styles.announcementCard}><View style={styles.itemHead}><View style={styles.courseMark}><Ionicons name="megaphone-outline" size={17} color={c.primary} /></View><View style={styles.rowCopy}><Txt variant="bodySemibold">{item.title}</Txt><Txt variant="tiny" color={c.muted}>{item.course} · {item.targetClass ? `Kelas ${item.targetClass} · ` : ''}{formatDateTime(item.createdAt)}</Txt></View><Pressable accessibilityLabel={`Hapus ${item.title}`} onPress={() => setDeletion({ kind: 'announcement', id: item.id, label: item.title })} style={styles.iconAction}><Ionicons name="trash-outline" size={18} color={c.danger} /></Pressable></View><Txt variant="caption" color={c.textSoft}>{item.body}</Txt></Card>)}
      {announcements.length === 0 ? <EmptyState title="Belum ada pengumuman" description="Pengumuman yang dibuat akan tampil di sini." /> : null}
    </View> : null}

    {section === 'activity' ? <View style={styles.section}>
      <View style={styles.sectionHead}><View><Txt variant="h3">Log aktivitas</Txt><Txt variant="tiny" color={c.muted}>Riwayat perubahan lokal terbaru</Txt></View></View>
      {activities.map((item) => <Card key={item.id} style={styles.activityRow}><View style={styles.activityMark}><Ionicons name="ellipse" size={7} color={c.primary} /></View><View style={styles.rowCopy}><Txt variant="bodySemibold">{item.action}</Txt><Txt variant="caption" color={c.textSoft} numberOfLines={2}>{item.detail}</Txt><Txt variant="tiny" color={c.muted}>{formatDateTime(item.createdAt)}</Txt></View></Card>)}
      {activities.length === 0 ? <EmptyState title="Belum ada aktivitas" description="Perubahan data, tugas, dan pengumuman akan tercatat di sini." /> : null}
    </View> : null}

    <ConfirmDialog visible={Boolean(deletion)} title="Hapus data ini?" message={`${deletion?.label ?? 'Data'} akan dihapus dari penyimpanan lokal.`} confirmLabel="Hapus" onCancel={() => setDeletion(null)} onConfirm={confirmDelete} />
  </AppScreen>;
}
