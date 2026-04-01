import prisma from '@/lib/prisma';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { deleteContact } from '@/app/actions/contacts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase, Mail, Phone, User, Trash2, Pencil } from 'lucide-react';

export default async function ContactsPage() {
  const contacts = await prisma.contact.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Contacts</h1>
        <Link href="/contacts/new">
          <Button>Add Contact</Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {contacts.map((contact) => (
          <Card key={contact.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {contact.name}
              </CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold truncate">{contact.company || 'No Company'}</div>
              <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center">
                  <Mail className="mr-2 h-4 w-4" />
                  {contact.email}
                </div>
                {contact.phone && (
                  <div className="flex items-center">
                    <Phone className="mr-2 h-4 w-4" />
                    {contact.phone}
                  </div>
                )}
              </div>
              <div className="mt-4 flex space-x-2">
                <Link href={`/contacts/${contact.id}/edit`}>
                  <Button variant="outline" size="sm">
                    <Pencil className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                </Link>
                <form action={deleteContact.bind(null, contact.id)}>
                  <Button variant="destructive" size="sm" type="submit">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        ))}
        {contacts.length === 0 && (
          <div className="col-span-full text-center py-10 text-gray-500">
            No contacts found. Create one to get started.
          </div>
        )}
      </div>
    </div>
  );
}
