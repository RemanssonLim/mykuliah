import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Card } from '@/components/Card';
import { DatePickerSheet } from '@/components/DatePickerSheet';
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
import { courseIcon } from '@/utils/courseIcon';
import { formatDateLong, isSameDay } from '@/utils/date';

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const HERO_COLORS = ['#3272CC', '#1D4C96'] as const;
const SUMMARY_COLORS = [colors.primarySoft, '#F8FBFF'] as const;

function sameClass(target: string | undefined, current: string): boolean {
  return !target || target.trim().toLocaleLowerCase() === current.trim().toLocaleLowerCase();
}

function sameMonth(date: Date, month: Date): boolean {
  return date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth();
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
  const monthLabel = visibleMonth.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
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

  const matchesFilters = (taskClass: string | undefined, courseId: string | undefined) =>
    (classFilter || sameClass(taskClass, profile.className)) && (courseFilter === 'semua' || courseId === courseFilter);

  const monthTaskCount = useMemo(
    () => tasks.filter((task) => matchesFilters(task.targetClass, task.courseId) && sameMonth(new Date(task.deadline), visibleMonth)).length,
    [tasks, visibleMonth, classFilter, courseFilter, profile.className],
  );
  const routineScheduleCount = useMemo(
    () => schedules.filter((schedule) => matchesFilters(schedule.targetClass, schedule.courseId)).length,
    [schedules, classFilter, courseFilter, profile.className],
  );

  const dayTasks = useMemo(() => tasks
    .filter((task) => matchesFilters(task.targetClass, task.courseId) && isSameDay(task.deadline, selectedDate))
    .map((task) => {
      if (profile.role !== 'mahasiswa') return task;
      const submission = forStudent(task.id, profile.id);
      return submission ? { ...task, status: submission.status === 'completed' ? 'selesai' as const : 'proses' as const } : task;
    })
    .sort((a, b) => a.deadline.localeCompare(b.deadline)), [tasks, selectedDate, profile, forStudent, courseFilter, classFilter]);

  const daySchedules = schedules
    .filter((schedule) => schedule.dayOfWeek === DAYS[selectedDate.getDay()] && matchesFilters(schedule.targetClass, schedule.courseId))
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
  const goToday = () => { setMonthOffset(0); setSelectedDate(today); };

  return <AppScreen header={<ScreenHeader title="Kalender & Jadwal" subtitle="Tenggat tugas dan sesi pertemuan" onBack={() => router.back()} />}>
    <Card style={styles.calendarCard} padded={false}>
      <LinearGradient colors={HERO_COLORS} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={styles.heroTop}>
          <Txt variant="tiny" color="rgba(255,255,255,0.7)" style={styles.eyebrow}>JADWAL BULAN</Txt>
          <View style={styles.heroActions}>
            <Pressable accessibilityLabel="Bulan sebelumnya" onPress={() => moveMonth(-1)} style={({ pressed }) => [styles.heroArrow, pressed && styles.pressedSoft]}>
              <Ionicons name="chevron-back" size={17} color={colors.white} />
            </Pressable>
            <Pressable accessibilityLabel="Bulan berikutnya" onPress={() => moveMonth(1)} style={({ pressed }) => [styles.heroArrow, pressed && styles.pressedSoft]}>
              <Ionicons name="chevron-forward" size={17} color={colors.white} />
            </Pressable>
          </View>
        </View>
        <View style={styles.heroRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Pilih tanggal, bulan ${monthLabel}`}
            onPress={() => setShowDatePicker(true)}
            style={({ pressed }) => [styles.monthTrigger, pressed && styles.pressedSoft]}
          >
            <View style={styles.monthIcon}>
              <Ionicons name="calendar-outline" size={17} color={colors.white} />
            </View>
            <Txt variant="h2" color={colors.white} numberOfLines={1} style={styles.monthTitle}>{monthLabel}</Txt>
            <Ionicons name="chevron-down" size={16} color="rgba(255,255,255,0.85)" />
          </Pressable>
          {!isSameDay(selectedDate, today) ? (
            <Pressable accessibilityRole="button" onPress={goToday} style={({ pressed }) => [styles.heroToday, pressed && styles.pressedSoft]}>
              <Txt variant="tiny" color={colors.white}>Hari ini</Txt>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.heroMeta}>
          <View style={styles.heroChip}>
            <View style={styles.heroDot} />
            <Txt variant="tiny" color="rgba(255,255,255,0.92)">{monthTaskCount} tenggat</Txt>
          </View>
          <View style={styles.heroChip}>
            <View style={[styles.heroDot, styles.heroDotAlt]} />
            <Txt variant="tiny" color="rgba(255,255,255,0.92)">{routineScheduleCount} jadwal rutin</Txt>
          </View>
          {!isSameDay(selectedDate, today) ? (
            <Pressable accessibilityRole="button" onPress={goToday} style={({ pressed }) => [styles.heroToday, pressed && styles.pressedSoft]}>
              <Txt variant="tiny" color={colors.white}>Hari ini</Txt>
            </Pressable>
          ) : null}
        </View>
      </LinearGradient>

      <View style={styles.calendarBody}>
        <View style={styles.weekdayRow}>
          {WEEKDAYS.map((day) => <View key={day} style={styles.weekday}><Txt variant="tiny" color={colors.muted}>{day}</Txt></View>)}
        </View>
        <View style={styles.monthGrid}>
          {monthDates.map((date) => {
            const selected = isSameDay(date, selectedDate);
            const todayDate = isSameDay(date, today);
            const inMonth = date.getMonth() === visibleMonth.getMonth();
            const hasTask = tasks.some((task) => matchesFilters(task.targetClass, task.courseId) && isSameDay(task.deadline, date));
            const hasCourse = schedules.some((schedule) => schedule.dayOfWeek === DAYS[date.getDay()] && matchesFilters(schedule.targetClass, schedule.courseId));
            return <View key={date.toISOString()} style={styles.dayCell}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => selectDate(date)}
                style={({ pressed }) => [styles.dayButton, selected && styles.daySelected, todayDate && !selected && styles.todayOutline, pressed && styles.dayPressed]}
              >
                <Txt variant="captionMedium" color={selected ? colors.white : inMonth ? colors.text : colors.mutedLight}>{date.getDate()}</Txt>
                <View style={styles.dots}>
                  {hasTask ? <View style={[styles.dot, selected && styles.dotSelected]} /> : null}
                  {hasCourse ? <View style={[styles.dot, styles.courseDot, selected && styles.dotSelected]} /> : null}
                </View>
              </Pressable>
            </View>;
          })}
        </View>
        <View style={styles.legend}>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.primary }]} /><Txt variant="tiny" color={colors.muted}>Tenggat</Txt></View>
          <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: colors.textSoft }]} /><Txt variant="tiny" color={colors.muted}>Jadwal</Txt></View>
          <Pressable accessibilityRole="button" onPress={() => setShowDatePicker(true)} style={styles.legendAction} hitSlop={6}>
            <Ionicons name="search-outline" size={12} color={colors.primary} />
            <Txt variant="tiny" color={colors.primary}>Lompat tanggal</Txt>
          </Pressable>
        </View>
      </View>
    </Card>

    <DatePickerSheet visible={showDatePicker} value={selectedDate} onClose={() => setShowDatePicker(false)} onSelect={selectDate} />

    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.courseFilters}>
      {[{ id: 'semua', short: 'Semua', icon: 'grid-outline' as const, color: colors.primary }, ...courses.map((course) => ({ id: course.id, short: course.short, icon: courseIcon(course), color: course.color }))].map((item) => {
        const active = courseFilter === item.id;
        return <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => setCourseFilter(item.id)} style={[styles.courseFilter, active && styles.courseFilterActive]}>
          <Ionicons name={item.icon} size={12} color={active ? colors.white : item.color} />
          <Txt variant="tiny" color={active ? colors.white : colors.textSoft}>{item.short}</Txt>
        </Pressable>;
      })}
    </ScrollView>

    <LinearGradient colors={SUMMARY_COLORS} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.daySummary}>
      <View style={styles.daySummaryIcon}>
        <Ionicons name="calendar" size={18} color={colors.primary} />
      </View>
      <View style={styles.daySummaryCopy}>
        <Txt variant="bodySemibold" numberOfLines={1}>{isSameDay(selectedDate, today) ? 'Hari ini' : formatDateLong(selectedDate)}</Txt>
        <Txt variant="tiny" color={colors.muted}>{dayTasks.length} tugas · {daySchedules.length} pertemuan</Txt>
      </View>
      {canManage ? <Pressable accessibilityRole="button" onPress={() => router.push('/schedule-manage' as Href)} style={({ pressed }) => [styles.manage, pressed && styles.pressedSoft]}><Ionicons name="create-outline" size={15} color={colors.primary} /><Txt variant="captionMedium" color={colors.primary}>Atur</Txt></Pressable> : null}
    </LinearGradient>

    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <View style={styles.sectionTitleRow}><View style={styles.sectionAccent} /><Txt variant="bodySemibold">Tugas dan PR</Txt></View>
        <View style={styles.countPill}><Txt variant="tiny" color={colors.primary}>{dayTasks.length}</Txt></View>
      </View>
      {dayTasks.length ? dayTasks.map((task) => <TaskCard key={task.id} task={task} onPress={() => router.push(`/task/${task.id}` as Href)} />) : <Card><EmptyState icon="checkmark-done-outline" title="Tidak ada tenggat" description="Tugas dengan tanggal ini akan muncul di bagian ini." /></Card>}
    </View>

    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <View style={styles.sectionTitleRow}><View style={[styles.sectionAccent, styles.sectionAccentAlt]} /><Txt variant="bodySemibold">Jadwal kuliah</Txt></View>
        <View style={styles.countPill}><Txt variant="tiny" color={colors.primary}>{daySchedules.length}</Txt></View>
      </View>
      {daySchedules.length ? daySchedules.map((schedule) => {
        const course = courses.find((item) => item.id === schedule.courseId);
        return <Pressable key={schedule.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/tasks', params: { courseId: schedule.courseId } })}>
          <Card style={styles.courseCard}>
            <View style={[styles.courseIcon, { backgroundColor: course?.softColor ?? colors.primarySoft }]}>
              <Ionicons name={course ? courseIcon(course) : 'book-outline'} size={18} color={course?.color ?? colors.primary} />
            </View>
            <View style={styles.timeBadge}><Txt variant="captionMedium" color={colors.primary}>{schedule.startTime}</Txt><Txt variant="tiny" color={colors.muted}>{schedule.endTime}</Txt></View>
            <View style={styles.courseCopy}><Txt variant="bodySemibold">Pertemuan {schedule.moduleNo}: {schedule.moduleTitle}</Txt><Txt variant="caption" color={colors.muted}>{course?.name ?? 'Mata kuliah'} · {schedule.room}</Txt><Txt variant="tiny" color={colors.muted}>{schedule.targetClass || 'Semua kelas'}</Txt></View>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedLight} />
          </Card>
        </Pressable>;
      }) : <Card><EmptyState icon="calendar-clear-outline" title="Tidak ada kelas" description="Jadwal untuk hari ini belum tersedia." /></Card>}
    </View>
  </AppScreen>;
}

const styles = StyleSheet.create({
  calendarCard: { marginBottom: spacing.md },
  hero: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.md },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  monthTrigger: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.md, paddingVertical: 2 },
  monthIcon: { width: 36, height: 36, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  monthTitle: { flex: 1 },
  eyebrow: { letterSpacing: 1.1, fontSize: 9.5 },
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 2 },
  heroArrow: { width: 34, height: 34, borderRadius: radius.pill, borderWidth: 1, borderColor: 'rgba(255,255,255,0.24)', backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  heroMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: spacing.md },
  heroChip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 9, paddingVertical: 4 },
  heroDot: { width: 5, height: 5, borderRadius: radius.pill, backgroundColor: colors.white },
  heroDotAlt: { backgroundColor: 'rgba(255,255,255,0.55)' },
  heroToday: { marginLeft: 'auto', borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 11, paddingVertical: 5 },
  pressedSoft: { opacity: 0.72 },
  calendarBody: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.md },
  weekdayRow: { flexDirection: 'row', marginBottom: 4 },
  weekday: { width: '14.285%', alignItems: 'center', paddingVertical: 4 },
  monthGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 3 },
  dayCell: { width: '14.285%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  dayButton: { width: 38, height: 38, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', gap: 2 },
  daySelected: { backgroundColor: colors.primary, shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.28, shadowRadius: 8, elevation: 4 },
  todayOutline: { backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.primaryBorder },
  dayPressed: { opacity: 0.72 },
  dots: { height: 4, flexDirection: 'row', alignItems: 'center', gap: 3 },
  dot: { width: 4, height: 4, borderRadius: radius.pill, backgroundColor: colors.primary },
  courseDot: { backgroundColor: colors.textSoft },
  dotSelected: { backgroundColor: colors.white },
  legend: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 6, height: 6, borderRadius: radius.pill },
  legendAction: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: radius.pill, backgroundColor: colors.primarySoft, paddingHorizontal: 8, paddingVertical: 4 },
  courseFilters: { gap: 6, paddingBottom: spacing.lg },
  courseFilter: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 11, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  courseFilterActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  daySummary: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.primaryBorder },
  daySummaryIcon: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  daySummaryCopy: { flex: 1, gap: 1 },
  manage: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: colors.primaryBorder, backgroundColor: colors.surface, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 7 },
  section: { gap: spacing.sm, marginBottom: spacing.xl },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  sectionAccent: { width: 3, height: 14, borderRadius: radius.pill, backgroundColor: colors.primary },
  sectionAccentAlt: { backgroundColor: colors.textSoft },
  countPill: { minWidth: 22, height: 22, paddingHorizontal: 7, borderRadius: radius.pill, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  courseCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  courseIcon: { width: 34, height: 34, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  timeBadge: { minWidth: 54, alignItems: 'center', gap: 1, backgroundColor: colors.primarySoft, borderRadius: radius.md, paddingVertical: 8, paddingHorizontal: 6 },
  courseCopy: { flex: 1, gap: 3 },
});
