import React from 'react';
import { ExecutiveWorkspace } from '@/components/growth/layout/ExecutiveWorkspace';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'GrowthOS | Executive Workspace',
  description: 'WebFarm Revenue & Intelligence Command Center',
};

export default function GrowthOSPage() {
  return <ExecutiveWorkspace />;
}
