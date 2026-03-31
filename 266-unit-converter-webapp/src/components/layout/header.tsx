import Link from 'next/link';

export function Header() {
  return (
    <header className="border-b bg-white">
      <div className="container mx-auto flex h-16 items-center px-4 justify-between">
        <Link href="/" className="text-xl font-bold">
          Unit Converter
        </Link>
      </div>
    </header>
  );
}
