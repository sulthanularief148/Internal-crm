"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import MeshBackground from '@/components/layout/MeshBackground';

export default function Home() {
  return (
    <MeshBackground>
      <div className="min-h-screen flex flex-col items-center justify-center text-white px-4">
        
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl text-center z-10 relative"
        >
          {/* Glass Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="inline-block px-4 py-1.5 mb-6 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-medium tracking-wide text-purple-200"
          >
            WebFarm Enterprise OS 🚀
          </motion.div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-8 leading-tight">
            Manage your <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">Enterprise</span> <br className="hidden md:block"/> at the speed of light.
          </h1>
          
          <p className="text-lg md:text-xl text-gray-300 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
            The ultimate glassmorphic dashboard for your CRM, Projects, Finance, and Lead Intelligence. Fully animated, deeply integrated.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 rounded-full bg-white text-gray-900 font-bold tracking-wide shadow-[0_0_40px_rgba(255,255,255,0.3)] transition"
              >
                Get Started for Free
              </motion.button>
            </Link>
            <Link href="/login">
              <motion.button 
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.15)" }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 rounded-full bg-white/5 backdrop-blur-md border border-white/20 text-white font-medium hover:bg-white/10 transition"
              >
                Sign In to Portal
              </motion.button>
            </Link>
          </div>
        </motion.div>

      </div>
    </MeshBackground>
  );
}
