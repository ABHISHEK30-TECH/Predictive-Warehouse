"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { api, getErrorMessage } from "../../../services/api";
import { useFetch } from "../../../hooks/useFetch";
import {
  AccountStatus,
  ManagedUser,
  Pagination,
  TempCredentials,
  UserRole,
} from "../../../types";
import { ADMIN_ROLES } from "../../../lib/roles";
import { formatDate } from "../../../lib/format";
import {
  Badge,
  Tone,
  CredentialsModal,
  EmptyState,
  ErrorBanner,
  LoadingBlock,
  PageHeader,
  Pager,
  buttonClass,
} from "../../../components/ui";

const ROLES: UserRole[] = [
  "Super Admin",
  "Admin",
  "Warehouse Manager",
  "Inventory Staff",
  "Vendor",
  "Customer",
  "Content Manager", // NEW
  "HR Manager", // NEW
];
const STATUSES: AccountStatus[] = ["Active", "Pending", "Suspended"];

const ROLE_TONE: Record<UserRole, Tone> = {
  "Super Admin": "blue",
  Admin: "blue",
  "Warehouse Manager": "green",
  "Inventory Staff": "slate",
  Vendor: "amber",
  Customer: "amber",
  "Content Manager": "blue", // NEW
  "HR Manager": "blue", // NEW
};

const STATUS_TONE: Record<AccountStatus, Tone> = {
  Active: "green",
  Pending: "amber",
  Suspended: "red",
};

const selectClass =
  "px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500";

// The roles that can be given from this page (the backend checks the same rules)
function roleOptions(current: UserRole, iAmSuperAdmin: boolean): UserRole[] {
  const options: UserRole[] = [
    ...(iAmSuperAdmin ? (["Super Admin"] as UserRole[]) : []),
    "Warehouse Manager",
    "Inventory Staff",
    "Content Manager", // NEW
    "HR Manager", // NEW
  ];
  return options.includes(current) ? options : [current, ...options];
}

function UsersList() {
  const { user: me } = useAuth();
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") ?? "";

  const [role, setRole] = useState("");
  const [status, setStatus] = useState(
    STATUSES.includes(initialStatus as AccountStatus) ? initialStatus : "",
  );
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [credentials, setCredentials] = useState<{
    title: string;
    creds: TempCredentials;
  } | null>(null);

  const { data, loading, error, reload } = useFetch<{
    data: ManagedUser[];
    pagination: Pagination;
  }>("/admin/users", {
    role: role || undefined,
    status: status || undefined,
    search: search || undefined,
    page,
    limit: 20,
  });
  const users = data?.data ?? [];

  // Only a Super Admin may manage admin-level accounts (the backend enforces the same rule)
  const iAmSuperAdmin = me?.role === "Super Admin";

  const run = async (id: string, action: () => Promise<void>) => {
    setBusyId(id);
    setActionError(null);
    try {
      await action();
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const setUserStatus = (u: ManagedUser, next: "Active" | "Suspended") => {
    if (
      next === "Suspended" &&
      !window.confirm(
        `Suspend ${u.name}? They lose access at their next request.`,
      )
    ) {
      return;
    }
    run(u._id, async () => {
      await api.patch(`/admin/users/${u._id}/status`, { status: next });
    });
  };

  const changeRole = (u: ManagedUser, next: UserRole) => {
    if (next === u.role) return;
    if (
      !window.confirm(
        `Change the role of ${u.name} from ${u.role} to ${next}? They must sign in again.`,
      )
    )
      return;
    run(u._id, async () => {
      await api.patch(`/admin/users/${u._id}/role`, { role: next });
    });
  };

  const resetPassword = (u: ManagedUser) => {
    if (
      !window.confirm(
        `Reset the password of ${u.name}? The old password stops working immediately.`,
      )
    )
      return;
    run(u._id, async () => {
      const res = await api.post(`/admin/users/${u._id}/reset-password`);
      setCredentials({
        title: `New password for ${u.name}`,
        creds: res.data.data as TempCredentials,
      });
    });
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle="Every login on the platform. Approve new registrations, change roles, suspend accounts, or reset a forgotten password."
      />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === "Pending" ? "Pending (waiting for approval)" : s}
            </option>
          ))}
        </select>

        <form onSubmit={submitSearch} className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name or email, then press Enter"
            className="pl-9 pr-3 py-2 w-72 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </form>
      </div>

      <p className="text-[11px] text-slate-400 mb-4">
        Pending accounts cannot sign in: Approve lets them in, Suspend rejects
        the request. A vendor or customer login also depends on its company, so
        use the Vendors or Customers page for that.
      </p>

      {error && <ErrorBanner message={error} onRetry={reload} />}
      {actionError && <ErrorBanner message={actionError} />}
      {loading && !data && <LoadingBlock />}
      {data && users.length === 0 && (
        <EmptyState text="No users match these filters." />
      )}

      {users.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-wide text-slate-400 border-b border-slate-100">
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Created</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const busy = busyId === u._id;
                const isMe = u._id === me?.id;
                const adminLevel = ADMIN_ROLES.includes(u.role);
                const canManage = !isMe && (!adminLevel || iAmSuperAdmin);
                const canChangeRole =
                  canManage && u.role !== "Vendor" && u.role !== "Customer";
                const userStatus: AccountStatus = u.status ?? "Active";

                return (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">
                        {u.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {u.email}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {canChangeRole ? (
                        <select
                          value={u.role}
                          disabled={busy}
                          onChange={(e) =>
                            changeRole(u, e.target.value as UserRole)
                          }
                          className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {roleOptions(u.role, iAmSuperAdmin).map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Badge tone={ROLE_TONE[u.role]}>{u.role}</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={STATUS_TONE[userStatus]}>{userStatus}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{u.department}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-2">
                        {isMe && (
                          <span className="text-[11px] text-slate-400">
                            This is you
                          </span>
                        )}
                        {!isMe && !canManage && (
                          <span className="text-[11px] text-slate-400">
                            Super Admin only
                          </span>
                        )}
                        {canManage && (
                          <>
                            {userStatus === "Suspended" && (
                              <button
                                type="button"
                                className={buttonClass()}
                                disabled={busy}
                                onClick={() => setUserStatus(u, "Active")}
                              >
                                Reactivate
                              </button>
                            )}
                            {userStatus === "Pending" && (
                              <button
                                type="button"
                                className={buttonClass("primary")}
                                disabled={busy}
                                onClick={() => setUserStatus(u, "Active")}
                              >
                                Approve
                              </button>
                            )}
                            {userStatus !== "Suspended" && (
                              <button
                                type="button"
                                className={buttonClass("danger")}
                                disabled={busy}
                                onClick={() => setUserStatus(u, "Suspended")}
                              >
                                {userStatus === "Pending"
                                  ? "Reject"
                                  : "Suspend"}
                              </button>
                            )}
                            <button
                              type="button"
                              className={buttonClass()}
                              disabled={busy}
                              onClick={() => resetPassword(u)}
                            >
                              Reset password
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pager pagination={data?.pagination} onPage={setPage} />

      {credentials && (
        <CredentialsModal
          title={credentials.title}
          credentials={credentials.creds}
          onClose={() => setCredentials(null)}
        />
      )}
    </div>
  );
}

// useSearchParams must be inside a Suspense boundary, or "next build" fails
export default function AdminUsersPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <UsersList />
    </Suspense>
  );
}
