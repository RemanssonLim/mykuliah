import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Plus, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { itemService, type UserInput } from '@/services/itemService';
import { Card, CardHeader, CardBody } from '@/components/Card';
import { AppButton } from '@/components/AppButton';
import { AppInput, AppSelect } from '@/components/AppInput';
import { Modal } from '@/components/Modal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { errorMessage, formatDateTime } from '@/utils/format';
import { ROLES } from '@/constants/config';
import type { ActivityLog, AdminUser, Category, Course, Permission, RoleRow } from '@/types';

type Tab = 'users' | 'roles' | 'categories' | 'courses' | 'announcements' | 'logs';
const TABS: Array<{ value: Tab; label: string }> = [
  { value: 'users', label: 'Users' },
  { value: 'roles', label: 'Role & Permission' },
  { value: 'categories', label: 'Kategori' },
  { value: 'courses', label: 'Mata Kuliah' },
  { value: 'announcements', label: 'Pengumuman' },
  { value: 'logs', label: 'Log Aktivitas' },
];

export function AdminScreen() {
  const [tab, setTab] = useState<Tab>('users');

  return (
    <>
      <div className="page__header">
        <div>
          <h1 className="page__title">Halaman Admin</h1>
          <p className="page__subtitle">Kelola pengguna, hak akses, master data, dan aktivitas.</p>
        </div>
        <span className="badge badge--danger"><ShieldCheck size={13} /> /admin · terproteksi</span>
      </div>
      <div className="tabs" role="tablist" aria-label="Menu admin">
        {TABS.map((item) => (
          <button key={item.value} role="tab" aria-selected={tab === item.value} className={`tab ${tab === item.value ? 'tab--active' : ''}`} onClick={() => setTab(item.value)}>{item.label}</button>
        ))}
      </div>
      {tab === 'users' && <UsersTab />}
      {tab === 'roles' && <RolesTab />}
      {tab === 'categories' && <CategoriesTab />}
      {tab === 'courses' && <CoursesTab />}
      {tab === 'announcements' && <AdminAnnouncementsTab />}
      {tab === 'logs' && <LogsTab />}
    </>
  );
}

function useInvalidate() {
  const queryClient = useQueryClient();
  return (key: string) => void queryClient.invalidateQueries({ queryKey: [key] });
}

/* ------------------------------- USERS ------------------------------- */
const userSchema = z.object({
  fullName: z.string().trim().min(2, 'Minimal 2 karakter.'),
  email: z.string().trim().email('Email tidak valid.'),
  password: z.string().min(8, 'Minimal 8 karakter.').optional().or(z.literal('')),
  roleId: z.coerce.number().int().positive(),
  nimOrNidn: z.string().trim().max(40).optional(),
  major: z.string().trim().max(120).optional(),
  className: z.string().trim().max(40).optional(),
  semesterCode: z.string().trim().regex(/^$|^((19|20)\d{2}[12])$/, 'Format: 20261 atau 20252.').optional(),
  phone: z.string().trim().max(30).optional(),
  needsValidation: z.boolean().optional(),
});
type UserFormValues = z.infer<typeof userSchema>;

function UsersTab() {
  const invalidate = useInvalidate();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<AdminUser | null>(null);

  const query = useQuery<AdminUser[]>({
    queryKey: ['admin-users', search, role],
    queryFn: () => itemService.adminUsers({ search: search || undefined, role: role || undefined }),
  });
  const rolesQuery = useQuery<RoleRow[]>({ queryKey: ['meta-roles'], queryFn: itemService.roles });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: { fullName: '', email: '', password: '', roleId: 0, needsValidation: false },
  });

  const mutation = useMutation({
    mutationFn: async (values: UserFormValues) => {
      const body: UserInput = {
        fullName: values.fullName,
        email: values.email,
        roleId: Number(values.roleId),
        nimOrNidn: values.nimOrNidn || null,
        major: values.major || null,
        className: values.className || null,
        semesterCode: values.semesterCode || null,
        phone: values.phone || null,
        needsValidation: Boolean(values.needsValidation),
      };
      if (editing) {
        await itemService.adminUpdateUser(editing.id, body);
      } else {
        if (!values.password) throw new Error('Password wajib diisi untuk user baru.');
        await itemService.adminCreateUser({ ...body, password: values.password });
      }
    },
    onSuccess: () => {
      toast.success(editing ? 'User diperbarui.' : 'User dibuat.');
      setEditing(null); setCreating(false); invalidate('admin-users');
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => itemService.adminDeleteUser(id),
    onSuccess: () => { toast.success('User dihapus.'); setDeleting(null); invalidate('admin-users'); },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const openForm = (user?: AdminUser) => {
    reset(user ? {
      fullName: user.fullName, email: user.email, password: '', roleId: user.roleId,
      nimOrNidn: user.nimOrNidn ?? '', major: user.major ?? '', className: user.className ?? '',
      semesterCode: user.semesterCode ?? '', phone: user.phone ?? '', needsValidation: Boolean(user.needsValidation),
    } : { fullName: '', email: '', password: '', roleId: rolesQuery.data?.[0]?.id ?? 0, needsValidation: false });
    if (user) setEditing(user); else setCreating(true);
  };

  if (query.isLoading) return <LoadingState rows={4} />;
  if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />;

  return (
    <Card>
      <CardHeader
        title={`Daftar user (${query.data?.length ?? 0})`}
        action={<AppButton size="sm" icon={<Plus size={15} />} onClick={() => openForm()}>Tambah User</AppButton>}
      />
      <CardBody>
        <div className="filter-bar">
          <div className="filter-bar__search">
            <Search size={16} aria-hidden />
            <label className="sr-only" htmlFor="admin-user-search">Cari user</label>
            <input id="admin-user-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama, NIM, atau email…" />
          </div>
          <select className="select" value={role} onChange={(event) => setRole(event.target.value)} aria-label="Filter role">
            <option value="">Semua role</option>
            {ROLES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
        {(query.data ?? []).length === 0 ? <EmptyState title="Tidak ada user" description="Ubah pencarian atau tambah user baru." /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Nama</th><th>NIM/NIDN</th><th>Role</th><th>Kelas / Semester</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {query.data?.map((user) => (
                  <tr key={user.id}>
                    <td><strong>{user.fullName}</strong><div className="muted tiny">{user.email}</div></td>
                    <td>{user.nimOrNidn ?? <span className="muted">—</span>}</td>
                    <td><span className="badge badge--primary">{user.roleName}</span></td>
                    <td>{user.className ?? <span className="muted tiny">perlu validasi</span>}<div className="muted tiny">{user.semesterCode ?? '—'}</div></td>
                    <td><span className={`badge ${user.status === 'active' ? 'badge--success' : 'badge--danger'}`}>{user.status}</span>{Boolean(user.needsValidation) && <div className="badge badge--warning tiny mt-sm">Perlu validasi</div>}</td>
                    <td><div className="table__actions"><AppButton variant="ghost" size="sm" onClick={() => openForm(user)}>Edit</AppButton><AppButton variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setDeleting(user)} aria-label={`Hapus ${user.fullName}`} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>

      <Modal
        open={creating || Boolean(editing)}
        onClose={() => { setCreating(false); setEditing(null); }}
        title={editing ? 'Edit user' : 'Tambah user'}
        footer={<><AppButton variant="ghost" onClick={() => { setCreating(false); setEditing(null); }}>Batal</AppButton><AppButton type="submit" form="user-form" loading={mutation.isPending}>Simpan</AppButton></>}
      >
        <form id="user-form" className="form-grid" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
          <AppInput label="Nama lengkap" error={errors.fullName?.message} {...register('fullName')} />
          <AppInput label="Email" type="email" error={errors.email?.message} {...register('email')} />
          <AppSelect label="Role" options={(rolesQuery.data ?? []).map((item) => ({ value: item.id, label: item.name }))} error={errors.roleId?.message} {...register('roleId')} />
          <AppInput label="NIM / NIDN" error={errors.nimOrNidn?.message} {...register('nimOrNidn')} />
          <AppInput label="Jurusan" error={errors.major?.message} {...register('major')} />
          <AppInput label="Kelas" error={errors.className?.message} {...register('className')} />
          <AppInput label="Semester" placeholder="20261" error={errors.semesterCode?.message} {...register('semesterCode')} />
          <AppInput label="Telepon" error={errors.phone?.message} {...register('phone')} />
          <AppInput label={editing ? 'Password baru (opsional)' : 'Password'} type="password" error={errors.password?.message} {...register('password')} />
          <label className="checkbox-row"><input type="checkbox" {...register('needsValidation')} /> Tandai perlu validasi</label>
        </form>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} message={`User "${deleting?.fullName ?? ''}" akan dinonaktifkan (soft delete).`} loading={deleteMutation.isPending} onCancel={() => setDeleting(null)} onConfirm={() => deleting && deleteMutation.mutate(deleting.id)} />
    </Card>
  );
}

/* ------------------------------- ROLES ------------------------------- */
function RolesTab() {
  const invalidate = useInvalidate();
  const rolesQuery = useQuery<RoleRow[]>({ queryKey: ['admin-roles'], queryFn: itemService.adminRoles });
  const permissionsQuery = useQuery<Permission[]>({ queryKey: ['admin-permissions'], queryFn: itemService.permissions });
  const [selected, setSelected] = useState<RoleRow | null>(null);
  const [checked, setChecked] = useState<number[]>([]);
  const [creating, setCreating] = useState(false);
  const [roleName, setRoleName] = useState('');
  const [roleDescription, setRoleDescription] = useState('');

  const savePermissions = useMutation({
    mutationFn: () => itemService.adminUpdateRolePermissions(selected!.id, checked),
    onSuccess: () => { toast.success('Permission diperbarui.'); setSelected(null); invalidate('admin-roles'); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const createRole = useMutation({
    mutationFn: () => itemService.adminCreateRole({ name: roleName, description: roleDescription || null }),
    onSuccess: () => { toast.success('Role dibuat.'); setCreating(false); setRoleName(''); setRoleDescription(''); invalidate('admin-roles'); },
    onError: (error) => toast.error(errorMessage(error)),
  });

  if (rolesQuery.isLoading) return <LoadingState rows={3} />;
  if (rolesQuery.isError) return <ErrorState message={errorMessage(rolesQuery.error)} onRetry={() => void rolesQuery.refetch()} />;

  return (
    <Card>
      <CardHeader title="Role & permission" action={<AppButton size="sm" icon={<Plus size={15} />} onClick={() => setCreating(true)}>Tambah Role</AppButton>} />
      <CardBody>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Role</th><th>Deskripsi</th><th>Jumlah permission</th><th>Aksi</th></tr></thead>
            <tbody>
              {rolesQuery.data?.map((role) => (
                <tr key={role.id}>
                  <td><strong style={{ textTransform: 'capitalize' }}>{role.name}</strong></td>
                  <td className="muted">{role.description ?? '—'}</td>
                  <td>{role.permissionCodes ? role.permissionCodes.split(',').length : 0}</td>
                  <td><AppButton variant="soft" size="sm" onClick={() => { setSelected(role); setChecked(role.permissionCodes ? role.permissionCodes.split(',').map((code) => permissionsQuery.data?.find((p) => p.code === code)?.id ?? 0).filter(Boolean) : []); }}>Kelola</AppButton></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Permission: ${selected?.name ?? ''}`}
        wide
        footer={<><AppButton variant="ghost" onClick={() => setSelected(null)}>Batal</AppButton><AppButton type="button" loading={savePermissions.isPending} onClick={() => savePermissions.mutate()}>Simpan</AppButton></>}
      >
        <div className="grid grid--two">
          {(permissionsQuery.data ?? []).map((permission) => (
            <label className="checkbox-row" key={permission.id}>
              <input type="checkbox" checked={checked.includes(permission.id)} onChange={(event) => setChecked((current) => event.target.checked ? [...current, permission.id] : current.filter((id) => id !== permission.id))} />
              <span><strong className="tiny">{permission.code}</strong><br /><span className="muted tiny">{permission.description}</span></span>
            </label>
          ))}
        </div>
      </Modal>

      <Modal open={creating} onClose={() => setCreating(false)} title="Tambah role" footer={<><AppButton variant="ghost" onClick={() => setCreating(false)}>Batal</AppButton><AppButton loading={createRole.isPending} disabled={roleName.trim().length < 2} onClick={() => createRole.mutate()}>Simpan</AppButton></>}>
        <div className="col">
          <AppInput label="Nama role" value={roleName} onChange={(event) => setRoleName(event.target.value)} placeholder="mis. asisten" />
          <AppInput label="Deskripsi" value={roleDescription} onChange={(event) => setRoleDescription(event.target.value)} />
        </div>
      </Modal>
    </Card>
  );
}

/* ----------------------------- CATEGORIES ---------------------------- */
const categorySchema = z.object({ name: z.string().trim().min(2, 'Minimal 2 karakter.'), isArchiveOrNonProdi: z.boolean().optional() });
type CategoryValues = z.infer<typeof categorySchema>;

function CategoriesTab() {
  const invalidate = useInvalidate();
  const query = useQuery<Category[]>({ queryKey: ['admin-categories'], queryFn: itemService.adminCategories });
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CategoryValues>({ resolver: zodResolver(categorySchema), defaultValues: { name: '', isArchiveOrNonProdi: false } });

  const mutation = useMutation({
    mutationFn: async (values: CategoryValues) => {
      const body = { name: values.name, isArchiveOrNonProdi: Boolean(values.isArchiveOrNonProdi) };
      if (editing) await itemService.adminUpdateCategory(editing.id, body); else await itemService.adminCreateCategory(body);
    },
    onSuccess: () => { toast.success('Kategori tersimpan.'); setEditing(null); setCreating(false); invalidate('admin-categories'); invalidate('categories'); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: number) => itemService.adminDeleteCategory(id),
    onSuccess: () => { toast.success('Kategori dihapus.'); setDeleting(null); invalidate('admin-categories'); },
    onError: (error) => toast.error(errorMessage(error)),
  });

  if (query.isLoading) return <LoadingState rows={4} />;
  if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />;

  return (
    <Card>
      <CardHeader title={`Kategori (${query.data?.length ?? 0})`} action={<AppButton size="sm" icon={<Plus size={15} />} onClick={() => { reset({ name: '', isArchiveOrNonProdi: false }); setCreating(true); }}>Tambah Kategori</AppButton>} />
      <CardBody>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Nama kategori</th><th>Jenis</th><th>Jumlah mata kuliah</th><th>Aksi</th></tr></thead>
            <tbody>
              {query.data?.map((category) => (
                <tr key={category.id}>
                  <td><strong>{category.name}</strong></td>
                  <td>{category.isArchiveOrNonProdi ? <span className="badge badge--warning">Arsip / non-prodi</span> : <span className="badge badge--outline">Prodi</span>}</td>
                  <td>{category.courseCount ?? 0}</td>
                  <td><div className="table__actions"><AppButton variant="ghost" size="sm" onClick={() => { setEditing(category); reset({ name: category.name, isArchiveOrNonProdi: Boolean(category.isArchiveOrNonProdi) }); }}>Edit</AppButton><AppButton variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setDeleting(category)} aria-label={`Hapus ${category.name}`} /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
      <Modal open={creating || Boolean(editing)} onClose={() => { setCreating(false); setEditing(null); }} title={editing ? 'Edit kategori' : 'Tambah kategori'} footer={<><AppButton variant="ghost" onClick={() => { setCreating(false); setEditing(null); }}>Batal</AppButton><AppButton type="submit" form="category-form" loading={mutation.isPending}>Simpan</AppButton></>}>
        <form id="category-form" className="col" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
          <AppInput label="Nama kategori" error={errors.name?.message} {...register('name')} />
          <label className="checkbox-row"><input type="checkbox" {...register('isArchiveOrNonProdi')} /> Tandai sebagai arsip / non-prodi</label>
        </form>
      </Modal>
      <ConfirmDialog open={Boolean(deleting)} message={`Kategori "${deleting?.name ?? ''}" akan dihapus jika tidak digunakan mata kuliah.`} loading={deleteMutation.isPending} onCancel={() => setDeleting(null)} onConfirm={() => deleting && deleteMutation.mutate(deleting.id)} />
    </Card>
  );
}

/* ------------------------------ COURSES ------------------------------ */
function CoursesTab() {
  const query = useQuery<Course[]>({ queryKey: ['admin-courses'], queryFn: itemService.adminCourses });
  if (query.isLoading) return <LoadingState rows={4} />;
  if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />;
  return (
    <Card>
      <CardHeader title="Semua mata kuliah" />
      <CardBody>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Mata kuliah</th><th>Kategori</th><th>Semester</th><th>SKS</th><th>Penandaan</th></tr></thead>
            <tbody>
              {query.data?.map((course) => (
                <tr key={course.id}>
                  <td><strong>{course.courseName}</strong><div className="muted tiny">{course.lecturerName ?? 'Belum ada pengampu'}</div></td>
                  <td>{course.categoryName}</td><td>{course.semesterCode}</td><td>{course.credits}</td>
                  <td><div className="row gap-sm wrap">{Number(course.isLab) === 1 && <span className="badge badge--info">Lab.</span>}{Number(course.needsValidation) === 1 && <span className="badge badge--warning">Perlu validasi</span>}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}

/* --------------------------- ANNOUNCEMENTS --------------------------- */
function AdminAnnouncementsTab() {
  const queryClient = useQueryClient();
  const query = useQuery<Array<{ id: number; title: string; message: string; createdAt: string }>>({
    queryKey: ['admin-announcements'],
    queryFn: async () => {
      const items = await itemService.announcements();
      return items.map(({ id, title, message, createdAt }) => ({ id, title, message, createdAt }));
    },
  });
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const mutation = useMutation({
    mutationFn: () => itemService.createAnnouncement({ title, message, courseId: null, targetClass: null }),
    onSuccess: () => { toast.success('Pengumuman umum diterbitkan.'); setTitle(''); setMessage(''); void queryClient.invalidateQueries({ queryKey: ['admin-announcements'] }); void queryClient.invalidateQueries({ queryKey: ['announcements'] }); },
    onError: (error) => toast.error(errorMessage(error)),
  });
  return (
    <Card>
      <CardHeader title="Pengumuman umum" />
      <CardBody>
        <div className="col">
          <AppInput label="Judul" value={title} onChange={(event) => setTitle(event.target.value)} />
          <AppInput label="Pesan" value={message} onChange={(event) => setMessage(event.target.value)} />
          <AppButton loading={mutation.isPending} disabled={!title.trim() || !message.trim()} onClick={() => mutation.mutate()}>Terbitkan</AppButton>
          <div className="table-wrap mt-md">
            <table className="table"><thead><tr><th>Judul</th><th>Pesan</th><th>Waktu</th></tr></thead><tbody>
              {query.data?.map((item) => <tr key={item.id}><td><strong>{item.title}</strong></td><td className="muted">{item.message}</td><td className="muted tiny">{formatDateTime(item.createdAt)}</td></tr>)}
            </tbody></table>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

/* -------------------------------- LOGS -------------------------------- */
function LogsTab() {
  const query = useQuery<ActivityLog[]>({ queryKey: ['admin-logs'], queryFn: itemService.adminLogs });
  if (query.isLoading) return <LoadingState rows={4} />;
  if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />;
  return (
    <Card>
      <CardHeader title="Log aktivitas dasar" />
      <CardBody>
        {(query.data ?? []).length === 0 ? <EmptyState title="Belum ada aktivitas" description="Aktivitas pengguna akan tercatat di sini." /> : (
          <div className="table-wrap"><table className="table"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aktivitas</th></tr></thead><tbody>
            {query.data?.map((log) => <tr key={log.id}><td className="muted tiny nowrap">{formatDateTime(log.createdAt)}</td><td>{log.userName ?? 'Sistem'}</td><td>{log.message}</td></tr>)}
          </tbody></table></div>
        )}
      </CardBody>
    </Card>
  );
}
