import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/UserMenu';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col">
      <header className="border-b p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Page Studio</h1>
        <UserMenu />
      </header>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Welcome</h2>
          <p className="text-xl text-muted-foreground mb-8">
            WYSIWYG-lite page editor with Contentful integration
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild>
              <Link href="/preview/example" target="_blank" rel="noopener noreferrer">
                View Preview
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/studio/example">Open Studio</Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}

