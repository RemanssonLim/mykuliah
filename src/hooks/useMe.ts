import { useQuery } from '@tanstack/react-query';
import { authService } from '@/services/authService';
import type { AuthUser } from '@/types';

/** Profil pengguna yang sedang login. Dipakai bersama oleh guard rute dan layar. */
export function useMe() {
  return useQuery<AuthUser>({
    queryKey: ['me'],
    queryFn: authService.me,
    retry: false,
    staleTime: Infinity,
  });
}
