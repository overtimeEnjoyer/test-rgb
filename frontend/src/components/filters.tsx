import { Client, DealStatus } from '@/lib/types';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

const statuses: DealStatus[] = ['NEW', 'IN_PROGRESS', 'WON', 'LOST'];

type Props = {
  status: '' | DealStatus;
  clientId: '' | string;
  clients: Client[];
  onStatusChange: (status: '' | DealStatus) => void;
  onClientChange: (id: '' | string) => void;
};

export function DealsFilters({ status, clientId, clients, onStatusChange, onClientChange }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1">
        <Label htmlFor="filter-status">Filter by status</Label>
        <Select
          id="filter-status"
          value={status}
          onChange={(event) => onStatusChange(event.target.value as '' | DealStatus)}
        >
          <option value="">All statuses</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
      </div>
      <div className="space-y-1">
        <Label htmlFor="filter-client">Filter by client</Label>
        <Select id="filter-client" value={clientId} onChange={(event) => onClientChange(event.target.value)}>
          <option value="">All clients</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
