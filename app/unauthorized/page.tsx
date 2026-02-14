import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/UserMenu';

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Page Studio</h1>
        <UserMenu />
      </header>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md text-center">
          <h2 className="text-3xl font-bold mb-4">Unauthorized</h2>
          <p className="text-muted-foreground mb-6">
            You don&apos;t have permission to access this resource.
          </p>
          <div className="flex gap-2 justify-center">
            <Button asChild>
              <Link href="/">Go Home</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/login">Login with Different Account</Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}

