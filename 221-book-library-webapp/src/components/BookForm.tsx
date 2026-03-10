'use client'

import { useFormStatus } from 'react-dom'

type Book = {
  id?: number
  title: string
  author: string
  genre: string
  coverUrl?: string | null
  rating?: number
  status: string
  totalPages?: number | null
  currentPage?: number | null
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
    >
      {pending ? 'Saving...' : 'Save Book'}
    </button>
  )
}

export default function BookForm({ action, initialData }: { action: (payload: FormData) => void, initialData?: Book }) {
  return (
    <form action={action} className="space-y-4 max-w-lg mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
        <input
          type="text"
          name="title"
          id="title"
          defaultValue={initialData?.title}
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 p-2 border"
        />
      </div>

      <div>
        <label htmlFor="author" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Author</label>
        <input
          type="text"
          name="author"
          id="author"
          defaultValue={initialData?.author}
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 p-2 border"
        />
      </div>

      <div>
        <label htmlFor="genre" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Genre</label>
        <input
          type="text"
          name="genre"
          id="genre"
          defaultValue={initialData?.genre}
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 p-2 border"
        />
      </div>

      <div>
        <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
        <select
          name="status"
          id="status"
          defaultValue={initialData?.status || 'WANT_TO_READ'}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 p-2 border"
        >
          <option value="WANT_TO_READ">Want to Read</option>
          <option value="READING">Reading</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
           <label htmlFor="totalPages" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Total Pages</label>
           <input
             type="number"
             name="totalPages"
             id="totalPages"
             defaultValue={initialData?.totalPages || ''}
             min="0"
             className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 p-2 border"
           />
        </div>
        <div>
           <label htmlFor="rating" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Rating (0-5)</label>
           <input
             type="number"
             name="rating"
             id="rating"
             defaultValue={initialData?.rating || 0}
             min="0"
             max="5"
             className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 p-2 border"
           />
        </div>
      </div>

      <div>
        <label htmlFor="coverUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Cover URL (Optional)</label>
        <input
          type="url"
          name="coverUrl"
          id="coverUrl"
          defaultValue={initialData?.coverUrl || ''}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 p-2 border"
        />
      </div>

      <div className="flex justify-end pt-4">
        <SubmitButton />
      </div>
    </form>
  )
}
