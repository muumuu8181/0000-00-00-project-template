'use client'

import { addNote } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useRef } from 'react'

export function NoteEditor({ meetingId }: { meetingId: number }) {
  const formRef = useRef<HTMLFormElement>(null)

  async function clientAction(formData: FormData) {
    const content = formData.get('content') as string
    if (!content) return
    await addNote(meetingId, content)
    formRef.current?.reset()
  }

  return (
    <form action={clientAction} ref={formRef} className="space-y-2 mt-4">
      <Textarea
        name="content"
        placeholder="Type a note..."
        required
        className="min-h-[100px]"
      />
      <div className="flex justify-end">
        <Button type="submit" size="sm">Add Note</Button>
      </div>
    </form>
  )
}
