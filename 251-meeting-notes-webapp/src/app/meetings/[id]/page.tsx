import { prisma } from '@/lib/db'
import { NoteEditor } from '@/components/NoteEditor'
import { ActionItemList } from '@/components/ActionItemList'
import { format } from 'date-fns'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { notFound } from 'next/navigation'

export default async function MeetingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const meetingId = parseInt(id)

  if (isNaN(meetingId)) notFound()

  const meeting = await prisma.meeting.findUnique({
    where: { id: meetingId },
    include: {
      notes: { orderBy: { createdAt: 'asc' } },
      actionItems: { orderBy: { createdAt: 'asc' } }
    }
  })

  if (!meeting) notFound()

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between border-b pb-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">{meeting.title}</h1>
          <p className="text-gray-500 mt-1 flex items-center gap-2">
            📅 {format(new Date(meeting.date), 'PPP')}
          </p>
        </div>
        <Link href="/" className="inline-flex h-9 items-center justify-center rounded-md border border-gray-200 bg-white px-4 py-2 text-sm font-medium shadow-sm hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-950 disabled:pointer-events-none disabled:opacity-50">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="grid gap-12 md:grid-cols-2">
        <section className="space-y-6">
          <div className="flex items-center gap-2 border-b pb-2">
            <span className="text-2xl">📝</span>
            <h2 className="text-xl font-semibold">Notes</h2>
          </div>

          <div className="bg-white rounded-lg border shadow-sm p-4 min-h-[300px] flex flex-col">
            <div className="flex-1 space-y-4 mb-4">
              {meeting.notes.length === 0 ? (
                <p className="text-gray-400 italic text-center py-8">No notes added yet.</p>
              ) : (
                meeting.notes.map((note) => (
                  <div key={note.id} className="p-3 bg-yellow-50 rounded border border-yellow-100 text-sm whitespace-pre-wrap text-gray-800">
                    {note.content}
                  </div>
                ))
              )}
            </div>
            <NoteEditor meetingId={meeting.id} />
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-2 border-b pb-2">
            <span className="text-2xl">✅</span>
            <h2 className="text-xl font-semibold">Action Items</h2>
          </div>
          <ActionItemList meetingId={meeting.id} items={meeting.actionItems} />
        </section>
      </div>
    </div>
  )
}
