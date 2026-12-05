import { Auth, type AuthConfig } from "@auth/core";
import { getRequest, appendResponseHeader } from "@tanstack/react-start/server";
import Google from "@auth/core/providers/google";
import Credentials from '@auth/core/providers/credentials';
import { consumeReviewerCode } from './lib/reviewer-login';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function getAuthConfig(request: Request): AuthConfig {
    const url = new URL(request.url);
    const secure = url.protocol === 'https:';
    const domain = url.hostname === 'resumely.tech' || url.hostname.endsWith('.resumely.tech') ? '.resumely.tech' : undefined;
    return {
    basePath: "/api/auth",
    providers: [
        Credentials({
            id: 'reviewer-code',
            name: 'Reviewer email code',
            credentials: { email: {}, challenge: {}, code: {} },
            authorize: consumeReviewerCode,
        }),
        Google({
            clientId: process.env.AUTH_GOOGLE_ID!,
            clientSecret: process.env.AUTH_GOOGLE_SECRET!,
        }),
    ],
    secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
    trustHost: true,
    cookies: {
        sessionToken: {
            name: `${secure ? "__Secure-" : ""}next-auth.session-token`,
            options: {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                secure,
                domain,
            },
        },
        callbackUrl: {
            name: `${secure ? "__Secure-" : ""}next-auth.callback-url`,
            options: {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                secure,
                domain,
            },
        },
        csrfToken: {
            name: `${secure ? "__Secure-" : ""}next-auth.csrf-token`,
            options: {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                secure,
                domain,
            },
        },
        pkceCodeVerifier: {
            name: `${secure ? "__Secure-" : ""}next-auth.pkce.code_verifier`,
            options: {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                secure,
                domain,
            },
        },
        state: {
            name: `${secure ? "__Secure-" : ""}next-auth.state`,
            options: {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                secure,
                domain,
            },
        },
        nonce: {
            name: `${secure ? "__Secure-" : ""}next-auth.nonce`,
            options: {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                secure,
                domain,
            },
        },
    },
    callbacks: {
        async signIn({ user }) {
            if (!user.email) return false;

            try {
                // Upsert user in Convex
                const userId = await convex.mutation(api.users.upsertUser, {
                    email: user.email,
                    name: user.name || "Unknown",
                    imageUrl: user.image || undefined,
                });
                user.id = userId;
                return true;
            } catch (error) {
                console.error("Error saving user to Convex:", error);
                return false;
            }
        },
        async session({ session, token }) {
            if (session.user && typeof token.convexId === "string") session.user.id = token.convexId;
            return session;
        },
        async jwt({ token, user }) {
            if (user) {
                token.convexId = user.id;
            }
            // Upgrade pre-migration sessions once; subsequent reads stay local.
            if (!token.convexId && token.email) {
                const profile = await convex.query(api.users.getUserByEmail, { email: token.email });
                if (profile) token.convexId = profile._id;
            }
            return token;
        },
    },
    pages: {
        signIn: "/",
    },
 };
}

export const handleAuth = (request: Request) => Auth(request, getAuthConfig(request));

export async function auth() {
    const request = getRequest();
    if (!request.headers.get('cookie')?.includes('next-auth.session-token')) return null;
    const url = new URL('/api/auth/session', request.url);
    const response = await Auth(new Request(url, { headers: request.headers }), getAuthConfig(request));
    for (const cookie of response.headers.getSetCookie()) appendResponseHeader('set-cookie', cookie);
    const session = await response.json();
    return session?.user ? session as import('@auth/core/types').Session : null;
}
