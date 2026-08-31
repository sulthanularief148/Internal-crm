"use client";

import React from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';

export interface Column<T> {
  header: string;
  accessorKey: keyof T | string;
  cell?: (item: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  onSearch?: (term: string) => void;
  onRowClick?: (item: T) => void;
  loading?: boolean;
}

export function DataTable<T extends { id: string | number }>({
  data,
  columns,
  searchPlaceholder,
  onSearch,
  onRowClick,
  loading
}: DataTableProps<T>) {
  return (
    <div className="glass-panel rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
      {onSearch && (
        <div className="p-4 border-b border-[var(--border)] flex">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder={searchPlaceholder || "Search..."}
              className="w-full bg-[var(--input)] text-[var(--color-text-primary)] border border-transparent focus:border-[var(--primary)] rounded-lg pl-9 pr-4 py-2 text-sm transition"
              onChange={(e) => onSearch(e.target.value)}
            />
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-[var(--color-text-primary)]">
          <thead className="text-[10px] uppercase font-mono bg-white/5 text-[var(--color-text-secondary)]">
            <tr>
              {columns.map((col, i) => (
                <th key={i} className="px-6 py-4">{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-8 text-center text-gray-500">Loading data...</td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-8 text-center text-gray-500 italic">No records found.</td>
              </tr>
            ) : data.map(row => (
              <tr 
                key={row.id} 
                className={`transition ${onRowClick ? 'hover:bg-white/5 cursor-pointer' : ''}`}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((col, i) => (
                  <td key={i} className="px-6 py-4">
                    {col.cell ? col.cell(row) : (row as any)[col.accessorKey]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="p-4 border-t border-[var(--border)] flex justify-between items-center text-xs text-gray-500">
        <div>Showing {data.length} entries</div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 rounded-lg bg-[var(--input)] hover:bg-white/5 transition flex items-center gap-1 disabled:opacity-50" disabled>
            <ChevronLeft className="w-4 h-4" /> Prev
          </button>
          <button className="px-3 py-1.5 rounded-lg bg-[var(--input)] hover:bg-white/5 transition flex items-center gap-1 disabled:opacity-50" disabled>
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
