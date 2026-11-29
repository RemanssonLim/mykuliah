import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { LoginScreen } from '@/screens/LoginScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { TasksScreen } from '@/screens/TasksScreen';
import { DetailScreen } from '@/screens/DetailScreen';
import { ScheduleScreen } from '@/screens/ScheduleScreen';
import { CoursesScreen } from '@/screens/CoursesScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { AnnouncementsScreen } from '@/screens/AnnouncementsScreen';
import { AdminScreen } from '@/screens/AdminScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { NotFoundScreen } from '@/screens/NotFoundScreen';
import { RegisterScreen } from '@/screens/RegisterScreen';
import { LecturerCoursesScreen } from '@/screens/lecturer/LecturerCoursesScreen';
import { LecturerTasksScreen } from '@/screens/lecturer/LecturerTasksScreen';
import { LecturerScheduleScreen } from '@/screens/lecturer/LecturerScheduleScreen';
import { LecturerGradingScreen } from '@/screens/lecturer/LecturerGradingScreen';
import { PublicOnly, RequireAuth } from './RequireAuth';

export function AppNavigator() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/beranda" replace />} />
        <Route path="/login" element={<PublicOnly><LoginScreen /></PublicOnly>} />
        <Route path="/daftar" element={<PublicOnly><RegisterScreen /></PublicOnly>} />

        <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
          <Route path="/beranda" element={<HomeScreen />} />
          <Route path="/tugas" element={<TasksScreen />} />
          <Route path="/tugas/:id" element={<DetailScreen />} />
          <Route path="/praktikum" element={<ScheduleScreen />} />
          <Route path="/matkul" element={<CoursesScreen />} />
          <Route path="/pengumuman" element={<AnnouncementsScreen />} />
          <Route path="/profil" element={<ProfileScreen />} />
          <Route path="/pengaturan" element={<SettingsScreen />} />

          <Route element={<RequireAuth roles={['dosen', 'admin']}><Outlet /></RequireAuth>}>
            <Route path="/dosen/matkul" element={<RequireAuth permission="course.create"><LecturerCoursesScreen /></RequireAuth>} />
            <Route path="/dosen/tugas" element={<RequireAuth permission="task.create"><LecturerTasksScreen /></RequireAuth>} />
            <Route path="/dosen/jadwal" element={<RequireAuth permission="schedule.create"><LecturerScheduleScreen /></RequireAuth>} />
            <Route path="/dosen/penilaian" element={<RequireAuth permission="task.grade"><LecturerGradingScreen /></RequireAuth>} />
          </Route>

          <Route path="/admin" element={<RequireAuth roles={['admin']} permission="role.manage"><AdminScreen /></RequireAuth>} />
        </Route>

        <Route path="*" element={<NotFoundScreen />} />
      </Routes>
    </BrowserRouter>
  );
}
