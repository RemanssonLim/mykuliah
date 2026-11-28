import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Card } from '@/components/Card';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Txt } from '@/components/Txt';
import { useAnnouncements } from '@/store/AnnouncementProvider';
import { useTaskStore } from '@/store/TaskProvider';
import { useProfileStore } from '@/store/ProfileProvider';
import { useSubmissions } from '@/store/SubmissionProvider';
import { colors, radius, spacing } from '@/theme';

export default function NotificationsScreen() {
  const router = useRouter(); const { announcements } = useAnnouncements(); const { tasks } = useTaskStore(); const { profile } = useProfileStore(); const { forStudent } = useSubmissions();
  const upcoming = tasks.filter((task) => (!task.targetClass || profile.role !== 'mahasiswa' || task.targetClass === profile.className) && task.status !== 'selesai').map((task) => { if (profile.role !== 'mahasiswa') return task; const submission = forStudent(task.id,profile.id); return submission ? {...task,status:submission.status==='completed'?'selesai' as const:'proses' as const} : task; }).filter((task)=>task.status!=='selesai').sort((a,b)=>a.deadline.localeCompare(b.deadline)).slice(0,8);
  const visibleAnnouncements = announcements.filter((item) => profile.role !== 'mahasiswa' || !item.targetClass || item.targetClass.trim().toLocaleLowerCase() === profile.className.trim().toLocaleLowerCase());
  const items = [
    ...upcoming.map((task) => ({ id: task.id, title: task.title, detail: `Deadline ${new Date(task.deadline).toLocaleString('id-ID')}`, icon: 'time-outline' as const })),
    ...visibleAnnouncements.map((item) => ({ id: item.id, title: item.title, detail: item.body, icon: 'megaphone-outline' as const })),
  ];
  return <AppScreen header={<ScreenHeader title="Notifikasi" subtitle="Deadline dan kabar kelas" onBack={() => router.back()} />}>
    {items.length ? items.map((item) => <Card key={item.id} style={styles.card}><View style={styles.icon}><Ionicons name={item.icon} size={18} color={colors.text} /></View><View style={styles.copy}><Txt variant="bodySemibold">{item.title}</Txt><Txt variant="caption" color={colors.muted}>{item.detail}</Txt></View></Card>) : <Card><Txt variant="body" color={colors.muted}>Belum ada notifikasi.</Txt></Card>}
  </AppScreen>;
}
const styles=StyleSheet.create({card:{flexDirection:'row',gap:spacing.md,alignItems:'flex-start',marginBottom:spacing.sm},icon:{width:36,height:36,borderRadius:radius.md,backgroundColor:colors.surfaceAlt,alignItems:'center',justifyContent:'center'},copy:{flex:1,gap:4}});
