'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const schema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  email: z.string().email('Invalid email').max(160),
  phone: z.string().trim().optional().refine((value) => !value || /^\+?[0-9\-()\s]{7,20}$/.test(value), {
    message: 'Invalid phone format',
  }),
});

type FormValues = z.infer<typeof schema>;

type Props = {
  onSubmit: (values: FormValues) => Promise<void>;
  isSubmitting: boolean;
};

export function ClientForm({ onSubmit, isSubmitting }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: '', email: '', phone: '' } });

  return (
    <form
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      onSubmit={handleSubmit(async (values) => {
        await onSubmit({
          ...values,
          phone: values.phone?.trim() ? values.phone.trim() : undefined,
        });
        reset();
      })}
    >
      <div className="space-y-1">
        <Label htmlFor="client-name">Name</Label>
        <Input id="client-name" placeholder="John Doe" {...register('name')} />
        {errors.name ? <p className="text-xs text-red-600">{errors.name.message}</p> : null}
      </div>
      <div className="space-y-1">
        <Label htmlFor="client-email">Email</Label>
        <Input id="client-email" type="email" placeholder="john@example.com" {...register('email')} />
        {errors.email ? <p className="text-xs text-red-600">{errors.email.message}</p> : null}
      </div>
      <div className="space-y-1">
        <Label htmlFor="client-phone">Phone</Label>
        <Input id="client-phone" placeholder="+380931112233" {...register('phone')} />
        {errors.phone ? <p className="text-xs text-red-600">{errors.phone.message}</p> : null}
      </div>
      <div className="flex items-end sm:col-span-2 lg:col-span-1">
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Creating...' : 'Create Client'}
        </Button>
      </div>
    </form>
  );
}
