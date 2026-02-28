'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SignInButton, SignUpButton, UserButton, useAuth } from '@clerk/nextjs'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'

function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="text-muted-foreground hover:text-foreground transition-colors text-lg"
      aria-label="Toggle dark mode"
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}

export function Nav() {
  const pathname = usePathname()
  const { isSignedIn } = useAuth()

  return (
    <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-50">
      <div className="container mx-auto px-4 flex h-14 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-bold text-lg">
            Blind I Will
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link
              href="/browse"
              className={pathname === '/browse' ? 'font-medium' : 'text-muted-foreground hover:text-foreground transition-colors'}
            >
              Browse
            </Link>
            <Link
              href="/buy"
              className={pathname === '/buy' ? 'font-medium' : 'text-muted-foreground hover:text-foreground transition-colors'}
            >
              Buy Blind
            </Link>
            {isSignedIn && (
              <Link
                href="/dashboard/offers"
                className={pathname.startsWith('/dashboard') ? 'font-medium' : 'text-muted-foreground hover:text-foreground transition-colors'}
              >
                Dashboard
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {isSignedIn ? (
            <UserButton afterSignOutUrl="/" />
          ) : (
            <>
              <SignInButton mode="modal">
                <Button variant="ghost" size="sm">Sign in</Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button size="sm">Sign up</Button>
              </SignUpButton>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
