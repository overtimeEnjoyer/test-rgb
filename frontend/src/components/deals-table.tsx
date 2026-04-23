import { useState } from 'react';
import { z } from 'zod';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Client, Deal, DealStatus } from '@/lib/types';

type Props = {
  deals: Deal[];
  clients: Client[];
  onDelete: (id: string) => Promise<void>;
  onUpdate: (
    id: string,
    payload: { title: string; amount: number; status: DealStatus; clientId: string },
  ) => Promise<void>;
  deletingId: string | null;
  updatingId: string | null;
};

const statuses: DealStatus[] = ['NEW', 'IN_PROGRESS', 'WON', 'LOST'];
const updateDealSchema = z.object({
  title: z.string().trim().min(2, 'Title must contain at least 2 characters').max(160),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  status: z.enum(['NEW', 'IN_PROGRESS', 'WON', 'LOST']),
  clientId: z.string().uuid('Select a valid client'),
});

function statusVariant(status: Deal['status']): 'default' | 'warning' | 'success' | 'destructive' {
  if (status === 'WON') return 'success';
  if (status === 'LOST') return 'destructive';
  if (status === 'IN_PROGRESS') return 'warning';
  return 'default';
}

export function DealsTable({
  deals,
  clients,
  onDelete,
  onUpdate,
  deletingId,
  updatingId,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ title: '', amount: '', status: 'NEW' as DealStatus, clientId: '' });
  const [editError, setEditError] = useState<string | null>(null);

  if (deals.length === 0) {
    return <p className="text-sm text-slate-500">No deals found for selected filters.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <Table className="min-w-[860px]">
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Client</TableHead>
            <TableHead className="w-[260px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {deals.map((deal) => {
            const isEditing = editingId === deal.id;
            return (
              <TableRow key={deal.id}>
                <TableCell className="max-w-[220px] truncate">
                  {isEditing ? (
                    <Input
                      value={draft.title}
                      onChange={(event) => setDraft((prev) => ({ ...prev, title: event.target.value }))}
                    />
                  ) : (
                    deal.title
                  )}
                </TableCell>
                <TableCell>
                  {isEditing ? (
                    <Input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={draft.amount}
                      onChange={(event) => setDraft((prev) => ({ ...prev, amount: event.target.value }))}
                    />
                  ) : (
                    `$${deal.amount.toFixed(2)}`
                  )}
                </TableCell>
                <TableCell>
                  {isEditing ? (
                    <Select
                      value={draft.status}
                      onChange={(event) =>
                        setDraft((prev) => ({ ...prev, status: event.target.value as DealStatus }))
                      }
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <Badge variant={statusVariant(deal.status)}>{deal.status}</Badge>
                  )}
                </TableCell>
                <TableCell className="max-w-[220px] truncate">
                  {isEditing ? (
                    <Select
                      value={draft.clientId}
                      onChange={(event) => setDraft((prev) => ({ ...prev, clientId: event.target.value }))}
                    >
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.name}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    deal.client?.name || deal.clientId
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button
                          size="sm"
                          disabled={updatingId === deal.id}
                          onClick={async () => {
                            const parsed = updateDealSchema.safeParse({
                              title: draft.title,
                              amount: Number(draft.amount),
                              status: draft.status,
                              clientId: draft.clientId,
                            });

                            if (!parsed.success) {
                              setEditError(parsed.error.issues[0]?.message || 'Invalid deal data');
                              return;
                            }

                            setEditError(null);
                            await onUpdate(deal.id, parsed.data);
                            setEditingId(null);
                          }}
                        >
                          {updatingId === deal.id ? 'Saving...' : 'Save'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingId(null);
                            setDraft({ title: '', amount: '', status: 'NEW', clientId: '' });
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
                            setEditingId(deal.id);
                            setDraft({
                              title: deal.title,
                              amount: String(deal.amount),
                              status: deal.status,
                              clientId: deal.clientId,
                            });
                            setEditError(null);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={deletingId === deal.id}
                          onClick={() => onDelete(deal.id)}
                        >
                          {deletingId === deal.id ? 'Deleting...' : 'Delete'}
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
