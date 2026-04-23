import { useState } from 'react';
import { z } from 'zod';
import { Client } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Props = {
  clients: Client[];
  onDelete: (id: string) => Promise<void>;
  onUpdate: (id: string, payload: { name: string; email: string; phone?: string }) => Promise<void>;
  deletingId: string | null;
  updatingId: string | null;
};

const updateClientSchema = z.object({
  name: z.string().trim().min(2, 'Name must contain at least 2 characters').max(120),
  email: z.string().trim().email('Invalid email format').max(160),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || /^\+?[0-9\-()\s]{7,20}$/.test(value), {
      message: 'Invalid phone format',
    }),
});

export function ClientsTable({ clients, onDelete, onUpdate, deletingId, updatingId }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ name: '', email: '', phone: '' });
  const [editError, setEditError] = useState<string | null>(null);

  if (clients.length === 0) {
    return <p className="text-sm text-slate-500">No clients yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <Table className="min-w-[720px]">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead className="w-[220px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => {
            const isEditing = editingId === client.id;
            return (
              <TableRow key={client.id}>
                <TableCell>
                  {isEditing ? (
                    <Input
                      value={draft.name}
                      onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
                    />
                  ) : (
                    client.name
                  )}
                </TableCell>
                <TableCell className="max-w-[220px] truncate">
                  {isEditing ? (
                    <Input
                      type="email"
                      value={draft.email}
                      onChange={(event) => setDraft((prev) => ({ ...prev, email: event.target.value }))}
                    />
                  ) : (
                    client.email
                  )}
                </TableCell>
                <TableCell>
                  {isEditing ? (
                    <Input
                      value={draft.phone}
                      onChange={(event) => setDraft((prev) => ({ ...prev, phone: event.target.value }))}
                    />
                  ) : (
                    client.phone || '-'
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button
                          size="sm"
                          disabled={updatingId === client.id}
                          onClick={async () => {
                            const parsed = updateClientSchema.safeParse({
                              name: draft.name,
                              email: draft.email,
                              phone: draft.phone.trim() || undefined,
                            });

                            if (!parsed.success) {
                              setEditError(parsed.error.issues[0]?.message || 'Invalid client data');
                              return;
                            }

                            setEditError(null);
                            await onUpdate(client.id, {
                              name: parsed.data.name,
                              email: parsed.data.email,
                              phone: parsed.data.phone,
                            });
                            setEditingId(null);
                          }}
                        >
                          {updatingId === client.id ? 'Saving...' : 'Save'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingId(null);
                            setDraft({ name: '', email: '', phone: '' });
                            setEditError(null);
                          }}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingId(client.id);
                            setDraft({
                              name: client.name,
                              email: client.email,
                              phone: client.phone || '',
                            });
                            setEditError(null);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={deletingId === client.id}
                          onClick={() => onDelete(client.id)}
                        >
                          {deletingId === client.id ? 'Deleting...' : 'Delete'}
                        </Button>
                      </>
                    )}
                  </div>
                  {isEditing && editError ? (
                    <p className="mt-1 text-xs text-red-600">{editError}</p>
                  ) : null}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
