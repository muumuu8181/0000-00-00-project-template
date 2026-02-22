'use client'

import Link from 'next/link'
import { deleteBook, updateProgress } from '@/app/actions'
import { useTransition } from 'react'

type Book = {
  id: number
  title: string
  author: string
  genre: string
  coverUrl: string | null
  rating: number
  status: string
  totalPages: number | null
  currentPage: number | null
  createdAt: Date
  updatedAt: Date
}

export default function BookCard({ book }: { book: Book }) {
  const [isPending, startTransition] = useTransition()

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this book?')) {
      await deleteBook(book.id)
    }
  }

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseInt(e.target.value)
      if (!isNaN(val)) {
          startTransition(() => {
              updateProgress(book.id, val)
          })
      }
  }

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value
      startTransition(() => {
          updateProgress(book.id, book.currentPage || 0, val)
      })
  }

  return (
    <div className="border rounded-lg p-4 shadow-sm bg-white dark:bg-gray-800 flex flex-col gap-2">
      <div className="flex justify-between items-start">
        <h3 className="font-bold text-lg truncate" title={book.title}>{book.title}</h3>
        <div className="text-yellow-500 text-sm">
           {'★'.repeat(book.rating)}{'☆'.repeat(5 - book.rating)}
        </div>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">{book.author}</p>
      <div className="flex gap-2 text-xs text-gray-500 mt-1">
        <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{book.genre}</span>
        <span className={`px-2 py-1 rounded ${
            book.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
            book.status === 'READING' ? 'bg-blue-100 text-blue-800' :
            'bg-yellow-100 text-yellow-800'
        }`}>
            {book.status.replace(/_/g, ' ')}
        </span>
      </div>

      {/* Progress Bar if reading or completed */}
      {(book.status === 'READING' || (book.status === 'COMPLETED' && book.totalPages)) && (
        <div className="mt-2">
            <div className="flex justify-between text-xs mb-1">
                <span>Progress</span>
                <span>{Math.round(((book.currentPage || 0) / (book.totalPages || 1)) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${Math.min(100, Math.round(((book.currentPage || 0) / (book.totalPages || 1)) * 100))}%` }}></div>
            </div>
             <div className="flex items-center gap-2 mt-1">
                 <input
                    type="number"
                    min="0"
                    max={book.totalPages || undefined}
                    value={book.currentPage || 0}
                    onChange={handleProgressChange}
                    className="w-16 text-xs p-1 border rounded"
                 />
                 <span className="text-xs">/ {book.totalPages || '?'}</span>
             </div>
        </div>
      )}

      <div className="mt-2">
          <label className="text-xs block mb-1">Status</label>
          <select
            value={book.status}
            onChange={handleStatusChange}
            className="w-full text-xs p-1 border rounded bg-white dark:bg-gray-700"
          >
              <option value="WANT_TO_READ">Want to Read</option>
              <option value="READING">Reading</option>
              <option value="COMPLETED">Completed</option>
          </select>
      </div>

      <div className="mt-auto flex justify-end gap-2 pt-2">
        <Link
          href={`/edit/${book.id}`}
          className="text-sm text-blue-500 hover:underline px-2 py-1"
        >
          Edit
        </Link>
        <button
          onClick={handleDelete}
          className="text-sm text-red-500 hover:underline px-2 py-1"
        >
          Delete
        </button>
      </div>
    </div>
  )
}
