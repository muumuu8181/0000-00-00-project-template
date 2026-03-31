import { prisma } from '@/lib/db'
import { MeetingForm } from '@/components/MeetingForm'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import { format } from 'date-fns'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const meetings = await prisma.meeting.findMany({
    orderBy: { date: 'desc' },
    include: {
      _count: {
        select: {
          actionItems: true,
          notes: true,
        },
      },
    },
  });

  return (
    <div className="grid gap-8 md:grid-cols-[350px_1fr]">
      <aside>
        <div className="sticky top-20">
          <Card className="border-l-4 border-l-blue-600 shadow-md">
            <CardHeader>
              <CardTitle>New Meeting</CardTitle>
              <CardDescription>Schedule a new session</CardDescription>
            </CardHeader>
            <CardContent>
              <MeetingForm />
            </CardContent>
          </Card>
        </div>
      </aside>

      <section className="space-y-6">
        <h2 className="text-3xl font-bold tracking-tight">Recent Meetings</h2>
        {meetings.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-dashed">
            <p className="text-gray-500">No meetings found. Create one to get started.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
            {meetings.map((meeting) => (
              <Link
                key={meeting.id}
                href={`/meetings/${meeting.id}`}
                className="block group h-full"
              >
                <Card className="h-full transition-all hover:shadow-lg hover:border-blue-200 cursor-pointer flex flex-col">
                  <CardHeader className="pb-3">
                    <CardTitle className="group-hover:text-blue-600 transition-colors line-clamp-1">
                      {meeting.title}
                    </CardTitle>
                    <CardDescription>
                      {format(new Date(meeting.date), 'PPP')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto pt-0 text-sm text-gray-500">
                    <div className="flex justify-between items-center border-t pt-3">
                      <span className="flex items-center gap-1">
                        📝 {meeting._count.notes}
                      </span>
                      <span className="flex items-center gap-1">
                        ✅ {meeting._count.actionItems}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
