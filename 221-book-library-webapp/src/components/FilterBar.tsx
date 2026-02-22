'use client'

import { useSearchParams, usePathname, useRouter } from 'next/navigation'
import { useDebouncedCallback } from 'use-debounce'

export default function FilterBar() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const { replace } = useRouter()

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams)
    if (term) {
      params.set('query', term)
    } else {
      params.delete('query')
    }
    replace(`${pathname}?${params.toString()}`)
  }, 300)

  const handleStatusFilter = (status: string) => {
    const params = new URLSearchParams(searchParams)
    if (status && status !== 'ALL') {
      params.set('status', status)
    } else {
      params.delete('status')
    }
    replace(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      <input
        type="text"
        placeholder="Search books..."
        className="flex-1 p-2 border rounded shadow-sm dark:bg-gray-800 dark:border-gray-700"
        defaultValue={searchParams.get('query')?.toString()}
        onChange={(e) => handleSearch(e.target.value)}
      />

      <select
        className="p-2 border rounded shadow-sm dark:bg-gray-800 dark:border-gray-700"
        defaultValue={searchParams.get('status')?.toString() || 'ALL'}
        onChange={(e) => handleStatusFilter(e.target.value)}
      >
        <option value="ALL">All Statuses</option>
        <option value="WANT_TO_READ">Want to Read</option>
        <option value="READING">Reading</option>
        <option value="COMPLETED">Completed</option>
      </select>
    </div>
  )
}
