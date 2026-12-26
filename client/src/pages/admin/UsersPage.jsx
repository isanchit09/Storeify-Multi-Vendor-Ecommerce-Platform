import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, RotateCcw, Search, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { adminApi, getErrorMessage } from '../../lib/api';
import { ROLE_LABELS, STORE_STATUS_STYLES, USER_STATUS_STYLES } from '../../lib/constants';
import { formatCurrency, formatDate } from '../../lib/format';
import { cn } from '../../lib/utils';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { Select, Textarea } from '../../components/ui/Form';
import { Pagination } from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/Skeleton';

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], meta: null, counts: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [target, setTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    adminApi
      .users({ role, status, q: query, page, limit: 10 })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((loadError) => {
        if (active) setError(loadError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [role, status, query, page, reloadKey]);

  const submitSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setQuery(searchTerm.trim());
  };

  const nextStatus = target?.status === 'suspended' ? 'active' : 'suspended';
  const suspending = nextStatus === 'suspended';

  const applyStatus = async () => {
    if (!target) return;
    setUpdating(true);
    try {
      await adminApi.updateUserStatus(target.id, {
        status: nextStatus,
        reason: reason || '',
      });
      toast.success(
        nextStatus === 'suspended'
          ? `${target.name} has been suspended.`
          : `${target.name} can sign in again.`,
      );
      setTarget(null);
      setReason('');
      setReloadKey((key) => key + 1);
    } catch (updateError) {
      toast.error(getErrorMessage(updateError, 'Could not update this account.'));
    } finally {
      setUpdating(false);
    }
  };

  const roleTabs = [
    { value: '', label: 'Everyone', count: data.counts?.all },
    { value: 'customer', label: 'Customers', count: data.counts?.customers },
    { value: 'merchant', label: 'Merchants', count: data.counts?.merchants },
    { value: 'admin', label: 'Admins', count: data.counts?.admins },
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Community</p>
          <h1 className="mt-2 text-[28px] leading-tight text-ink sm:text-[32px]">People</h1>
          <p className="mt-1.5 text-[12px] text-muted">
            {data.counts?.all ?? '—'} accounts · {data.counts?.suspended ?? 0} suspended
          </p>
        </div>
        <Select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
          className="h-10 py-1.5 text-xs sm:w-40"
          aria-label="Filter by account status"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </Select>
      </div>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {roleTabs.map((tab) => (
            <button
              key={tab.value || 'all'}
              type="button"
              onClick={() => {
                setRole(tab.value);
                setPage(1);
              }}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition',
                role === tab.value
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line bg-white text-ink-soft hover:border-ink/25 hover:text-ink',
              )}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[9px] tabular',
                    role === tab.value ? 'bg-white/15 text-paper' : 'bg-paper text-muted',
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <form onSubmit={submitSearch} className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted/70" />
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by name or email…"
            className="input-base h-10 pl-9 text-xs"
          />
        </form>
      </div>

      <div className="mt-5">
        {error ? (
          <EmptyState
            icon={Users}
            title="Couldn’t load people"
            description="Something went wrong talking to the API. Please try again."
            action={
              <Button variant="secondary" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
                Try again
              </Button>
            }
          />
        ) : loading ? (
          <TableSkeleton rows={8} />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No accounts match that"
            description="Try a different role, status or search term."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setRole('');
                  setStatus('');
                  setSearchTerm('');
                  setQuery('');
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="table-shell overflow-x-auto">
              <table className="table-base min-w-[960px]">
                <thead>
                  <tr>
                    <th>Person</th>
                    <th>Role</th>
                    <th>Store</th>
                    <th>Orders</th>
                    <th>Lifetime spend</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((person) => (
                    <tr key={person.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={person.name} src={person.avatar} size="sm" />
                          <div className="min-w-0">
                            <p className="text-[12px] font-semibold text-ink">
                              {person.name}
                              {person.id === currentUser?.id && (
                                <span className="ml-1.5 rounded-full bg-brand-50 px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-wide text-brand-700">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="mt-0.5 text-[10px] text-muted">{person.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge
                          tone={
                            person.role === 'merchant'
                              ? 'brand'
                              : person.role === 'admin'
                                ? 'dark'
                                : 'neutral'
                          }
                        >
                          {ROLE_LABELS[person.role] || person.role}
                        </Badge>
                      </td>
                      <td>
                        {person.store ? (
                          <div>
                            <Link
                              to="/admin/stores"
                              className="text-[11px] font-medium text-ink hover:text-brand-700"
                            >
                              {person.store.name}
                            </Link>
                            <p className="mt-0.5">
                              <Badge className={STORE_STATUS_STYLES[person.store.status] || ''}>
                                {person.store.status}
                              </Badge>
                            </p>
                          </div>
                        ) : (
                          <span className="text-[11px] text-muted">—</span>
                        )}
                      </td>
                      <td className="text-[11.5px] tabular text-ink-soft">{person.ordersCount || 0}</td>
                      <td className="text-[11.5px] tabular text-ink-soft">
                        {formatCurrency(person.lifetimeSpend || 0)}
                      </td>
                      <td className="whitespace-nowrap text-[10.5px] text-muted">
                        {formatDate(person.createdAt)}
                      </td>
                      <td>
                        <Badge className={USER_STATUS_STYLES[person.status] || ''} dot={person.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}>
                          {person.status}
                        </Badge>
                      </td>
                      <td>
                        <div className="flex justify-end">
                          {person.id === currentUser?.id ? (
                            <span className="text-[9.5px] text-muted">Your account</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setTarget(person);
                                setReason('');
                              }}
                              className={cn(
                                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold transition',
                                person.status === 'suspended'
                                  ? 'border-brand-200 text-brand-700 hover:bg-brand-50'
                                  : 'border-line text-muted hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600',
                              )}
                            >
                              {person.status === 'suspended' ? (
                                <>
                                  <RotateCcw className="h-3 w-3" /> Reactivate
                                </>
                              ) : (
                                <>
                                  <Ban className="h-3 w-3" /> Suspend
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              className="mt-6"
              page={data.meta?.page || 1}
              totalPages={data.meta?.totalPages || 1}
              total={data.meta?.total}
              limit={data.meta?.limit}
              onChange={setPage}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => {
          setTarget(null);
          setReason('');
        }}
        onConfirm={applyStatus}
        title={suspending ? `Suspend ${target?.name}?` : `Reactivate ${target?.name}?`}
        description={
          suspending
            ? 'They will be signed out and cannot sign in again until reactivated. A merchant’s storefront is suspended at the same time.'
            : 'Their account will be able to sign in and shop again. A suspended storefront is not reopened automatically.'
        }
        confirmLabel={suspending ? 'Suspend account' : 'Reactivate account'}
        loading={updating}
        tone={suspending ? 'danger' : 'primary'}
      >
        {suspending ? (
          <div className="w-full">
            <p className="text-[12px] leading-relaxed text-ink-soft">
              Add an optional internal reason. It is stored on the account for reference.
            </p>
            <Textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Repeated policy violations, chargeback investigation…"
              className="mt-3 min-h-20 text-xs"
              maxLength={300}
            />
          </div>
        ) : (
          <p className="text-[12px] leading-relaxed text-ink-soft">
            This restores sign-in access. Use the Stores area if the storefront should also be
            reopened.
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}
