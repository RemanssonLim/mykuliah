import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { BlueCornerGlow } from '@/components/BlueCornerGlow';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TaskCard } from '@/components/TaskCard';
import { Txt } from '@/components/Txt';
import { useCourseStore } from '@/store/CourseProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useScheduleStore } from '@/store/ScheduleProvider';
import { useSubmissions } from '@/store/SubmissionProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { colors, radius, spacing } from '@/theme';
import { formatDateLong, isSameDay } from '@/utils/date';

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function sameClass(target: string | undefined, current: string): boolean {
  return !target || target.trim().toLocaleLowerCase() === current.trim().toLocaleLowerCase();
}

export default function ScheduleScreen() {
  const router = useRouter();
  const { tasks } = useTaskStore();
  const { courses } = useCourseStore();
  const { schedules } = useScheduleStore();
  const { profile } = useProfileStore();
  const { forStudent } = useSubmissions();
  const [today] = useState(() => new Date());
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [courseFilter, setCourseFilter] = useState('semua');
  const visibleMonth = useMemo(() => new Date(today.getFullYear(), today.getMonth() + monthOffset, 1), [today, monthOffset]);
  const monthDates = useMemo(() => {
    const first = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
    first.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(first);
      date.setDate(first.getDate() + index);
      return date;
    });
  }, [visibleMonth]);
  const canManage = profile.role === 'dosen' || profile.role === 'admin';
  const classFilter = profile.role !== 'mahasiswa';

  const dayTasks = useMemo(() => tasks
    .filter((task) => (classFilter || sameClass(task.targetClass, profile.className)) && (courseFilter === 'semua' || task.courseId === courseFilter) && isSameDay(task.deadline, selectedDate))
    .map((task) => {
      if (profile.role !== 'mahasiswa') return task;
      const submission = forStudent(task.id, profile.id);
      return submission ? { ...task, status: submission.status === 'completed' ? 'selesai' as const : 'proses' as const } : task;
    })
    .sort((a, b) => a.deadline.localeCompare(b.deadline)), [tasks, selectedDate, profile, forStudent, courseFilter, classFilter]);

  const daySchedules = schedules
    .filter((schedule) => schedule.dayOfWeek === DAYS[selectedDate.getDay()]
      && (classFilter || sameClass(schedule.targetClass, profile.className))
      && (courseFilter === 'semua' || schedule.courseId === courseFilter))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const moveMonth = (amount: number) => {
    const nextOffset = monthOffset + amount;
    setMonthOffset(nextOffset);
    setSelectedDate(new Date(today.getFullYear(), today.getMonth() + nextOffset, 1));
  };
  const selectDate = (date: Date) => {
    setSelectedDate(date);
    setMonthOffset((date.getFullYear() - today.getFullYear()) * 12 + date.getMonth() - today.getMonth());
  };
  const handleDatePickerChange = (event: DateTimePickerEvent, date?: Date) => {
    setShowDatePicker(false);
    if (event.type === 'set' && date) selectDate(date);
  };
  const goToday = () => { setMonthOffset(0); setSelectedDate(today); };

  return <AppScreen header={<ScreenHeader title="Kalender & Jadwal" subtitle="Tenggat tugas dan sesi pertemuan" onBack={() => router.back()} />}>
    <Card style={styles.calendarCard}>
      <BlueCornerGlow size={144} />
      <View style={styles.monthHead}>
        <View style={styles.monthTitle}><Txt variant="h3">{visibleMonth.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</Txt>{Platform.OS !== 'web' ? <Pressable accessibilityRole="button" onPress={() => setShowDatePicker(true)} style={styles.pickDateButton}><Ionicons name="calendar-outline" size={14} color={colors.primary} /><Txt variant="tiny" color={colors.primary}>Pilih tanggal</Txt></Pressable> : <Txt variant="tiny" color={colors.muted}>Tap tanggal untuk melihat agenda</Txt>}</View>
        <View style={styles.monthActions}>
          {!isSameDay(selectedDate, today) ? <Pressable accessibilityRole="button" onPress={goToday} style={styles.todayButton}><Txt variant="tiny" color={colors.primary}>Hari ini</Txt></Pressable> : null}
          <Pressable accessibilityLabel="Bulan sebelumnya" onPress={() => moveMonth(-1)} style={styles.arrowButton}><Ionicons name="chevron-back" size={17} color={colors.textSoft} /></Pressable>
          <Pressable accessibilityLabel="Bulan berikutnya" onPress={() => moveMonth(1)} style={styles.arrowButton}><Ionicons name="chevron-forward" size={17} color={colors.textSoft} /></Pressable>
        </View>
      </View>
      <View style={styles.weekdayRow}>{WEEKDAYS.map((day) => <View key={day} style={styles.weekday}><Txt variant="tiny" color={colors.muted}>{day}</Txt></View>)}</View>
      <View style={styles.monthGrid}>
        {monthDates.map((date) => {
          const selected = isSameDay(date, selectedDate);
          const todayDate = isSameDay(date, today);
          const inMonth = date.getMonth() === visibleMonth.getMonth();
          const hasTask = tasks.some((task) => (classFilter || sameClass(task.targetClass, profile.className)) && (courseFilter === 'semua' || task.courseId === courseFilter) && isSameDay(task.deadline, date));
          const hasCourse = schedules.some((schedule) => schedule.dayOfWeek === DAYS[date.getDay()] && (classFilter || sameClass(schedule.targetClass, profile.className)) && (courseFilter === 'semua' || schedule.courseId === courseFilter));
          return <View key={date.toISOString()} style={styles.dayCell}>
            <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={() => selectDate(date)} style={[styles.dayButton, selected && styles.daySelected, todayDate && !selected && styles.todayOutline]}>
              <Txt variant="captionMedium" color={selected ? colors.white : inMonth ? colors.text : colors.mutedLight}>{date.getDate()}</Txt>
              <View style={styles.dots}>{hasTask ? <View style={[styles.dot, selected && styles.dotSelected]} /> : null}{hasCourse ? <View style={[styles.dot, styles.courseDot, selected && styles.dotSelected]} /> : null}</View>
            </Pressable>
          </View>;
        })}
      </View>
    </Card>
    {showDatePicker ? <DateTimePicker value={selectedDate} mode="date" display={Platform.OS === 'ios' ? 'spinner' : 'default'} onChange={handleDatePickerChange} /> : null}

    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.courseFilters}>
      {[{ id: 'semua', short: 'Semua mata kuliah' }, ...courses.map((course) => ({ id: course.id, short: course.short }))].map((item) => <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: courseFilter === item.id }} onPress={() => setCourseFilter(item.id)} style={[styles.courseFilter, courseFilter === item.id && styles.courseFilterActive]}><Txt variant="tiny" color={courseFilter === item.id ? colors.white : colors.textSoft}>{item.short}</Txt></Pressable>)}
    </ScrollView>

    <View style={styles.selectedDate}>
      <View><Txt variant="h3">{isSameDay(selectedDate, today) ? 'Hari ini' : formatDateLong(selectedDate)}</Txt><Txt variant="tiny" color={colors.muted}>{dayTasks.length} tugas · {daySchedules.length} pertemuan</Txt></View>
      {canManage ? <Pressable accessibilityRole="button" onPress={() => router.push('/schedule-manage' as Href)} style={styles.manage}><Ionicons name="create-outline" size={16} color={colors.primary} /><Txt variant="captionMedium" color={colors.primary}>Atur</Txt></Pressable> : null}
    </View>

    <View style={styles.section}>
      <Txt variant="bodySemibold" style={styles.sectionTitle}>Tugas dan PR</Txt>
      {dayTasks.length ? dayTasks.map((task) => <TaskCard key={task.id} task={task} onPress={() => router.push(`/task/${task.id}` as Href)} />) : <Card><EmptyState icon="checkmark-done-outline" title="Tidak ada tenggat" description="Tugas dengan tanggal ini akan muncul di bagian ini." /></Card>}
    </View>

    <View style={styles.section}>
      <Txt variant="bodySemibold" style={styles.sectionTitle}>Jadwal kuliah</Txt>
      {daySchedules.length ? daySchedules.map((schedule) => {
        const course = courses.find((item) => item.id === schedule.courseId);
        return <Pressable key={schedule.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/tasks', params: { courseId: schedule.courseId } })}>
          <Card style={styles.courseCard}>
            <View style={styles.time}><Txt variant="captionMedium" color={colors.primary}>{schedule.startTime}</Txt><Txt variant="tiny" color={colors.muted}>{schedule.endTime}</Txt></View>
            <View style={styles.courseRule} />
            <View style={styles.courseCopy}><Txt variant="bodySemibold">Pertemuan {schedule.moduleNo}: {schedule.moduleTitle}</Txt><Txt variant="caption" color={colors.muted}>{course?.name ?? 'Mata kuliah'} · {schedule.room}</Txt><Txt variant="tiny" color={colors.muted}>{schedule.targetClass || 'Semua kelas'}</Txt></View>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedLight} />
          </Card>
        </Pressable>;
      }) : <Card><EmptyState icon="calendar-clear-outline" title="Tidak ada kelas" description="Jadwal untuk hari ini belum tersedia." /></Card>}
    </View>
  </AppScreen>;
}

const styles = StyleSheet.create({
  calendarCard: { position: 'relative', overflow: 'hidden', marginBottom: spacing.md },
  monthHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.md },
  monthTitle: { flex: 1, gap: 4 },
  pickDateButton: { alignSelf: 'flex-start', minHeight: 30, flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: colors.primaryBorder, backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 9 },
  monthActions: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  todayButton: { minHeight: 32, justifyContent: 'center', paddingHorizontal: 8 },
  arrowButton: { width: 34, height: 34, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  weekdayRow: { flexDirection: 'row', marginBottom: 4 },
  weekday: { width: '14.285%', alignItems: 'center', paddingVertical: 4 },
  monthGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 3 },
  dayCell: { width: '14.285%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  dayButton: { width: 38, height: 38, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', gap: 2 },
  daySelected: { backgroundColor: colors.primary },
  todayOutline: { borderWidth: 1, borderColor: colors.primaryBorder },
  dots: { height: 4, flexDirection: 'row', alignItems: 'center', gap: 3 },
  dot: { width: 4, height: 4, borderRadius: radius.pill, backgroundColor: colors.primary },
  courseDot: { backgroundColor: colors.textSoft },
  dotSelected: { backgroundColor: colors.white },
  courseFilters: { gap: 6, paddingBottom: spacing.lg },
  courseFilter: { minHeight: 32, justifyContent: 'center', paddingHorizontal: 11, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  courseFilterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  selectedDate: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  manage: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: colors.primaryBorder, backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 7 },
  section: { gap: spacing.sm, marginBottom: spacing.xl },
  sectionTitle: { marginBottom: 2 },
  courseCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  time: { minWidth: 52, alignItems: 'center', gap: 2 },
  courseRule: { width: 3, alignSelf: 'stretch', borderRadius: radius.pill, backgroundColor: colors.primary },
  courseCopy: { flex: 1, gap: 3 },
});
