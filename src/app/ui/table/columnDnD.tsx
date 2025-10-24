import React, { CSSProperties, useMemo } from 'react'
import { useRouter } from 'next/navigation';
import { FaSortUp, FaSortDown, FaSort } from "react-icons/fa";

import {
  Cell,
  ColumnDef,
  Header,
  flexRender,
  getCoreRowModel,
    getSortedRowModel,
  useReactTable,
  SortingState,
} from '@tanstack/react-table'

// needed for table body level scope DnD setup
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { restrictToHorizontalAxis } from '@dnd-kit/modifiers'
import {
  arrayMove,
  SortableContext,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable'

// needed for row & cell level scope DnD setup
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

type List = {
  qaId: number;
  question: string;
  answer: string;
   date : Date
};

type Page = {
  data: List[];
  hasNextPage: boolean;
};

const DraggableTableHeader = ({
  header,
}: {
  header: Header<List, unknown>,
}) => {
  const { attributes, isDragging, listeners, setNodeRef, transform } =
    useSortable({
      id: header.column.id,
    })

  const style: CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    position: 'relative',
    transform: CSS.Translate.toString(transform), // translate instead of transform to avoid squishing
    transition: 'width transform 0.2s ease-in-out',
    whiteSpace: 'nowrap',
    width: header.getSize(),
    zIndex: isDragging ? 1 : 0,
  }

  return (
    <th key={header.id} colSpan={header.colSpan} ref={setNodeRef} style={style} >
      {header.isPlaceholder
        ? null
        : <div
        className='flex'
        onDoubleClick={() => header.column.resetSize()}
        ><div
                                className={`
                                  ${header.column.getCanSort()
                                    ? 'cursor-pointer select-none'
                                    : ''} flex items-center justify-center
                                `}
                                onClick={header.column.getToggleSortingHandler()}
                                title={
                                  header.column.getCanSort()
                                    ? header.column.getNextSortingOrder() === 'asc'
                                      ? 'Sort ascending'
                                      : header.column.getNextSortingOrder() === 'desc'
                                        ? 'Sort descending'
                                        : 'Clear sort'
                                    : undefined
                                }
                              >
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                                {
                        {
                          asc: <FaSortUp />,
                          desc: <FaSortDown />,
                        }[header.column.getIsSorted() as string]
                      }
                {header.column.getCanSort() && !header.column.getIsSorted() ? (
                <FaSort />
                ) : null}
                                {/* {{
                                  asc: ' 🔼',
                                  desc: ' 🔽',
                                }[header.column.getIsSorted() as string] ?? null} */}
                              </div>
                              <div className='w-full' {...attributes} {...listeners}>

                              </div>
        <div
                        {...{
                          onMouseDown: header.getResizeHandler(),
                          onTouchStart: header.getResizeHandler(),
                          className: `resizer flex items-center justify-center ${
                            'ltr'
                          } ${
                            header.column.getIsResizing() ? 'isResizing' : ''
                          }
                          ${header.column.getCanSort()
                            ? 'cursor-pointer select-none'
                            : ''}
                          `,
                        }}
                      />
                      
      {/* <button {...attributes} {...listeners}>
        🟰
      </button> */}
      </div>}
    </th>
  )
}

const DragAlongCell = ({ cell }: { cell: Cell<List, unknown> }) => {
    const router = useRouter();
  const { isDragging, setNodeRef, transform } = useSortable({
    id: cell.column.id,
  })
  const cellIndex = cell.getContext().row.original.qaId;
  const style: CSSProperties = {
    opacity: isDragging ? 0.8 : 1,
    position: 'relative',
    transform: CSS.Translate.toString(transform), // translate instead of transform to avoid squishing
    transition: 'width transform 0.2s ease-in-out',
    width: cell.column.getSize(),
    zIndex: isDragging ? 1 : 0,
  }

  return (
    <td style={style} ref={setNodeRef} onClick={()=>router.push(`/mypage/${cellIndex}`)}>
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </td>
  )
}

export default function ColumnDnD({ list }: { list?: Page[] }) {
  const columns = React.useMemo<ColumnDef<List>[]>(
    () =>  [
       {
        accessorKey: 'qaId',
        header: 'NO.',
        id: 'qaId',
        enableSorting : true
      },
      {
        accessorKey: 'question',
        header: '데이터',
        id: 'question',
        enableSorting : false
      },
      {
        accessorKey: 'answer',
        header: '응답',
        id: 'answer',
        enableSorting : false
      },
        {
        accessorKey: 'date',
        header: '일자',
        id: 'date',
        enableSorting : true
      },
    ],
    []
  )

  const data: List[] = React.useMemo(() => {
    if (!list) return [];

    // ✅ Page 구조일 때 flatten
    return list.flatMap(page => page.data);
  }, [list]);

  const [columnOrder, setColumnOrder] = React.useState<string[]>(() =>
    columns.map(c => c.id!)
  )
const [sorting, setSorting] = React.useState<SortingState>([])
//   const rerender = () => setData(() => makeData(20))

const [columnSizing, setColumnSizing] = React.useState<Record<string, number>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = localStorage.getItem('columnSizing');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: {
      columnOrder,
      columnSizing,
      sorting
    },
    onColumnOrderChange: setColumnOrder,

    // 🔹 2️⃣ 리사이징 변경 시 localStorage에 저장
    onColumnSizingChange: (updater) => {
      setColumnSizing((old) => {
        const newState =
          typeof updater === 'function' ? updater(old) : updater;
        localStorage.setItem('columnSizing', JSON.stringify(newState));
        return newState;
      });
    },
    debugTable: true,
    debugHeaders: true,
    debugColumns: true,
  })

  // reorder columns after drag & drop
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (active && over && active.id !== over.id) {
      setColumnOrder(columnOrder => {
        const oldIndex = columnOrder.indexOf(active.id as string)
        const newIndex = columnOrder.indexOf(over.id as string)
        return arrayMove(columnOrder, oldIndex, newIndex) //this is just a splice util
      })
    }
  }

  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  )

  return (
    // NOTE: This provider creates div elements, so don't nest inside of <table> elements
    <DndContext
      collisionDetection={closestCenter}
      modifiers={[restrictToHorizontalAxis]}
      onDragEnd={handleDragEnd}
      sensors={sensors}
    >
      <div>
        <table  {...{
              style: {
                width: table.getCenterTotalSize(),
              },
            }}>
          <thead className='sticky top-0 bg-[#F1F6F9] z-1'>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                <SortableContext
                  items={columnOrder}
                  strategy={horizontalListSortingStrategy}
                >
                  {headerGroup.headers.map(header => (
                    <DraggableTableHeader key={header.id} header={header} />
                  ))}
                </SortableContext>
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map(row => (
              <tr key={row.id}>
                {row.getVisibleCells().map(cell => (
                  <SortableContext
                    key={cell.id}
                    items={columnOrder}
                    strategy={horizontalListSortingStrategy}
                  >
                    <DragAlongCell key={cell.id} cell={cell} />
                  </SortableContext>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DndContext>
  )
}