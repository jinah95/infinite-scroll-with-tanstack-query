import { NextResponse } from 'next/server';

function getRandomDate(start: Date, end: Date) {
  const timestamp = start.getTime() + Math.random() * (end.getTime() - start.getTime());
  const date = new Date(timestamp);
  return date.toISOString().split('T')[0]; // 'YYYY-MM-DD' 형식
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const page = Number(searchParams.get('page')) || 0;

  const MAX_PAGE = 20;
  const datas = Array(400)
    .fill(0)
    .map((_, i) => {
      return {
        qaId: i,
        question: `목 데이터 ${i}`,
        answer: `${i}번째 응답`,
        date: getRandomDate(new Date(2023, 0, 1), new Date(2025, 11, 31)),
      };
    });

  const hasNextPage = MAX_PAGE - 1 > page;

  return NextResponse.json({
    data: datas.slice(page * 20, page * 20 + 20),
    hasNextPage,
  });
}