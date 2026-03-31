'use client'

import { addActionItem, toggleActionItem } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRef, useOptimistic, startTransition } from 'react'

interface ActionItem {
  id: number
  task: string
  owner: string | null
  dueDate: Date | null
  status: boolean
  meetingId: number
}

export function ActionItemList({ meetingId, items }: { meetingId: number, items: ActionItem[] }) {
  const formRef = useRef<HTMLFormElement>(null)

  const [optimisticItems, setOptimisticItem] = useOptimistic(
    items,
    (state, updatedItem: { id: number, status: boolean }) =>
      state.map((item) =>
        item.id === updatedItem.id ? { ...item, status: updatedItem.status } : item
      )
  );

  async function handleSubmit(formData: FormData) {
    await addActionItem(meetingId, formData)
    formRef.current?.reset()
  }

  return (
    <div className="space-y-6">
      <ul className="space-y-2">
        {optimisticItems.map((item) => (
          <li key={item.id} className="flex items-center justify-between p-3 border rounded-lg bg-white shadow-sm hover:bg-gray-50 transition-colors">
            <div className="flex items-center gap-3 w-full">
              <input
                type="checkbox"
                checked={item.status}
                onChange={async (e) => {
                  const newStatus = e.target.checked
                  startTransition(() => {
                    setOptimisticItem({ id: item.id, status: newStatus });
                  });
                  await toggleActionItem(item.id, newStatus);
                }}
                className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer flex-shrink-0"
              />
              <div className={`flex-1 ${item.status ? "opacity-50" : ""}`}>
                <div className={`font-medium ${item.status ? "line-through" : ""}`}>{item.task}</div>
                <div className="text-xs text-gray-500 mt-1 flex gap-4">
                  {item.owner && (
                    <span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-600 border border-gray-200">
                      👤 {item.owner}
                    </span>
                  )}
                  {item.dueDate && (
                    <span className="flex items-center gap-1">
                      📅 {new Date(item.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
        {optimisticItems.length === 0 && <p className="text-sm text-gray-500 italic text-center py-4">No action items yet. Add one below!</p>}
      </ul>

      <form action={handleSubmit} ref={formRef} className="space-y-3 border p-4 rounded-lg bg-gray-50 mt-4">
        <h4 className="text-sm font-semibold text-gray-700">Add New Action Item</h4>
        <div className="grid gap-2">
           <Label htmlFor="task" className="sr-only">Task</Label>
           <Input name="task" placeholder="What needs to be done?" required className="bg-white" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="owner" className="text-xs mb-1.5 block font-medium text-gray-600">Owner</Label>
            <Input name="owner" placeholder="Assignee" className="h-9 text-sm bg-white" />
          </div>
          <div>
            <Label htmlFor="dueDate" className="text-xs mb-1.5 block font-medium text-gray-600">Due Date</Label>
            <Input name="dueDate" type="date" className="h-9 text-sm bg-white" />
          </div>
        </div>
        <Button type="submit" size="sm" className="w-full mt-2">Add Action Item</Button>
      </form>
    </div>
  )
}
