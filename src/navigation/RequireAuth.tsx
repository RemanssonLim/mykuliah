import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { PageLoader } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { useMe } from '@/hooks/useMe';
import type { Role } from '@/types';

function Forbidden() {
  return (
    <EmptyState
      title="Akses ditolak"
      description="Peran Anda tidak memiliki permission untuk membuka halaman ini."
      action={<span className="badge badge--danger"><ShieldAlert size={13} /> 403 Forbidden</span>}
    />
  );
}

export function RequireAuth({
  children,
  roles,
  permission,
}: {
  children: ReactNode;
  roles?: Role[];
  permission?: string;
}) {
  const { data, isLoading, isError } = useMe();
  if (isLoading) return <PageLoader />;
  if (isError || !data) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(data.role)) return <Forbidden />;
  if (permission && !data.permissions.includes(permission)) return <Forbidden />;
  return <>{children}</>;
}

export function PublicOnly({ children }: { children: ReactNode }) {
  const { data, isLoading } = useMe();
  if (isLoading) return <PageLoader />;
  if (data) return <Navigate to="/beranda" replace />;
  return <>{children}</>;
}
