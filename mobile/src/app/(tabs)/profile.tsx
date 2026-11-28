import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/AppScreen';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ProgressBar } from '@/components/ProgressBar';
import { Txt } from '@/components/Txt';
import { useToast } from '@/components/ToastProvider';
import { PROFILE } from '@/data/profile';
import { useTaskStore } from '@/store/TaskProvider';
import { colors, radius, shadow, spacing } from '@/theme';

function InfoRow({ icon, label, value }: { icon: ComponentProps<typeof Ionicons>['name']; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      <View style={styles.infoText}>
        <Txt variant="tiny" color={colors.muted}>
          {label}
        </Txt>
        <Txt variant="bodyMedium" numberOfLines={1}>
          {value}
        </Txt>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { stats, resetData } = useTaskStore();
  const { showToast } = useToast();
  const [resetVisible, setResetVisible] = useState(false);

  const confirmReset = () => {
    resetData();
    setResetVisible(false);
    showToast('Data contoh berhasil dipulihkan.', 'success');
  };

  return (
    <AppScreen>
      <View style={styles.header}>
        <View>
          <Txt variant="h1">Profil</Txt>
          <Txt variant="caption" color={colors.muted} style={styles.subtitle}>
            Informasi akademik dan kontak.
          </Txt>
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="person-outline" size={19} color={colors.primary} />
        </View>
      </View>

      <Card style={styles.profileCard} elevated>
        <View style={styles.avatar}>
          <Txt variant="h1" color={colors.white} style={styles.avatarText}>
            {PROFILE.initials}
          </Txt>
        </View>
        <Txt variant="h2" style={styles.name}>
          {PROFILE.name}
        </Txt>
        <Txt variant="caption" color={colors.muted}>
          {PROFILE.npm} · {PROFILE.major}
        </Txt>
        <View style={styles.classPill}>
          <Ionicons name="school-outline" size={12} color={colors.primary} />
          <Txt variant="tiny" color={colors.primary}>
            Kelas {PROFILE.className} · Semester {PROFILE.semester}
          </Txt>
        </View>
      </Card>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Txt variant="h2">{stats.total}</Txt>
          <Txt variant="tiny" color={colors.muted}>
            Total tugas
          </Txt>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Txt variant="h2" color={colors.success}>
            {stats.selesai}
          </Txt>
          <Txt variant="tiny" color={colors.muted}>
            Selesai
          </Txt>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <Txt variant="h2" color={colors.primary}>
            {stats.percent}%
          </Txt>
          <Txt variant="tiny" color={colors.muted}>
            Progres
          </Txt>
        </View>
      </View>

      <Card style={styles.progressCard}>
        <View style={styles.progressHead}>
          <Txt variant="bodySemibold">Progres keseluruhan</Txt>
          <Txt variant="captionMedium" color={colors.primary}>
            {stats.selesai}/{stats.total} selesai
          </Txt>
        </View>
        <ProgressBar
          value={stats.percent}
          trackColor={colors.surfaceAlt}
          color={colors.primary}
          height={9}
        />
      </Card>

      <View style={styles.section}>
        <Txt variant="h3" style={styles.sectionTitle}>
          Informasi Akademik
        </Txt>
        <Card style={styles.infoCard}>
          <InfoRow icon="id-card-outline" label="NPM" value={PROFILE.npm} />
          <View style={styles.separator} />
          <InfoRow icon="school-outline" label="Program Studi" value={PROFILE.major} />
          <View style={styles.separator} />
          <InfoRow icon="people-outline" label="Kelas" value={PROFILE.className} />
          <View style={styles.separator} />
          <InfoRow icon="mail-outline" label="Email" value={PROFILE.email} />
        </Card>
      </View>

      <View style={styles.section}>
        <Txt variant="h3" style={styles.sectionTitle}>
          Tentang Aplikasi
        </Txt>
        <Card style={styles.infoCard}>
          <InfoRow icon="phone-portrait-outline" label="Nama aplikasi" value="Kuliahku" />
          <View style={styles.separator} />
          <InfoRow
            icon="layers-outline"
            label="Versi"
            value={`${Constants.expoConfig?.version ?? '1.0.0'} · Expo SDK 58`}
          />
          <View style={styles.separator} />
          <InfoRow
            icon="code-slash-outline"
            label="Teknologi"
            value="React Native · TypeScript · AsyncStorage"
          />
          <View style={styles.separator} />
          <InfoRow
            icon="color-palette-outline"
            label="Tema"
            value="Kuliah, tugas, dan PR dalam satu tempat."
          />
        </Card>
      </View>

      <View style={styles.section}>
        <Txt variant="h3" style={styles.sectionTitle}>
          Data Demo
        </Txt>
        <Card style={styles.demoCard}>
          <View style={styles.demoText}>
            <Txt variant="bodySemibold">Pulihkan data contoh</Txt>
            <Txt variant="caption" color={colors.muted}>
              Kembalikan daftar tugas ke kondisi awal untuk keperluan demonstrasi UAS.
            </Txt>
          </View>
          <Button
            label="Reset Data"
            variant="soft"
            icon="refresh-outline"
            size="sm"
            onPress={() => setResetVisible(true)}
          />
        </Card>
      </View>

      <Pressable
        style={styles.university}
        onPress={() => showToast('Universitas Internasional Batam', 'info')}
      >
        <Ionicons name="business-outline" size={16} color={colors.muted} />
        <Txt variant="tiny" color={colors.muted} style={styles.universityText}>
          {PROFILE.university} · {PROFILE.course}
        </Txt>
      </Pressable>

      <ConfirmDialog
        visible={resetVisible}
        title="Pulihkan data contoh?"
        message="Semua tugas yang Anda tambahkan akan diganti dengan data awal. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Pulihkan"
        cancelLabel="Batal"
        tone="primary"
        onCancel={() => setResetVisible(false)}
        onConfirm={confirmReset}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  subtitle: {
    marginTop: 3,
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    marginBottom: spacing.md,
  },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    ...shadow,
  },
  avatarText: {
    fontSize: 26,
    letterSpacing: 0.5,
  },
  name: {
    marginBottom: 2,
  },
  classPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
    marginBottom: spacing.sm,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 1,
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: colors.border,
  },
  progressCard: {
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  progressHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  section: {
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  sectionTitle: {
    marginLeft: 2,
  },
  infoCard: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 11,
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    flex: 1,
    gap: 1,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: 46,
  },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  demoText: {
    flex: 1,
    gap: 2,
  },
  university: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.lg,
    marginBottom: spacing.lg,
  },
  universityText: {
    textAlign: 'center',
  },
});
