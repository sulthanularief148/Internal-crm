"use client";

import React from 'react';
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart as RechartsLineChart,
  Line,
  AreaChart as RechartsAreaChart,
  Area,
  PieChart as RechartsPieChart,
  Pie,
  Cell
} from 'recharts';

const THEME = {
  text: '#9ca3af',
  grid: '#1f2937',
  tooltipBg: '#111827',
  tooltipBorder: '#374151',
  colors: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#f97316']
};

interface ChartProps {
  data: any[];
  xAxisKey?: string;
  series: { key: string; name: string; color?: string }[];
  height?: number;
}

export function BarChart({ data, xAxisKey = 'name', series, height = 300 }: ChartProps) {
  return (
    <div style={{ height, width: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={THEME.grid} vertical={false} />
          <XAxis dataKey={xAxisKey} stroke={THEME.text} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={THEME.text} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
          <Tooltip 
            contentStyle={{ backgroundColor: THEME.tooltipBg, borderColor: THEME.tooltipBorder, borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: '#fff' }}
          />
          {series.map((s, idx) => (
            <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color || THEME.colors[idx % THEME.colors.length]} radius={[4, 4, 0, 0]} />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function LineChart({ data, xAxisKey = 'name', series, height = 300 }: ChartProps) {
  return (
    <div style={{ height, width: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={THEME.grid} vertical={false} />
          <XAxis dataKey={xAxisKey} stroke={THEME.text} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={THEME.text} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
          <Tooltip 
            contentStyle={{ backgroundColor: THEME.tooltipBg, borderColor: THEME.tooltipBorder, borderRadius: '8px', color: '#fff' }}
          />
          {series.map((s, idx) => (
            <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color || THEME.colors[idx % THEME.colors.length]} strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AreaChart({ data, xAxisKey = 'name', series, height = 300 }: ChartProps) {
  return (
    <div style={{ height, width: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsAreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            {series.map((s, idx) => (
              <linearGradient key={`color${s.key}`} id={`color${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={s.color || THEME.colors[idx % THEME.colors.length]} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={s.color || THEME.colors[idx % THEME.colors.length]} stopOpacity={0}/>
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={THEME.grid} vertical={false} />
          <XAxis dataKey={xAxisKey} stroke={THEME.text} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={THEME.text} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
          <Tooltip 
            contentStyle={{ backgroundColor: THEME.tooltipBg, borderColor: THEME.tooltipBorder, borderRadius: '8px', color: '#fff' }}
          />
          {series.map((s, idx) => (
            <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color || THEME.colors[idx % THEME.colors.length]} fillOpacity={1} fill={`url(#color${s.key})`} strokeWidth={2} />
          ))}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data, height = 300 }: { data: { name: string; value: number; color?: string }[], height?: number }) {
  return (
    <div style={{ height, width: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart>
          <Tooltip 
            contentStyle={{ backgroundColor: THEME.tooltipBg, borderColor: THEME.tooltipBorder, borderRadius: '8px', color: '#fff' }}
            itemStyle={{ color: '#fff' }}
          />
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color || THEME.colors[index % THEME.colors.length]} />
            ))}
          </Pie>
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  );
}
