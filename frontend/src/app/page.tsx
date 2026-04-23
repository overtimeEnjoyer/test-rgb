'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Toast, ToastVariant } from '@/components/ui/toast';
import {
  createClient,
  createDeal,
  deleteClient,
  deleteDeal,
  getClients,
  getDeals,
  updateClient,
  updateDeal,
} from '@/lib/api';
import { Client, Deal, DealStatus } from '@/lib/types';
import { ClientForm } from '@/components/client-form';
import { ClientsTable } from '@/components/clients-table';
import { DealForm } from '@/components/deal-form';
import { DealsFilters } from '@/components/filters';
import { DealsTable } from '@/components/deals-table';

type RequestState = 'idle' | 'loading' | 'error';
type ActiveTab = 'clients' | 'deals';

type ToastItem = {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
};

export default function HomePage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [statusFilter, setStatusFilter] = useState<'' | DealStatus>('');
  const [clientFilter, setClientFilter] = useState<'' | string>('');
  const [clientsPage, setClientsPage] = useState(1);
  const [clientsTotalPages, setClientsTotalPages] = useState(1);

  const [screenState, setScreenState] = useState<RequestState>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [clientSubmitting, setClientSubmitting] = useState(false);
  const [dealSubmitting, setDealSubmitting] = useState(false);
  const [deletingClientId, setDeletingClientId] = useState<string | null>(null);
  const [deletingDealId, setDeletingDealId] = useState<string | null>(null);
  const [updatingClientId, setUpdatingClientId] = useState<string | null>(null);
  const [updatingDealId, setUpdatingDealId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const dealsAbortControllerRef = useRef<AbortController | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('clients');

  const filters = useMemo(
    () => ({ status: statusFilter || undefined, clientId: clientFilter || undefined }),
    [statusFilter, clientFilter],
  );

  const showToast = useCallback((title: string, description: string, variant: ToastVariant) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, title, description, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 2600);
  }, []);

  const loadClients = useCallback(async (page: number) => {
    const response = await getClients(page, 10);
    setClients(response.items);
    setClientsPage(response.meta.page);
    setClientsTotalPages(Math.max(response.meta.totalPages, 1));
  }, []);

  const loadDeals = useCallback(async () => {
    dealsAbortControllerRef.current?.abort();
    const controller = new AbortController();
    dealsAbortControllerRef.current = controller;

    try {
      const response = await getDeals(filters, controller.signal);
      setDeals(response);
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return;
      }
      throw error;
    }
  }, [filters]);

  const loadAll = useCallback(async () => {
    setScreenState('loading');
    setErrorMessage(null);
    try {
      await Promise.all([loadClients(1), loadDeals()]);
      setScreenState('idle');
    } catch (error) {
      setScreenState('error');
      setErrorMessage(error instanceof Error ? error.message : 'Unexpected error');
    }
  }, [loadClients, loadDeals]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    void loadDeals().catch((error: unknown) => {
      setErrorMessage(error instanceof Error ? error.message : 'Failed to load deals');
    });
  }, [loadDeals]);

  useEffect(() => {
    return () => {
      dealsAbortControllerRef.current?.abort();
    };
  }, []);

  if (screenState === 'loading') {
    return <main className="mx-auto max-w-6xl px-4 py-6 text-sm text-slate-500 sm:px-6">Loading data...</main>;
  }

  return (
    <main className="mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
      <header className="space-y-1">
        <h1 className="text-xl font-bold sm:text-2xl">RGB CRM</h1>
        <p className="text-sm text-slate-500">Clients and deals management dashboard.</p>
      </header>

      {errorMessage ? <Alert>{errorMessage}</Alert> : null}

      <div className="grid w-full grid-cols-2 rounded-md border border-slate-200 bg-white p-1 sm:inline-flex sm:w-auto">
        <Button
          variant={activeTab === 'clients' ? 'default' : 'outline'}
          size="sm"
          className="w-full"
          onClick={() => setActiveTab('clients')}
        >
          Clients
        </Button>
        <Button
          variant={activeTab === 'deals' ? 'default' : 'outline'}
          size="sm"
          className="w-full"
          onClick={() => setActiveTab('deals')}
        >
          Deals
        </Button>
      </div>

      {activeTab === 'clients' ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Create Client</CardTitle>
            </CardHeader>
            <CardContent>
              <ClientForm
                isSubmitting={clientSubmitting}
                onSubmit={async (values) => {
                  setClientSubmitting(true);
                  setErrorMessage(null);
                  try {
                    await createClient(values);
                    await loadClients(clientsPage);
                    showToast('Client created', 'New client has been added.', 'success');
                  } catch (error) {
                    const message = error instanceof Error ? error.message : 'Failed to create client';
                    setErrorMessage(message);
                    showToast('Client creation failed', message, 'error');
                  } finally {
                    setClientSubmitting(false);
                  }
                }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Clients</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <ClientsTable
                clients={clients}
                deletingId={deletingClientId}
                updatingId={updatingClientId}
                onDelete={async (id) => {
                  setDeletingClientId(id);
                  setErrorMessage(null);
                  try {
                    await deleteClient(id);
                    await Promise.all([loadClients(clientsPage), loadDeals()]);
                    showToast('Client deleted', 'Client and related deals were removed.', 'success');
                  } catch (error) {
                    const message = error instanceof Error ? error.message : 'Failed to delete client';
                    setErrorMessage(message);
                    showToast('Client deletion failed', message, 'error');
                  } finally {
                    setDeletingClientId(null);
                  }
                }}
                onUpdate={async (id, payload) => {
                  setUpdatingClientId(id);
                  setErrorMessage(null);
                  try {
                    await updateClient(id, payload);
                    await Promise.all([loadClients(clientsPage), loadDeals()]);
                    showToast('Client updated', 'Client changes were saved.', 'success');
                  } catch (error) {
                    const message = error instanceof Error ? error.message : 'Failed to update client';
                    setErrorMessage(message);
                    showToast('Client update failed', message, 'error');
                    throw error;
                  } finally {
                    setUpdatingClientId(null);
                  }
                }}
              />
              <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={clientsPage <= 1}
                  onClick={() => void loadClients(clientsPage - 1)}
                >
                  Prev
                </Button>
                <span className="text-center text-sm text-slate-500">
                  Page {clientsPage} / {clientsTotalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={clientsPage >= clientsTotalPages}
                  onClick={() => void loadClients(clientsPage + 1)}
                >
                  Next
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Create Deal</CardTitle>
            </CardHeader>
            <CardContent>
              <DealForm
                clients={clients}
                isSubmitting={dealSubmitting}
                onSubmit={async (values) => {
                  setDealSubmitting(true);
                  setErrorMessage(null);
                  try {
                    await createDeal(values);
                    await loadDeals();
                    showToast('Deal created', 'New deal has been added.', 'success');
                  } catch (error) {
                    const message = error instanceof Error ? error.message : 'Failed to create deal';
                    setErrorMessage(message);
                    showToast('Deal creation failed', message, 'error');
                  } finally {
                    setDealSubmitting(false);
                  }
                }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Deals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <DealsFilters
                status={statusFilter}
                clientId={clientFilter}
                clients={clients}
                onStatusChange={setStatusFilter}
                onClientChange={setClientFilter}
              />
              <DealsTable
                deals={deals}
                clients={clients}
                deletingId={deletingDealId}
                updatingId={updatingDealId}
                onDelete={async (id) => {
                  setDeletingDealId(id);
                  setErrorMessage(null);
                  try {
                    await deleteDeal(id);
                    await loadDeals();
                    showToast('Deal deleted', 'Deal was removed successfully.', 'success');
                  } catch (error) {
                    const message = error instanceof Error ? error.message : 'Failed to delete deal';
                    setErrorMessage(message);
                    showToast('Deal deletion failed', message, 'error');
                  } finally {
                    setDeletingDealId(null);
                  }
                }}
                onUpdate={async (id, payload) => {
                  setUpdatingDealId(id);
                  setErrorMessage(null);
                  try {
                    await updateDeal(id, payload);
                    await loadDeals();
                    showToast('Deal updated', 'Deal changes were saved.', 'success');
                  } catch (error) {
                    const message = error instanceof Error ? error.message : 'Failed to update deal';
                    setErrorMessage(message);
                    showToast('Deal update failed', message, 'error');
                    throw error;
                  } finally {
                    setUpdatingDealId(null);
                  }
                }}
              />
            </CardContent>
          </Card>
        </>
      )}

      {screenState === 'error' ? (
        <Button onClick={() => void loadAll()} variant="outline">
          Retry loading
        </Button>
      ) : null}

      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            title={toast.title}
            description={toast.description}
            variant={toast.variant}
          />
        ))}
      </div>
    </main>
  );
}
