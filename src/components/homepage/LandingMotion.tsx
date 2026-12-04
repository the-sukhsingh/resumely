import { useEffect } from 'react';
import { setupLandingMotion } from '@/lib/landing-motion';

export default function LandingMotion() {
  useEffect(() => {
    const root = document.getElementById('main-content');
    if (root) return setupLandingMotion(root);
  }, []);
  return null;
}
