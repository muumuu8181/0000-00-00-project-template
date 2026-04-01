import prisma from '@/lib/prisma';
import { createDeal } from '@/app/actions/deals';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function NewDealPage() {
  const contacts = await prisma.contact.findMany();

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Create Deal</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createDeal} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Deal Title</Label>
              <Input id="title" name="title" required placeholder="Big Sale" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="value">Value ($)</Label>
              <Input id="value" name="value" type="number" step="0.01" required placeholder="1000.00" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactId">Contact</Label>
              <select
                id="contactId"
                name="contactId"
                required
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select a contact</option>
                {contacts.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                defaultValue="NEW"
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="NEW">New</option>
                <option value="QUALIFIED">Qualified</option>
                <option value="NEGOTIATION">Negotiation</option>
                <option value="WON">Won</option>
                <option value="LOST">Lost</option>
              </select>
            </div>
            <div className="pt-4">
              <Button type="submit" className="w-full">Create Deal</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
