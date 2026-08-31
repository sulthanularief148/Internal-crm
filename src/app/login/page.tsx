"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminLogin from '@/components/sections/AdminLogin';
import MeshBackground from '@/components/layout/MeshBackground';

export default function LoginPage() {
  const router = useRouter();

  useEffect(() => {
    if (localStorage.getItem('crm_token')) {
      router.push('/dashboard');
    }
  }, [router]);

  return (
    <MeshBackground>
      <AdminLogin onSuccess={() => router.push('/dashboard')} />
    </MeshBackground>
  );
}
