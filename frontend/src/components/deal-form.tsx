'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Client, DealStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

const schema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(160),
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  status: z.enum(['NEW', 'IN_PROGRESS', 'WON', 'LOST']),
  clientId: z.string().uuid('Select a valid client'),
});

type FormValues = z.infer<typeof schema>;

type Props = {
  clients: Client[];
  onSubmit: (values: FormValues) => Promise<void>;
  isSubmitting: boolean;
};

const statuses: DealStatus[] = ['NEW', 'IN_PROGRESS', 'WON', 'LOST'];

export function DealForm({ clients, onSubmit, isSubmitting }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', amount: 0, status: 'NEW', clientId: '' },
  });

  return (
    <form
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(values);
        reset({ title: '', amount: 0, status: 'NEW', clientId: '' });
      })}
    >
      <div className="space-y-1">
        <Label htmlFor="deal-title">Title</Label>
        <Input id="deal-title" placeholder="Website redesign" {...register('title')} />
        {errors.title ? <p className="text-xs text-red-600">{errors.title.message}</p> : null}
      </div>
      <div className="space-y-1">
        <Label htmlFor="deal-amount">Amount</Label>
        <Input
          id="deal-amount"
          type="number"
          step="0.01"
          min="0.01"
          {...register('amount', { valueAsNumber: true })}
        />
        {errors.amount ? <p className="text-xs text-red-600">{errors.amount.message}</p> : null}
      </div>
      <div className="space-y-1">
        <Label htmlFor="deal-status">Status</Label>
        <Select id="deal-status" {...register('status')}>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="deal-client">Client</Label>
        <Select id="deal-client" {...register('clientId')}>
          <option value="">Select client</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </Select>
        {errors.clientId ? <p className="text-xs text-red-600">{errors.clientId.message}</p> : null}
      </div>
      <div className="flex items-end sm:col-span-2 lg:col-span-1">
        <Button type="submit" disabled={isSubmitting || clients.length === 0} className="w-full">
          {isSubmitting ? 'Creating...' : 'Create Deal'}
        </Button>
      </div>
    </form>
  );
}
