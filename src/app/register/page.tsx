"use client";

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleOAuthProvider } from '@react-oauth/google';
import AdminLogin from '@/components/sections/AdminLogin';
import MeshBackground from '@/components/layout/MeshBackground';

export default function RegisterPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('crm_token');
    if (token) {
      router.push('/dashboard');
    }
  }, [router]);

  const handleSuccess = (token: string) => {
    router.push('/dashboard');
  };

  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || 'missing-client-id'}>
      <MeshBackground>
        <AdminLogin onSuccess={handleSuccess} initialMode="register" />
      </MeshBackground>
    </GoogleOAuthProvider>
  );
}
