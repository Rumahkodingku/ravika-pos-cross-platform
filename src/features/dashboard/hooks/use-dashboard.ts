import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/core/query/query-keys';
import { toReadClient } from '@/db/read-models';
import { getDashboardData } from '@/db/read-models/dashboard';
import { useDatabase } from '@/providers/database-provider';

export function useDashboard(date: string) {
  const { client } = useDatabase();

  return useQuery({
    queryKey: queryKeys.dashboard(date),
    queryFn: () => getDashboardData(toReadClient(client), date),
    enabled: Boolean(client && date),
  });
}
