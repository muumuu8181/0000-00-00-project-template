import Link from 'next/link'
import { getBooks } from './actions'
import BookCard from '@/components/BookCard'
import FilterBar from '@/components/FilterBar'

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function Home({ searchParams }: Props) {
  const params = await searchParams
  const query = typeof params.query === 'string' ? params.query : undefined
  const status = typeof params.status === 'string' ? params.status : undefined

  const books = await getBooks(query, status)

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Book Library</h1>
        <Link
          href="/add"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add Book
        </Link>
      </div>

      <FilterBar />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>

      {books.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No books found. Add one to get started!
        </div>
      )}
    </div>
  )
}
