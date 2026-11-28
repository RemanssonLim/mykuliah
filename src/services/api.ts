import axios from 'axios';
import type { ApiFailure } from '@/types';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Backend membungkus semua respons sukses sebagai { success, message?, data }.
// Interceptor ini membuka envelope agar service menerima payload yang diharapkan.
api.interceptors.response.use(
  (response) => (response.data && typeof response.data === 'object' && 'data' in response.data ? response.data.data : response.data),
  (error: unknown) => {
    const axiosError = axios.isAxiosError<{
      error?: { code?: string; message?: string; details?: unknown };
    }>(error) ? error : null;
    const detail = axiosError?.response?.data?.error;
    const fallbackMessage = axiosError
      ? 'Gagal menghubungi API. Pastikan server API dan MySQL aktif, lalu coba lagi.'
      : 'Terjadi kesalahan. Silakan coba lagi.';
    const failure: ApiFailure = Object.assign(
      new Error(detail?.message ?? fallbackMessage),
      {
        code: detail?.code,
        status: axiosError?.response?.status,
        details: detail?.details,
      },
    );
    return Promise.reject(failure);
  },
);

export async function uploadFile<T>(url: string, formData: FormData, method: 'post' | 'patch' = 'post'): Promise<T> {
  const options = { headers: { 'Content-Type': 'multipart/form-data' } };
  const data = method === 'patch'
    ? await api.patch(url, formData, options)
    : await api.post(url, formData, options);
  // Interceptor sudah membuka envelope; tipe axios tetap mengira ini AxiosResponse.
  return data as unknown as T;
}

export default api;
