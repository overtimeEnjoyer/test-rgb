export type DealStatus = 'NEW' | 'IN_PROGRESS' | 'WON' | 'LOST';

export type Client = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Deal = {
  id: string;
  title: string;
  amount: number;
  status: DealStatus;
  clientId: string;
  client?: Client;
  createdAt: string;
  updatedAt: string;
};

export type ClientsResponse = {
  items: Client[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};
