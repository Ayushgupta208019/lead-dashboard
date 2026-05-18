import { Download, Eye, Pencil, Plus, Search, ShieldCheck, Trash2, UserRound, UsersRound } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Field, SelectField } from "../components/Field";
import { Layout } from "../components/Layout";
import { Modal } from "../components/Modal";
import { Loader } from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import { useDebounce } from "../hooks/useDebounce";
import { ApiClientError, api } from "../lib/api";
import type { ApiMeta, Lead, LeadFilters, LeadPayload, LeadSource, LeadStatus } from "../types/api";

const statusOptions: Array<{ label: string; value: LeadStatus | "" }> = [
  { label: "All statuses", value: "" },
  { label: "New", value: "New" },
  { label: "Contacted", value: "Contacted" },
  { label: "Qualified", value: "Qualified" },
  { label: "Lost", value: "Lost" }
];

const sourceOptions: Array<{ label: string; value: LeadSource | "" }> = [
  { label: "All sources", value: "" },
  { label: "Website", value: "Website" },
  { label: "Instagram", value: "Instagram" },
  { label: "Referral", value: "Referral" }
];

const defaultPayload: LeadPayload = {
  name: "",
  email: "",
  status: "New",
  source: "Website"
};

const statusBadge: Record<LeadStatus, string> = {
  New: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200",
  Contacted: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-200",
  Qualified: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200",
  Lost: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200"
};

export const DashboardPage = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<ApiMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState<LeadFilters>({ status: "", source: "", search: "", sort: "latest", page: 1 });
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [modalMode, setModalMode] = useState<"create" | "edit" | "details" | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [payload, setPayload] = useState<LeadPayload>(defaultPayload);

  const activeFilters = filters;
  const isAdmin = user?.role === "admin";
  const qualifiedCount = leads.filter((lead) => lead.status === "Qualified").length;
  const newCount = leads.filter((lead) => lead.status === "New").length;
  const roleContent = isAdmin
    ? {
        icon: UsersRound,
        eyebrow: "Admin workspace",
        title: "Team leads control center",
        description: "You can view every lead, export filtered records, and remove leads when cleanup is needed.",
        scope: "All team leads",
        action: "Full CRUD access",
        emptyTitle: "No team leads found",
        emptyMessage: "Create the first lead or adjust filters to review the full team pipeline."
      }
    : {
        icon: UserRound,
        eyebrow: "Sales workspace",
        title: "My sales pipeline",
        description: "You can manage only the leads assigned to your account. Delete access is reserved for admins.",
        scope: "My assigned leads",
        action: "Create, view, update, export",
        emptyTitle: "No assigned leads found",
        emptyMessage: "Create a lead to start tracking your own pipeline, or adjust the active filters."
      };
  const RoleIcon = roleContent.icon;

  useEffect(() => {
    setFilters((current) => {
      if (current.search === debouncedSearch) {
        return current;
      }

      return { ...current, search: debouncedSearch, page: 1 };
    });
  }, [debouncedSearch]);

  useEffect(() => {
    const loadLeads = async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await api.listLeads(activeFilters);
        setLeads(response.data?.leads ?? []);
        setMeta(response.meta ?? { page: activeFilters.page, limit: 10, total: 0, totalPages: 0 });
      } catch (err) {
        setError(err instanceof ApiClientError ? err.message : "Unable to load leads.");
      } finally {
        setIsLoading(false);
      }
    };

    void loadLeads();
  }, [activeFilters]);

  const openCreate = () => {
    setPayload(defaultPayload);
    setSelectedLead(null);
    setModalMode("create");
  };

  const openEdit = (lead: Lead) => {
    setPayload({
      name: lead.name,
      email: lead.email,
      status: lead.status,
      source: lead.source
    });
    setSelectedLead(lead);
    setModalMode("edit");
  };

  const refreshLeads = async () => {
    const response = await api.listLeads(activeFilters);
    setLeads(response.data?.leads ?? []);
    setMeta(response.meta ?? meta);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (payload.name.trim().length < 2 || !payload.email.includes("@")) {
      setError("Enter a valid lead name and email.");
      return;
    }

    try {
      setIsSubmitting(true);
      if (modalMode === "edit" && selectedLead) {
        await api.updateLead(selectedLead._id, payload);
      } else {
        await api.createLead(payload);
      }
      setModalMode(null);
      await refreshLeads();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to save lead.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (lead: Lead) => {
    const confirmed = window.confirm(`Delete ${lead.name}?`);
    if (!confirmed) return;

    try {
      await api.deleteLead(lead._id);
      await refreshLeads();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to delete lead.");
    }
  };

  const handleExport = async () => {
    try {
      const blob = await api.exportLeads(activeFilters);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "leads.csv";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Unable to export leads.");
    }
  };

  return (
    <Layout>
      <section className="mb-5 grid gap-4 rounded-md border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 lg:grid-cols-[1fr_auto]">
        <div className="flex gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-mint/10 text-mint">
            <RoleIcon className="h-6 w-6" aria-hidden />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-mint">{roleContent.eyebrow}</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-950 dark:text-white">{roleContent.title}</h2>
            <p className="mt-1 max-w-2xl text-sm text-gray-600 dark:text-gray-300">{roleContent.description}</p>
          </div>
        </div>
        <div className="grid min-w-full gap-3 sm:grid-cols-3 lg:min-w-[520px]">
          <div className="rounded-md border border-gray-200 px-4 py-3 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">Scope</p>
            <p className="mt-1 text-sm font-semibold">{roleContent.scope}</p>
          </div>
          <div className="rounded-md border border-gray-200 px-4 py-3 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">Permission</p>
            <p className="mt-1 text-sm font-semibold">{roleContent.action}</p>
          </div>
          <div className="rounded-md border border-gray-200 px-4 py-3 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">Delete</p>
            <p className={`mt-1 text-sm font-semibold ${isAdmin ? "text-emerald-600" : "text-amber-600"}`}>
              {isAdmin ? "Enabled" : "Admin only"}
            </p>
          </div>
        </div>
      </section>

      <section className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-sm text-gray-500 dark:text-gray-400">{isAdmin ? "Team records" : "My records"}</p>
          <p className="mt-1 text-2xl font-bold">{meta.total}</p>
        </div>
        <div className="rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-sm text-gray-500 dark:text-gray-400">Qualified on this page</p>
          <p className="mt-1 text-2xl font-bold">{qualifiedCount}</p>
        </div>
        <div className="rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <p className="text-sm text-gray-500 dark:text-gray-400">New on this page</p>
          <p className="mt-1 text-2xl font-bold">{newCount}</p>
        </div>
      </section>

      <section className="mb-5 grid gap-3 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 md:grid-cols-[1.5fr_1fr_1fr_0.8fr_auto_auto]">
        <label className="relative block text-sm font-medium text-gray-700 dark:text-gray-200">
          Search
          <Search className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 text-gray-400" />
          <input
            className="mt-1 h-11 w-full rounded-md border border-gray-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-mint focus:ring-2 focus:ring-mint/20 dark:border-gray-700 dark:bg-gray-950"
            placeholder="Name or email"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </label>
        <SelectField
          id="status"
          label="Status"
          value={filters.status}
          onChange={(event) => setFilters({ ...filters, status: event.target.value as LeadStatus | "", page: 1 })}
          options={statusOptions}
        />
        <SelectField
          id="source"
          label="Source"
          value={filters.source}
          onChange={(event) => setFilters({ ...filters, source: event.target.value as LeadSource | "", page: 1 })}
          options={sourceOptions}
        />
        <SelectField
          id="sort"
          label="Sort"
          value={filters.sort}
          onChange={(event) => setFilters({ ...filters, sort: event.target.value as "latest" | "oldest", page: 1 })}
          options={[
            { label: "Latest", value: "latest" },
            { label: "Oldest", value: "oldest" }
          ]}
        />
        <div className="flex items-end">
          <Button className="w-full" variant="secondary" onClick={handleExport}>
            <Download className="h-4 w-4" />
            CSV
          </Button>
        </div>
        <div className="flex items-end">
          <Button className="w-full" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Lead
          </Button>
        </div>
      </section>

      {error ? <p className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{error}</p> : null}

      <section className="rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <div>
            <h2 className="text-base font-semibold">{isAdmin ? "Team leads" : "My leads"}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {meta.total} {isAdmin ? "team records" : "assigned records"}
            </p>
          </div>
          {isLoading ? <Loader /> : null}
        </div>

        {!isLoading && leads.length === 0 ? (
          <div className="p-4">
            <EmptyState title={roleContent.emptyTitle} message={roleContent.emptyMessage} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-950 dark:text-gray-400">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">{isAdmin ? "Admin actions" : "Sales actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {leads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-gray-50 dark:hover:bg-gray-950">
                    <td className="px-4 py-3 font-medium">{lead.name}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{lead.email}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadge[lead.status]}`}>{lead.status}</span>
                    </td>
                    <td className="px-4 py-3">{lead.source}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{new Date(lead.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" className="h-9 w-9 px-0" onClick={() => { setSelectedLead(lead); setModalMode("details"); }} title="View lead">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" className="h-9 w-9 px-0" onClick={() => openEdit(lead)} title="Edit lead">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {isAdmin ? (
                          <Button variant="ghost" className="h-9 w-9 px-0 text-red-600" onClick={() => void handleDelete(lead)} title="Delete lead">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        ) : (
                          <span className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-xs font-medium text-gray-500 dark:text-gray-400" title="Delete is admin only">
                            <ShieldCheck className="h-4 w-4" />
                            Protected
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 dark:border-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Page {meta.totalPages === 0 ? 0 : meta.page} of {meta.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              disabled={filters.page <= 1}
              onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              disabled={filters.page >= meta.totalPages}
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
            >
              Next
            </Button>
          </div>
        </div>
      </section>

      <Modal title={modalMode === "edit" ? "Edit lead" : "Create lead"} isOpen={modalMode === "create" || modalMode === "edit"} onClose={() => setModalMode(null)}>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <Field id="lead-name" label="Name" value={payload.name} onChange={(event) => setPayload({ ...payload, name: event.target.value })} />
          <Field id="lead-email" label="Email" type="email" value={payload.email} onChange={(event) => setPayload({ ...payload, email: event.target.value })} />
          <SelectField
            id="lead-status"
            label="Status"
            value={payload.status}
            onChange={(event) => setPayload({ ...payload, status: event.target.value as LeadStatus })}
            options={statusOptions.filter((option) => option.value)}
          />
          <SelectField
            id="lead-source"
            label="Source"
            value={payload.source}
            onChange={(event) => setPayload({ ...payload, source: event.target.value as LeadSource })}
            options={sourceOptions.filter((option) => option.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalMode(null)}>
              Cancel
            </Button>
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? <Loader label="Saving" /> : "Save lead"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal title="Lead details" isOpen={modalMode === "details"} onClose={() => setModalMode(null)}>
        {selectedLead ? (
          <dl className="grid gap-3 text-sm">
            <div>
              <dt className="font-semibold">Name</dt>
              <dd className="text-gray-600 dark:text-gray-300">{selectedLead.name}</dd>
            </div>
            <div>
              <dt className="font-semibold">Email</dt>
              <dd className="text-gray-600 dark:text-gray-300">{selectedLead.email}</dd>
            </div>
            <div>
              <dt className="font-semibold">Status</dt>
              <dd className="text-gray-600 dark:text-gray-300">{selectedLead.status}</dd>
            </div>
            <div>
              <dt className="font-semibold">Source</dt>
              <dd className="text-gray-600 dark:text-gray-300">{selectedLead.source}</dd>
            </div>
            <div>
              <dt className="font-semibold">Created at</dt>
              <dd className="text-gray-600 dark:text-gray-300">{new Date(selectedLead.createdAt).toLocaleString()}</dd>
            </div>
          </dl>
        ) : null}
      </Modal>
    </Layout>
  );
};
