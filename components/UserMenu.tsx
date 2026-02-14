/**
 * User Menu Component
 * Shows current user and logout option
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogOut, User } from 'lucide-react';
import type { UserRole } from '@/types';

interface UserData {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}

export function UserMenu() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        }
      } catch {
        // Not authenticated
      } finally {
        setIsLoading(false);
      }
    }
    loadUser();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch {
      // Error handling
    }
  };

  if (isLoading) {
    return null;
  }

  if (!user) {
    return (
      <Button asChild variant="outline" size="sm">
        <a href="/login">Login</a>
      </Button>
    );
  }

  const roleColors: Record<UserRole, string> = {
    viewer: 'bg-blue-100 text-blue-800',
    editor: 'bg-green-100 text-green-800',
    publisher: 'bg-purple-100 text-purple-800',
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted">
        <User className="h-4 w-4" />
        <span className="text-sm font-medium">{user.username}</span>
        <span className={`text-xs px-2 py-0.5 rounded ${roleColors[user.role]}`}>
          {user.role}
        </span>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={handleLogout}
        aria-label="Logout"
      >
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );
}

