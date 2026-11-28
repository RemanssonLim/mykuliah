import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { Txt } from '@/components/Txt';
import { useCategories } from '@/store/CategoryProvider';
import { useCourseStore } from '@/store/CourseProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useScheduleStore } from '@/store/ScheduleProvider';
import { useSubmissions } from '@/store/SubmissionProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { colors, radius, spacing } from '@/theme';
import { matchesMajor } from '@/utils/major';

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
  // Show the complete local catalog first; students can narrow it to their own major.
  const [allMajors, setAllMajors] = useState(true);

  const visibleCourses = useMemo(() => courses.filter((course) => {
    const term = search.trim().toLocaleLowerCase();
    const textMatch = !term || `${course.name} ${course.short} ${course.lecturer} ${course.category}`.toLocaleLowerCase().includes(term);
    const categoryMatch = category === 'semua' || course.category === category;
    const majorMatch = staff || allMajors || matchesMajor(course.category, profile.major);
    return textMatch && categoryMatch && majorMatch;
  }), [courses, search, category, staff, allMajors, profile.major]);

  const clearFilters = () => { setSearch(''); setCategory('semua'); setAllMajors(true); };

  return <AppScreen>
    <View style={styles.header}>
      <View><Txt variant="h1">Mata kuliah</Txt><Txt variant="caption" color={colors.muted}>{staff ? 'Kelas, pengajar, dan pengelolaan' : 'Kelas, pengajar, dan progres tugas'}</Txt></View>
      {staff ? <Button label="Kelola" variant="soft" size="sm" icon="create-outline" onPress={() => router.push('/course-manage')} /> : null}
    </View>

    <View style={styles.search}><Ionicons name="search-outline" size={17} color={colors.muted} /><TextInput value={search} onChangeText={setSearch} placeholder="Cari mata kuliah, dosen, atau jurusan" placeholderTextColor={colors.mutedLight} style={styles.searchInput} returnKeyType="search" />{search ? <Pressable accessibilityLabel="Hapus pencarian" onPress={() => setSearch('')}><Ionicons name="close-circle" size={17} color={colors.muted} /></Pressable> : null}</View>

    {!staff ? <Pressable accessibilityRole="button" accessibilityState={{ selected: !allMajors }} onPress={() => setAllMajors((value) => !value)} style={styles.majorToggle}><Ionicons name={allMajors ? 'globe-outline' : 'school-outline'} size={15} color={colors.primary} /><Txt variant="captionMedium" color={colors.primary}>{allMajors ? 'Semua jurusan' : 'Jurusan saya'}</Txt><Ionicons name="swap-horizontal-outline" size={14} color={colors.primary} /></Pressable> : null}

    <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList} accessibilityHint="Geser ke samping untuk melihat kategori lain">
      <Pressable accessibilityRole="button" accessibilityState={{ selected: category === 'semua' }} onPress={() => setCategory('semua')} style={[styles.categoryChip, category === 'semua' && styles.categoryActive]}><Txt variant="tiny" color={category === 'semua' ? colors.white : colors.textSoft}>Semua · {courses.length}</Txt></Pressable>
      {categories.map((item) => {
        const active = category === item.name;
        const count = courses.filter((course) => course.category === item.name).length;
        return <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => setCategory(item.name)} style={[styles.categoryChip, active && styles.categoryActive]}><Txt variant="tiny" color={active ? colors.white : colors.textSoft}>{item.name} · {count}</Txt></Pressable>;
      })}
    </ScrollView>

    <Txt variant="tiny" color={colors.muted} style={styles.results}>{visibleCourses.length} mata kuliah ditampilkan</Txt>
    {visibleCourses.map((course) => {
      const courseTasks = tasksForCourse(course.id).filter((task) => profile.role !== 'mahasiswa' || !task.targetClass || task.targetClass.trim().toLocaleLowerCase() === profile.className.trim().toLocaleLowerCase());
      const personalTasks = profile.role !== 'mahasiswa' ? courseTasks : courseTasks.map((task) => {
        const submission = forStudent(task.id, profile.id);
        return submission ? { ...task, status: submission.status === 'completed' ? 'selesai' as const : 'proses' as const } : task;
      });
      const done = personalTasks.filter((task) => task.status === 'selesai').length;
      const scheduleList = schedulesForCourse(course.id);
      const scheduleSummary = scheduleList.length ? `${scheduleList.length} pertemuan · ${scheduleList[0].dayOfWeek} ${scheduleList[0].startTime}` : `${course.day} · ${course.time} · ${course.room}`;
      return <Pressable key={course.id} accessibilityRole="button" onPress={() => staff ? router.push('/course-manage') : router.push({ pathname: '/tasks', params: { courseId: course.id } })}>
        <Card style={styles.card}>
          <View style={[styles.icon, { backgroundColor: course.softColor }]}><Ionicons name={course.isLab ? 'flask-outline' : 'book-outline'} size={20} color={colors.text} /></View>
          <View style={styles.copy}><Txt variant="bodySemibold">{course.name}</Txt><Txt variant="caption" color={colors.muted}>{course.category} · Semester {course.semesterCode} · {course.credits} SKS</Txt><Txt variant="tiny" color={colors.muted}>{course.lecturer} · {scheduleSummary}</Txt></View>
          <View style={styles.count}><Txt variant="bodySemibold">{staff ? course.short : `${done}/${personalTasks.length}`}</Txt><Txt variant="tiny" color={colors.muted}>{staff ? 'kelas' : 'tugas'}</Txt></View>
        </Card>
      </Pressable>;
    })}
    {!visibleCourses.length ? <Card><EmptyState title="Mata kuliah tidak ditemukan" description="Ubah kata kunci atau filter program studi." actionLabel="Hapus filter" onAction={clearFilters} /></Card> : null}
  </AppScreen>;
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginTop: spacing.sm, marginBottom: spacing.lg },
  search: { height: 46, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface, paddingHorizontal: 12, marginBottom: spacing.sm },
  searchInput: { flex: 1, color: colors.text, fontSize: 13 },
  majorToggle: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, paddingVertical: 7, marginBottom: spacing.sm },
  categoryList: { gap: 6, paddingBottom: spacing.xs, paddingRight: spacing.md },
  categoryChip: { paddingHorizontal: 11, height: 32, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  categoryActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  results: { marginTop: spacing.md, marginBottom: spacing.sm },
  card: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  icon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 2 },
  count: { alignItems: 'center' },
});
