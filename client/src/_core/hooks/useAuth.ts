import { useCallback, useEffect } from "react";
import { startLogin } from "@/const";
import { trpc } from "../trpc";

type UseAuthOptions = {
  /** Redirect to the platform login flow when there is no signed-in user. */
  redirectOnUnauthenticated?: boolean;
};

/**
 * Current-user hook backed by the `auth.me` tRPC query.
 * Returns the Manus platform user (id, name, email, role, loginMethod…)
 * or undefined when signed out.
 */
export function useAuth(options?: UseAuthOptions) {
  const utils = trpc.useUtils();
  const meQuery = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      void utils.auth.me.invalidate();
    },
  });

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // Already signed out — nothing to clean up.
    }
  }, [logoutMutation]);

  const user = meQuery.data ?? undefined;

  useEffect(() => {
    if (options?.redirectOnUnauthenticated && !meQuery.isPending && !user) {
      startLogin();
    }
  }, [options?.redirectOnUnauthenticated, meQuery.isPending, user]);

  return {
    user,
    loading: meQuery.isPending,
    error: meQuery.error,
    isAuthenticated: !!user,
    logout,
  };
}
