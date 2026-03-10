import BookForm from '@/components/BookForm'
import { addBook } from '../actions'

export default function AddBookPage() {
  return (
    <div className="max-w-2xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6 text-center">Add New Book</h1>
      <BookForm action={addBook} />
    </div>
  )
}
