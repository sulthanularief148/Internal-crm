"use client";

import React, { useState, useEffect } from 'react';
import AdminDashboard from '@/components/sections/AdminDashboard';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { useRouter } from 'next/navigation';
import MeshBackground from '@/components/layout/MeshBackground';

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

  if (!adminToken) return <div className="min-h-screen bg-[#030014] text-white flex justify-center items-center">Loading...</div>;

  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || 'missing-client-id'}>
      <MeshBackground>
        <main className="h-screen w-full overflow-hidden flex flex-col text-white">
          <AdminDashboard token={adminToken} />
        </main>
      </MeshBackground>
    </GoogleOAuthProvider>
  );
}
