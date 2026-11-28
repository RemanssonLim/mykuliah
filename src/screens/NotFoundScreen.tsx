import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '@/components/EmptyState';

export function NotFoundScreen() {
  return (
    <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }}>
      <EmptyState
        title="Halaman tidak ditemukan (404)"
        description="Alamat yang Anda buka tidak tersedia. Kembali ke beranda untuk melanjutkan."
        action={<Link to="/beranda" className="btn btn--primary"><Compass size={16} /> Ke Beranda</Link>}
      />
    </div>
  );
}
