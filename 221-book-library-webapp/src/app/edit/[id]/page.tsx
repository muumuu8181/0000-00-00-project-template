import { notFound } from 'next/navigation'
import BookForm from '@/components/BookForm'
import { getBook, updateBook } from '../../actions'

type Props = {
  params: Promise<{ id: string }>
}

export default async function EditBookPage({ params }: Props) {
  const { id } = await params
  const bookId = parseInt(id)

  if (isNaN(bookId)) {
    notFound()
  }

  const book = await getBook(bookId)

  if (!book) {
    notFound()
  }

  const updateAction = updateBook.bind(null, book.id)

  return (
    <div className="max-w-2xl mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6 text-center">Edit Book</h1>
      <BookForm action={updateAction} initialData={book} />
    </div>
  )
}
