import { cn } from '@/lib/utils';

export type ToastVariant = 'success' | 'error';

type Props = {
  title: string;
  description?: string;
  variant?: ToastVariant;
};

export function Toast({ title, description, variant = 'success' }: Props) {
  return (
    <div
      className={cn(
        'w-full max-w-sm rounded-md border p-3 shadow-sm',
        variant === 'success'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-red-200 bg-red-50 text-red-700',
      )}
    >
      <p className="text-sm font-semibold">{title}</p>
      {description ? <p className="mt-1 text-xs">{description}</p> : null}
    </div>
  );
}
