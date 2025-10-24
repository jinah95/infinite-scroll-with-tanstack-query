import React from 'react'
import { FaSortUp, FaSortDown, FaSort } from "react-icons/fa";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingFn,
  SortingState,
  useReactTable,
} from '@tanstack/react-table'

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

//custom sorting logic for one of our enum columns
// const sortStatusFn: SortingFn<List> = (rowA, rowB, _columnId) => {
//   const statusA = rowA.original.status
//   const statusB = rowB.original.status
//   const statusOrder = ['single', 'complicated', 'relationship']
//   return statusOrder.indexOf(statusA) - statusOrder.indexOf(statusB)
// }

export function Sorting({ list }: { list?: Page[] }) {
  const columns = React.useMemo<ColumnDef<List>[]>(
    () => [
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
//   const rerender = React.useReducer(() => ({}), {})[1]

  const [sorting, setSorting] = React.useState<SortingState>([])

  const data: List[] = React.useMemo(() => {
     if (!list) return [];
 
     // ✅ Page 구조일 때 flatten
     return list.flatMap(page => page.data);
   }, [list]);

  const table = useReactTable({
    columns,
    data,
    debugTable: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(), //client-side sorting
    onSortingChange: setSorting, //optionally control sorting state in your own scope for easy access
    // sortingFns: {
    //   sortStatusFn, //or provide our custom sorting function globally for all columns to be able to use
    // },
    //no need to pass pageCount or rowCount with client-side pagination as it is calculated automatically
    state: {
      sorting,
    },
    // autoResetPageIndex: false, // turn off page index reset when sorting or filtering - default on/true
    // enableMultiSort: false, //Don't allow shift key to sort multiple columns - default on/true
    // enableSorting: false, // - default on/true
    // enableSortingRemoval: false, //Don't allow - default on/true
    // isMultiSortEvent: (e) => true, //Make all clicks multi-sort - default requires `shift` key
    // maxMultiSortColCount: 3, // only allow 3 columns to be sorted at once - default is Infinity
  })

  return (
    <div className="p-2">
      <div className="h-2" />
      <table>
        <thead>
          {table.getHeaderGroups().map(headerGroup => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map(header => {
                return (
                  <th key={header.id} colSpan={header.colSpan}>
                    {header.isPlaceholder ? null : (
                      <div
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
                    )}
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table
            .getRowModel()
            .rows.map(row => {
              return (
                <tr key={row.id}>
                  {row.getVisibleCells().map(cell => {
                    return (
                      <td key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
        </tbody>
      </table>
      <div>{table.getRowModel().rows.length.toLocaleString()} Rows</div>
      <pre>{JSON.stringify(sorting, null, 2)}</pre>
    </div>
  )
}