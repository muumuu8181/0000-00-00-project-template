'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import prisma from '@/lib/prisma'

export type Book = {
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

export async function getBooks(query?: string, statusFilter?: string) {
  const where: any = {}

  if (query) {
    where.OR = [
      { title: { contains: query } }, // Case insensitive usually depends on DB collation
      { author: { contains: query } },
      { genre: { contains: query } },
    ]
  }

  if (statusFilter && statusFilter !== 'ALL') {
    where.status = statusFilter
  }

  const books = await prisma.book.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  })

  return books
}

export async function getBook(id: number) {
  const book = await prisma.book.findUnique({
    where: { id },
  })
  return book
}

export async function addBook(formData: FormData) {
  const title = formData.get('title') as string
  const author = formData.get('author') as string
  const genre = formData.get('genre') as string
  const coverUrl = formData.get('coverUrl') as string

  const ratingRaw = formData.get('rating') as string
  const rating = ratingRaw ? parseInt(ratingRaw) : 0

  const status = formData.get('status') as string

  const totalPagesRaw = formData.get('totalPages') as string
  const totalPages = totalPagesRaw ? parseInt(totalPagesRaw) : null

  const currentPageRaw = formData.get('currentPage') as string
  const currentPage = currentPageRaw ? parseInt(currentPageRaw) : 0

  await prisma.book.create({
    data: {
      title,
      author,
      genre,
      coverUrl: coverUrl || null,
      rating: isNaN(rating) ? 0 : rating,
      status,
      totalPages: (totalPages !== null && !isNaN(totalPages)) ? totalPages : null,
      currentPage: isNaN(currentPage) ? 0 : currentPage,
    },
  })

  revalidatePath('/')
  redirect('/')
}

export async function updateBook(id: number, formData: FormData) {
  const title = formData.get('title') as string
  const author = formData.get('author') as string
  const genre = formData.get('genre') as string
  const coverUrl = formData.get('coverUrl') as string

  const ratingRaw = formData.get('rating') as string
  const rating = ratingRaw ? parseInt(ratingRaw) : 0

  const status = formData.get('status') as string

  const totalPagesRaw = formData.get('totalPages') as string
  const totalPages = totalPagesRaw ? parseInt(totalPagesRaw) : null

  const currentPageRaw = formData.get('currentPage') as string
  const currentPage = currentPageRaw ? parseInt(currentPageRaw) : 0

  await prisma.book.update({
    where: { id },
    data: {
      title,
      author,
      genre,
      coverUrl: coverUrl || null,
      rating: isNaN(rating) ? 0 : rating,
      status,
      totalPages: (totalPages !== null && !isNaN(totalPages)) ? totalPages : null,
      currentPage: isNaN(currentPage) ? 0 : currentPage,
    },
  })

  revalidatePath('/')
  revalidatePath(`/edit/${id}`)
  redirect('/')
}

export async function deleteBook(id: number) {
  await prisma.book.delete({
    where: { id },
  })
  revalidatePath('/')
}

export async function updateProgress(id: number, currentPage: number, status?: string) {
  const data: any = { currentPage }
  if (status) {
    data.status = status
  }

  await prisma.book.update({
    where: { id },
    data,
  })
  revalidatePath('/')
}
