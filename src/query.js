import { QueryClient } from '@tanstack/react-query';

// App-wide TanStack Query client: identity and learning-data queries cache
// forever per page load; mutations retry nothing by design.
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: Infinity, retry: 0 }, mutations: { retry: 0 } },
});