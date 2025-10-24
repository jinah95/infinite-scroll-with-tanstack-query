"use client"

import { useInView } from 'react-intersection-observer';
import {
  useMypageInfiniteQuery } from '../hook/useMypageInfiniteQuery';
import { useEffect } from 'react';  
import { useRouter } from 'next/navigation';
import ColumnDnD from '../ui/table/columnDnD';
import Resizing from '../ui/table/resizing';
import { Sorting } from '../ui/table/sorting';

export default function MyPage() {
  const { data: mockDatas, fetchNextPage } = useMypageInfiniteQuery();
  const router = useRouter();

  const { ref, inView } = useInView({
    threshold : 0.5,
  rootMargin: '0px 0px 200px 0px', // 아래 200px 도달 전에 미리 inView true
});

 useEffect(() => {
  if (inView) {
    fetchNextPage();
  }
}, [inView]);

  if (!mockDatas) return <div>로딩중...</div>;

  return (
        <>
      <ColumnDnD list={mockDatas.pages} />
      {/* <Sorting list={mockDatas.pages} /> */}
      {/* <Resizing list={mockDatas.pages}/> */}
      <div ref={ref} style={{ height: '20px' }}>
        제가 보인다면 무한스크롤이 동작할 거예요.
      </div>
    </>
  )
}