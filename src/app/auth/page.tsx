"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "@/lib/navigation";
import FormSubmitButton from "@/components/custom/form-submit-button";
import { signIn } from "@/lib/auth-client";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function AuthPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function login() {
    setError(null);
    try { await signIn("google"); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to sign in. Try again."); }
  }

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push("/resume"); // Redirect to dashboard/resume builder
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (isAuthenticated) {
    return null; // Will redirect
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-sm rounded-2xl border-border/70 shadow-lg bg-card/80 backdrop-blur-md">
        <CardHeader className="text-center">
          <CardTitle className="text-xl font-semibold tracking-tight">Welcome to Resumely</CardTitle>
          <CardDescription className="text-xs">Sign in to access your resumes</CardDescription>
        </CardHeader>
        <CardContent>
          {error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}
          <form action={login}>
            <FormSubmitButton color="blue" pendingLabel="Connecting…" className="min-h-11 w-full rounded-full px-5">
              Continue with Google
            </FormSubmitButton>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
