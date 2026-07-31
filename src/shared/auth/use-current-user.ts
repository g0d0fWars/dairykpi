import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { canEditBullsForSaleBalance, fetchCurrentUser, type CurrentUser } from "./current-user";

export type AuthPermissions = {
  canEditBullsForSaleBalance: boolean;
};

const CURRENT_USER_QUERY_KEY = ["current-user"] as const;
const EMPTY_PERMISSIONS: AuthPermissions = {
  canEditBullsForSaleBalance: false,
};

export function useCurrentUser() {
  return useQuery<CurrentUser | null>({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useAuthPermissions(): AuthPermissions {
  const currentUserQuery = useCurrentUser();

  return useMemo(
    () => ({
      ...EMPTY_PERMISSIONS,
      canEditBullsForSaleBalance: canEditBullsForSaleBalance(currentUserQuery.data),
    }),
    [currentUserQuery.data],
  );
}
