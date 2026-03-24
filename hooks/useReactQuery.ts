'use client'

import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query'
import { useCallback } from 'react'

// Fetch wrapper with error handling
async function fetchApi<T>(
  url: string, 
  options?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }))
    throw new Error(error.message || `HTTP error! status: ${response.status}`)
  }

  return response.json()
}

// Query Keys factory
export const queryKeys = {
  // Courier queries
  courier: {
    all: ['courier'] as const,
    dashboard: () => [...queryKeys.courier.all, 'dashboard'] as const,
    jobs: (filters?: string) => [...queryKeys.courier.all, 'jobs', filters] as const,
    job: (id: string) => [...queryKeys.courier.all, 'job', id] as const,
    profile: () => [...queryKeys.courier.all, 'profile'] as const,
    earnings: (period?: string) => [...queryKeys.courier.all, 'earnings', period] as const,
    achievements: () => [...queryKeys.courier.all, 'achievements'] as const,
    ratings: (period?: string) => [...queryKeys.courier.all, 'ratings', period] as const,
    notifications: () => [...queryKeys.courier.all, 'notifications'] as const,
    messages: () => [...queryKeys.courier.all, 'messages'] as const,
    availableJobs: () => [...queryKeys.courier.all, 'availableJobs'] as const,
  },
  // Admin queries
  admin: {
    all: ['admin'] as const,
    dashboard: () => [...queryKeys.admin.all, 'dashboard'] as const,
    deliveries: (filters?: string) => [...queryKeys.admin.all, 'deliveries', filters] as const,
    couriers: (filters?: string) => [...queryKeys.admin.all, 'couriers', filters] as const,
    customers: (filters?: string) => [...queryKeys.admin.all, 'customers', filters] as const,
    issues: (filters?: string) => [...queryKeys.admin.all, 'issues', filters] as const,
  },
  // Common queries
  common: {
    all: ['common'] as const,
    config: (key?: string) => [...queryKeys.common.all, 'config', key] as const,
  }
}

// Default query options
export const defaultQueryOptions = {
  staleTime: 60 * 1000, // 1 minute
  gcTime: 5 * 60 * 1000, // 5 minutes (formerly cacheTime)
  retry: 1,
  refetchOnWindowFocus: false,
}

// Hook for GET requests with React Query
export function useFetchQuery<TData>(
  queryKey: readonly unknown[],
  url: string,
  options?: Omit<UseQueryOptions<TData, Error, TData, readonly unknown[]>, 'queryKey' | 'queryFn'>
) {
  return useQuery<TData, Error>({
    ...defaultQueryOptions,
    ...options,
    queryKey,
    queryFn: () => fetchApi<TData>(url) as Promise<TData>,
  })
}

// Hook for courier dashboard data
export function useCourierDashboard() {
  return useFetchQuery(
    queryKeys.courier.dashboard(),
    '/api/courier/dashboard',
    {
      staleTime: 30 * 1000, // 30 seconds for dashboard
    }
  )
}

// Hook for courier jobs
export function useCourierJobs(status?: string) {
  const url = status ? `/api/courier/jobs?status=${status}` : '/api/courier/jobs'
  
  return useFetchQuery(
    queryKeys.courier.jobs(status),
    url,
    {
      staleTime: 30 * 1000,
    }
  )
}

// Hook for courier profile
export function useCourierProfile() {
  return useFetchQuery(
    queryKeys.courier.profile(),
    '/api/courier/profile',
    {
      staleTime: 60 * 1000, // 1 minute
    }
  )
}

// Hook for courier earnings
export function useCourierEarnings(period: string = 'week') {
  return useFetchQuery(
    queryKeys.courier.earnings(period),
    `/api/courier/earnings?period=${period}`,
    {
      staleTime: 30 * 1000,
    }
  )
}

// Hook for courier achievements
export function useCourierAchievements() {
  return useFetchQuery(
    queryKeys.courier.achievements(),
    '/api/courier/achievements',
    {
      staleTime: 60 * 1000,
    }
  )
}

// Hook for courier ratings
export function useCourierRatings(period: string = 'all') {
  return useFetchQuery(
    queryKeys.courier.ratings(period),
    `/api/courier/ratings?period=${period}`,
    {
      staleTime: 30 * 1000,
    }
  )
}

// Hook for courier notifications
export function useCourierNotifications() {
  return useFetchQuery(
    queryKeys.courier.notifications(),
    '/api/courier/notifications',
    {
      staleTime: 15 * 1000, // 15 seconds for notifications
    }
  )
}

// Hook for available jobs
export function useAvailableJobs() {
  return useFetchQuery(
    queryKeys.courier.availableJobs(),
    '/api/courier/jobs/available',
    {
      staleTime: 10 * 1000, // 10 seconds - jobs can be taken quickly
      refetchInterval: 30 * 1000, // Auto-refetch every 30 seconds
    }
  )
}

// Generic mutation hook
export function useApiMutation<TData, TVariables>(
  url: string,
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST',
  options?: Omit<UseMutationOptions<TData, Error, TVariables, unknown>, 'mutationFn'>
) {
  const queryClient = useQueryClient()

  return useMutation<TData, Error, TVariables>({
    ...options,
    mutationFn: async (variables) => {
      const response = await fetch(url, {
        method,
        body: JSON.stringify(variables),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }))
        throw new Error(error.message || `HTTP error! status: ${response.status}`)
      }

      return response.json()
    },
    onSuccess: (...args) => {
      // Invalidate related queries on success
      queryClient.invalidateQueries()
      options?.onSuccess?.(...args)
    },
  })
}

// Hook for prefetching data
export function usePrefetchQuery() {
  const queryClient = useQueryClient()

  const prefetch = useCallback(
    async <TData>(queryKey: readonly unknown[], url: string) => {
      await queryClient.prefetchQuery<TData, Error>({
        queryKey,
        queryFn: () => fetchApi<TData>(url),
        staleTime: 60 * 1000,
      })
    },
    [queryClient]
  )

  return { prefetch }
}

// Hook for optimistic updates
export function useOptimisticUpdate<TData>() {
  const queryClient = useQueryClient()

  const optimisticUpdate = useCallback(
    async <TData>(
      queryKey: readonly unknown[],
      updateFn: (oldData: TData | undefined) => TData,
      newData: TData
    ) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey })

      // Snapshot the previous value
      const previousData = queryClient.getQueryData<TData>(queryKey)

      // Optimistically update to the new value
      queryClient.setQueryData<TData>(queryKey, updateFn(previousData))

      // Return a context object with the snapshotted value
      return { previousData }
    },
    [queryClient]
  )

  const rollback = useCallback(
    <TData>(queryKey: readonly unknown[], previousData: TData | undefined) => {
      queryClient.setQueryData<TData>(queryKey, previousData)
    },
    [queryClient]
  )

  return { optimisticUpdate, rollback }
}

export default useFetchQuery
