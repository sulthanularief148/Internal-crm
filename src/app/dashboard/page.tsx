"use client";

import React, { useState, useEffect } from 'react';
import AdminDashboard from '@/components/sections/AdminDashboard';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const [adminToken, setAdminToken] = useState('');
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('crm_token');
    if (token) {
      setAdminToken(token);
    } else {
      router.push('/login');
    }
  }, [router]);

  if (!adminToken) {
    return (
      <div className="min-h-screen flex justify-center items-center text-zinc-500 text-sm">
        Loading…
      </div>
    );
  }

  return <AdminDashboard token={adminToken} />;
}
