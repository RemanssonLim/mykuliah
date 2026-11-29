import { useState } from 'react';
import { ShieldCheck, Sun, Moon, Bell, Mail } from 'lucide-react';
import { Card, CardHeader, CardBody } from '@/components/Card';
import { AppButton } from '@/components/AppButton';
import { ThemeToggle } from '@/components/ThemeToggle';
import { errorMessage } from '@/utils/format';

export function SettingsScreen() {
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      // Tidak ada fungsi reset data. Hanya preferensi tema yang disimpan otomatis.
      await new Promise((resolve) => setTimeout(resolve, 600));
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="page__header">
        <div>
          <h1 className="page__title">Pengaturan</h1>
          <p className="page__subtitle">Kelola preferensi tampilan dan akun Anda.</p>
        </div>
      </div>

      <Card>
        <CardHeader title="Tampilan" subtitle="Pilih tema aplikasi." />
        <CardBody>
          <div className="col" style={{ gap: 14 }}>
            <div className="row gap-sm">
              <div className="avatar" style={{ width: 40, height: 40, background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                <Sun size={17} />
              </div>
              <div>
                <div className="bold small">Mode terang</div>
                <div className="muted tiny">Latar belakang terang untuk keterbacaan siang hari.</div>
              </div>
              <ThemeToggle />
            </div>
            <div className="row gap-sm">
              <div className="avatar" style={{ width: 40, height: 40, background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)' }}>
                <Moon size={17} />
              </div>
              <div>
                <div className="bold small">Mode gelap</div>
                <div className="muted tiny">Latar belakang gelap untuk kenyamanan mata di malam hari.</div>
              </div>
            </div>
            <div className="note-box mt-md">
              <strong>Catatan:</strong> Pilihan tema disimpan di browser dan tetap berlaku kunjungan berikutnya.
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Akun" subtitle="Informasi dan keamanan akun kampus." />
        <CardBody>
          <div className="col" style={{ gap: 14 }}>
            <div className="info-list">
              <div className="info-row">
                <ShieldCheck size={16} />
                <div><div className="muted tiny">Keamanan</div><div className="bold small">Kata sandi dielola oleh admin kampus.</div></div>
              </div>
              <div className="info-row">
                <Mail size={16} />
                <div><div className="muted tiny">Email</div><div className="bold small">Ubah email melalui admin kampus.</div></div>
              </div>
              <div className="info-row">
                <Bell size={16} />
                <div><div className="muted tiny">Notifikasi</div><div className="bold small">Notifikasi pengumuman diaktifkan.</div></div>
              </div>
            </div>
            <div className="note-box mt-md">
              <strong>Tidak ada opsi reset data.</strong> Data tugas dan progres Anda disimpan pada server dan tidak dapat dihapus dari sini. Hubungi admin kampus untuk permintaan penghapusan data.
            </div>
          </div>
        </CardBody>
        <div style={{ padding: 16, borderTop: '1px solid var(--border)' }}>
          <AppButton loading={saving} onClick={save} disabled={saving}>Simpan perubahan</AppButton>
        </div>
      </Card>
    </>
  );
}
