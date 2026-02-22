import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="bg-green-600 text-white p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="text-xl font-bold">
          Plant Journal 🌿
        </Link>
        <div>
          <Link href="/new" className="bg-white text-green-600 px-4 py-2 rounded-md font-medium hover:bg-gray-100 transition">
            Add Plant
          </Link>
        </div>
      </div>
    </nav>
  );
}
