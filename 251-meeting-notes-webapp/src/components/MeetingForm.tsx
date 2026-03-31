'use client'

import { createMeeting } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function MeetingForm() {
  return (
    <form action={createMeeting} className="space-y-4 border p-4 rounded-lg bg-white shadow-sm">
      <div className="grid gap-2">
        <Label htmlFor="title">Meeting Title</Label>
        <Input id="title" name="title" required placeholder="e.g. Weekly Sync" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          name="date"
          type="date"
          required
          defaultValue={new Date().toISOString().split('T')[0]}
        />
      </div>
      <Button type="submit" className="w-full">Create Meeting</Button>
    </form>
  )
}
