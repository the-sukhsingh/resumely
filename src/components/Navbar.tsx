"use client";

import React, { lazy, Suspense, useEffect, useState } from "react";
import Link from "@/components/navigation/Link";
import { useAuth } from "@/context/AuthContext";
import { signIn, signOut } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ModeToggle } from "./theme/ThemeToggle";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Menu, LogOut, CreditCard, FileText, Briefcase, Terminal, ScanSearch } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePathname } from "@/lib/navigation";
import ColoredButton from "./custom/colored-button";
import PublicNavbar from "./homepage/PublicNavbar";
import WorkspaceWarmer from "./workspace/WorkspaceWarmer";
const UserProfilePopover = lazy(() => import('./navbar/UserProfilePopover'));
const BuyCreditsDialog = lazy(() => import('./navbar/BuyCreditsDialog'));

const Navbar = () => {
    const { user, isAuthenticated, isLoading } = useAuth();
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [buyCreditsOpen, setBuyCreditsOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 15);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const links = [
        ...(isAuthenticated
            ? [
                  { href: "/resume", label: "Resumes", icon: FileText },
                  { href: "/tracker", label: "Job Tracker", icon: Briefcase },
              ]
            : []),
        { href: "/mcp", label: "MCP", icon: Terminal },
        { href: "/ats", label: "ATS", icon: ScanSearch },
    ];

    const activeHref =
        links.find((link) => pathname === link.href || pathname.startsWith(`${link.href}/`))?.href ?? "";

    if (pathname.startsWith("/r/") || pathname.startsWith("/resume/view/")) {
        return null;
    }

    if (!isAuthenticated) return <PublicNavbar enhanced scrolled={scrolled} />;

    return (
        <nav className={cn(
            "fixed top-0 z-50 w-full transition-all duration-200",
            pathname.match(/^\/resume\/[^/]+$/) 
                ? "bg-background border-b border-border/50" 
                : scrolled 
                    ? "bg-background/80 backdrop-blur-md border-b border-border/40 shadow-xs" 
                    : "bg-transparent border-b border-transparent"
        )}>
            <div className="max-w-5xl mx-auto px-4 sm:px-6">
                {/* Skip link for keyboard users */}
                <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 bg-background px-4 py-2 rounded-xl border border-border transition-all">Skip to content</a>

                <div className="flex items-center justify-between h-12">
                    {/* Logo */}
                    <Link href="/" className="flex items-center group font-mono font-medium tracking-tight text-xl">
                        re.
                    </Link>

                    {/* Desktop Links Switcher */}
                    {isAuthenticated && user && (pathname === '/resume' || pathname === '/tracker') && <WorkspaceWarmer userId={user._id} />}
                    <div className="hidden md:flex items-center absolute left-1/2 -translate-x-1/2">
                        <div className="inline-flex items-center p-0.5 bg-muted/40 rounded-full border border-border/50 backdrop-blur-md">
                            {links.map(link => (
                                <Link key={link.href} href={link.href}
                                    aria-current={activeHref === link.href ? 'page' : undefined}
                                    className={cn('flex items-center rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
                                        activeHref === link.href ? 'bg-background text-foreground font-semibold shadow-2xs' : 'text-muted-foreground hover:text-foreground')}>
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Right side: auth / mobile menu */}
                    <div className="flex items-center gap-2 sm:gap-4">
                        {/* Mobile Controls */}
                        <div className="flex md:hidden items-center gap-2">
                            <ModeToggle />
                            {isAuthenticated && user && (
                                <Suspense fallback={<span className="size-9" />}><UserProfilePopover user={user} /></Suspense>
                            )}
                            <Popover open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                                <PopoverTrigger asChild>
                                    <Button variant="ghost" size="icon" className="rounded-full h-9 w-9" aria-label="Open navigation menu">
                                        <Menu className="h-5 w-5" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[calc(100vw-2rem)] p-4 mt-2 border-border/50 shadow-2xl rounded-3xl bg-background/95 backdrop-blur-xl" align="end">
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-1 gap-1">
                                            {links.map((link) => {
                                                const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`));
                                                const Icon = link.icon;
                                                return (
                                                    <Link
                                                        key={link.href}
                                                        href={link.href}
                                                        prefetch={true}
                                                        onClick={() => setMobileMenuOpen(false)}
                                                        className={cn(
                                                            "flex items-center gap-3 px-4 py-3 rounded-2xl transition-colors font-medium text-sm",
                                                            isActive
                                                                ? "text-foreground bg-muted/60 font-semibold"
                                                                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                                                        )}
                                                    >
                                                        <Icon className="size-4 shrink-0" />
                                                        <span>{link.label}</span>
                                                    </Link>
                                                );
                                            })}
                                        </div>

                                        {isAuthenticated && user ? (
                                            <div className="pt-4 border-t border-border/50">
                                                <div className="flex items-center gap-4 mb-4 px-3">
                                                    <Avatar className="h-10 w-10 rounded-full border border-border">
                                                        <AvatarImage src={user?.picture} />
                                                        <AvatarFallback className="bg-primary/5 text-primary font-bold">
                                                            {user?.name?.charAt(0).toUpperCase() || "U"}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="text-sm font-semibold truncate">{user?.name}</div>
                                                        <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between p-3.5 mb-3 mx-1 rounded-2xl bg-muted/30 border border-border/50">
                                                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Credits</span>
                                                    <span className="text-sm font-semibold">{user?.credits ?? 0}</span>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setMobileMenuOpen(false);
                                                        setBuyCreditsOpen(true);
                                                    }}
                                                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-muted-foreground hover:bg-muted/50 hover:text-foreground transition-colors font-medium text-sm mb-1 cursor-pointer"
                                                >
                                                    <CreditCard className="size-4 shrink-0 text-amber-500" />
                                                    <span>Buy Credits</span>
                                                </button>

                                                <Button
                                                    variant="ghost"
                                                    className="w-full rounded-2xl gap-2 justify-start h-11 px-4 text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                                    onClick={() => {
                                                        setMobileMenuOpen(false);
                                                        signOut();
                                                    }}
                                                >
                                                    <LogOut className="h-4 w-4" />
                                                    Sign Out
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="pt-3 border-t border-border/50">
                                                <Button variant="neo" className="w-full rounded-full h-12 text-sm font-semibold" onClick={() => {
                                                    setMobileMenuOpen(false);
                                                    signIn("google");
                                                }}>
                                                    Get Started
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>

                        {/* Desktop Auth */}
                        <div className="hidden md:flex items-center gap-3">
                            {isLoading ? (
                                <div className="w-9 h-9 rounded-full bg-muted animate-pulse" />
                            ) : isAuthenticated && user ? (
                                <Suspense fallback={<span className="size-9" />}><UserProfilePopover user={user} /></Suspense>
                            ) : (
                                <ColoredButton className='rounded-full h-8 px-4' color='blue' onClick={() => signIn("google")}>
                                    Get Started
                                </ColoredButton>
                            )}
                            <div className="pl-2 border-l border-border/50 flex items-center h-6">
                                <ModeToggle />
                            </div>
                        </div>

                    </div>
                </div>
            </div>
            {isAuthenticated && <Suspense fallback={null}>
                <BuyCreditsDialog open={buyCreditsOpen} onOpenChange={setBuyCreditsOpen} />
            </Suspense>}
        </nav>
    );
};

export default Navbar;
