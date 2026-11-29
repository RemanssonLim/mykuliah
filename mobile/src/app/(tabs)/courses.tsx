import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ProgressBar } from '@/components/ProgressBar';
import { Txt } from '@/components/Txt';
import { useCategories } from '@/store/CategoryProvider';
import { useCourseStore } from '@/store/CourseProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useScheduleStore } from '@/store/ScheduleProvider';
import { useSubmissions } from '@/store/SubmissionProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { useSettings } from '@/store/SettingsProvider';
import { getColors, radius, spacing } from '@/theme';
import { courseIcon } from '@/utils/courseIcon';
import { matchesMajor } from '@/utils/major';

const HERO_COLORS: Record<string, [string, string]> = {
  'Teknologi Informasi': ['#344054', '#1B2A44'],
  'Sistem Informasi': ['#65786A', '#2A4035'],
  'Akuntansi': ['#7C4A4A', '#3A2A2A'],
  'Manajemen': ['#586F87', '#2A3A44'],
  'Ilmu Hukum': ['#705F70', '#3A2A3A'],
  'Pendidikan Bahasa Inggris': ['#2F6F6B', '#2A4040'],
  'Biologi': ['#4A5A8A', '#2A3A44'],
  'Teknik Sipil': ['#68717B', '#2A3A44'],
  'Teknik Elektro': ['#7A5C3E', '#3A322A'],
  'Informatika': ['#46515D', '#2A323C'],
};

const HERO_DEFAULT: [string, string] = ['#3272CC', '#1D4C96'];

export default function CoursesScreen() {
  const router = useRouter();
  const { tasksForCourse } = useTaskStore();
  const { courses } = useCourseStore();
  const { schedulesForCourse } = useScheduleStore();
  const { profile } = useProfileStore();
  const { categories } = useCategories();
  const { forStudent } = useSubmissions();
  const staff = profile.role === 'dosen' || profile.role === 'admin';
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('semua');
  const [allMajors, setAllMajors] = useState(false);
  const { settings } = useSettings();
  const c = getColors(settings.readingMode);
  const heroColors: [string, string] = HERO_COLORS[profile.major] ?? HERO_DEFAULT;

  const visibleCourses = useMemo(() => courses.filter((course) => {
    const term = search.trim().toLocaleLowerCase();
    const textMatch = !term || `${course.name} ${course.short} ${course.lecturer} ${course.category}`.toLocaleLowerCase().includes(term);
    const categoryMatch = category === 'semua' || course.category === category;
    const majorMatch = staff || allMajors || matchesMajor(course.category, profile.major);
    return textMatch && categoryMatch && majorMatch;
  }), [courses, search, category, staff, allMajors, profile.major]);

  const totalCredits = visibleCourses.reduce((sum, course) => sum + (course.credits ?? 0), 0);
  const labCount = visibleCourses.filter((course) => course.isLab).length;

  const styles = useMemo(() => StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginTop: spacing.sm, marginBottom: spacing.lg },
    hero: { position: 'relative', overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.lg },
    heroWatermark: { position: 'absolute', right: -14, bottom: -22 },
    heroIcon: { width: 42, height: 42, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
    heroCopy: { flex: 1, gap: 2 },
    eyebrow: { letterSpacing: 1.1, fontSize: 9.5 },
    search: { height: 46, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, backgroundColor: c.surface, paddingHorizontal: 12, marginBottom: spacing.sm },
    searchInput: { flex: 1, color: c.text, fontSize: 13 },
    majorToggle: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, paddingVertical: 7, marginBottom: spacing.sm },
    categoryList: { gap: 6, paddingBottom: spacing.xs, paddingRight: spacing.md },
    categoryChip: { paddingHorizontal: 11, height: 32, borderRadius: radius.pill, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' },
    categoryActive: { backgroundColor: c.primary, borderColor: c.primary },
    results: { marginTop: spacing.md, marginBottom: spacing.sm },
    cardPressable: { marginBottom: spacing.sm },
    pressed: { opacity: 0.86 },
    card: { flexDirection: 'row' },
    accent: { width: 4 },
    cardBody: { flex: 1, padding: spacing.md, paddingLeft: 13, gap: spacing.sm },
    cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
    icon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
    copy: { flex: 1, minWidth: 0, gap: 2 },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    courseName: { flex: 1 },
    codePill: { borderRadius: radius.pill, paddingHorizontal: 7, paddingVertical: 2 },
    scheduleRow: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingLeft: 2 },
    scheduleText: { flex: 1 },
    progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    progressTrack: { flex: 1 },
  }), [c]);

  const clearFilters = () => { setSearch(''); setCategory('semua'); setAllMajors(true); };

  return <AppScreen bottomPadding={0}>
    <View style={styles.header}>
      <View><Txt variant="h1">Mata kuliah</Txt><Txt variant="caption" color={c.muted}>{staff ? 'Kelas, pengajar, dan pengelolaan' : 'Kelas, pengajar, dan progres tugas'}</Txt></View>
      {staff ? <Button label="Kelola" variant="soft" size="sm" icon="create-outline" onPress={() => router.push('/course-manage')} /> : null}
    </View>

    <LinearGradient colors={heroColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
      <Ionicons name="school-outline" size={92} color="rgba(255,255,255,0.09)" style={styles.heroWatermark} />
      <View style={styles.heroIcon}><Ionicons name="library-outline" size={21} color={c.white} /></View>
      <View style={styles.heroCopy}>
        <Txt variant="tiny" color="rgba(255,255,255,0.7)" style={styles.eyebrow}>RINGKASAN SEMESTER</Txt>
        <Txt variant="h2" color={c.white}>{visibleCourses.length} mata kuliah aktif</Txt>
        <Txt variant="tiny" color="rgba(255,255,255,0.85)">{totalCredits} SKS · {labCount} kelas praktikum</Txt>
      </View>
    </LinearGradient>

    <View style={styles.search}><Ionicons name="search-outline" size={17} color={c.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Cari mata kuliah, dosen, atau jurusan" placeholderTextColor={c.mutedLight} style={styles.searchInput} returnKeyType="search" />{search ? <Pressable accessibilityLabel="Hapus pencarian" onPress={() => setSearch('')}><Ionicons name="close-circle" size={17} color={c.muted} /></Pressable> : null}</View>

    {!staff ? <Pressable accessibilityRole="button" accessibilityState={{ selected: !allMajors }} onPress={() => setAllMajors((value) => !value)} style={styles.majorToggle}><Ionicons name={allMajors ? 'globe-outline' : 'school-outline'} size={15} color={c.primary} /><Txt variant="captionMedium" color={c.primary}>{allMajors ? 'Semua jurusan' : 'Jurusan saya'}</Txt><Ionicons name="swap-horizontal-outline" size={14} color={c.primary} /></Pressable> : null}

    <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList} accessibilityHint="Geser ke samping untuk melihat kategori lain">
      <Pressable accessibilityRole="button" accessibilityState={{ selected: category === 'semua' }} onPress={() => setCategory('semua')} style={[styles.categoryChip, category === 'semua' && styles.categoryActive]}><Txt variant="tiny" color={category === 'semua' ? c.white : c.textSoft}>Semua · {courses.length}</Txt></Pressable>
      {categories.map((item) => {
        const active = category === item.name;
        const count = courses.filter((course) => course.category === item.name).length;
        return <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => setCategory(item.name)} style={[styles.categoryChip, active && styles.categoryActive]}><Txt variant="tiny" color={active ? c.white : c.textSoft}>{item.name} · {count}</Txt></Pressable>;
      })}
    </ScrollView>

    <Txt variant="tiny" color={c.muted} style={styles.results}>{visibleCourses.length} mata kuliah ditampilkan</Txt>
    {visibleCourses.map((course) => {
      const courseTasks = tasksForCourse(course.id).filter((task) => profile.role !== 'mahasiswa' || (!task.targetClass || task.targetClass.trim().toLocaleLowerCase() === profile.className.trim().toLocaleLowerCase()) && (!task.targetMajor || task.targetMajor === profile.major));
      const personalTasks = profile.role !== 'mahasiswa' ? courseTasks : courseTasks.map((task) => {
        const submission = forStudent(task.id, profile.id);
        return submission ? { ...task, status: submission.status === 'completed' ? 'selesai' as const : 'proses' as const } : task;
      });
      const done = personalTasks.filter((task) => task.status === 'selesai').length;
      const percent = personalTasks.length ? Math.round((done / personalTasks.length) * 100) : 0;
      const scheduleList = schedulesForCourse(course.id);
      const scheduleSummary = scheduleList.length ? `${scheduleList.length} pertemuan · ${scheduleList[0].dayOfWeek} ${scheduleList[0].startTime}` : `${course.day} · ${course.time} · ${course.room}`;
      return <Pressable key={course.id} accessibilityRole="button" onPress={() => staff ? router.push('/course-manage') : router.push({ pathname: '/tasks', params: { courseId: course.id } })} style={({ pressed }) => [styles.cardPressable, pressed && styles.pressed]}>
        <Card style={styles.card}>
          <View style={[styles.accent, { backgroundColor: course.color }]} />
          <View style={styles.cardBody}>
            <View style={styles.cardTop}>
              <View style={[styles.icon, { backgroundColor: course.softColor }]}><Ionicons name={courseIcon(course)} size={20} color={course.color} /></View>
              <View style={styles.copy}>
                <View style={styles.titleRow}>
                  <Txt variant="bodySemibold" numberOfLines={1} style={styles.courseName}>{course.name}</Txt>
                  <View style={[styles.codePill, { backgroundColor: course.softColor }]}><Txt variant="tiny" color={course.color}>{course.short}</Txt></View>
                </View>
                <Txt variant="caption" color={c.muted} numberOfLines={1}>{course.category} · Semester {course.semesterCode} · {course.credits} SKS</Txt>
                <Txt variant="tiny" color={c.muted} numberOfLines={1}>{course.lecturer}</Txt>
              </View>
              <Ionicons name="chevron-forward" size={16} color={c.mutedLight} />
            </View>
            <View style={styles.scheduleRow}>
              <Ionicons name="calendar-outline" size={12} color={course.color} />
              <Txt variant="tiny" color={c.muted} numberOfLines={1} style={styles.scheduleText}>{scheduleSummary}</Txt>
            </View>
            {personalTasks.length ? <View style={styles.progressRow}>
              <View style={styles.progressTrack}><ProgressBar value={percent} color={course.color} trackColor={course.softColor} height={6} /></View>
              <Txt variant="tiny" color={c.muted}>{staff ? `${personalTasks.length} tugas` : `${done}/${personalTasks.length}`}</Txt>
            </View> : null}
          </View>
        </Card>
      </Pressable>;
    })}
    {!visibleCourses.length ? <Card><EmptyState title="Mata kuliah tidak ditemukan" description="Ubah kata kunci atau filter program studi." actionLabel="Hapus filter" onAction={clearFilters} /></Card> : null}
  </AppScreen>;
}
