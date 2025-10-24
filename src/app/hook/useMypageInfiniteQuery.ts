"use client"

import { useInfiniteQuery } from '@tanstack/react-query';

export const useMypageInfiniteQuery = () => {
  return useInfiniteQuery({
    queryKey: ['mypage'],
    queryFn: async ({ pageParam = 0 }) => {
      const res = await fetch(`/api/mock?page=${pageParam}`);
      const data = await res.json();
      return data;
    },
    initialPageParam : 0,
    placeholderData: (previousData, previousQuery) => previousData,
    staleTime: Infinity,
    // notifyOnChangeProps: ["data"],
    getNextPageParam: (page, allPages) => {
      return page.hasNextPage ? allPages.length : undefined;
    },
  });
};{}