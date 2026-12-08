"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminLogin from '@/components/sections/AdminLogin';

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    if (localStorage.getItem('crm_token')) {
      router.push('/dashboard');
    }
  }, [router]);

  return <AdminLogin onSuccess={() => router.push('/dashboard')} />;
}
