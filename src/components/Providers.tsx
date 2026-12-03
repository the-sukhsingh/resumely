"use client"
import React, { useState } from 'react'
import { ThemeProvider } from './theme/ThemeProvider'
import { TooltipProvider } from './ui/tooltip'
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { SessionProvider } from "@/lib/auth-client";

import { AuthProvider } from '@/context/AuthContext';
import type { getInitialAuth } from '@/server/session';

const Providers = ({ children, initialAuth }: { children: React.ReactNode; initialAuth: Awaited<ReturnType<typeof getInitialAuth>> }) => {
    const [convex] = useState(() => new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!));
    return (
        <ThemeProvider>
            <TooltipProvider>
                <ConvexProvider client={convex}>
                    <SessionProvider session={initialAuth.session}>
                        <AuthProvider initialUser={initialAuth.user}>
                            {children}
                        </AuthProvider>
                    </SessionProvider>
                </ConvexProvider>
            </TooltipProvider>
        </ThemeProvider>
    )
}

export default Providers
