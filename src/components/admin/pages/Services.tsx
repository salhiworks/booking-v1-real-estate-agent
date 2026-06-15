import { useEffect, useState } from "react";
import {
  Edit3,
  Loader2,
  Plus,
  Power,
  PowerOff,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";
import PageHeader from "../PageHeader";
import Modal from "../Modal";
import type { Service } from "../../../lib/types";
import { formatCurrency, formatDuration } from "../../../lib/availability";

interface ServiceFormState {
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
}

const EMPTY_FORM: ServiceFormState = {
  name: "",
  description: "",
  duration_minutes: 60,
  price: 0,
  is_active: true,
};

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Service | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("services")
      .select("*")
      .order("created_at", { ascending: true });
    if (data) setServices(data as Service[]);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditing(null);
    setCreating(true);
  };

  const openEdit = (service: Service) => {
    setForm({
      name: service.name,
      description: service.description || "",
      duration_minutes: service.duration_minutes,
      price: Number(service.price),
      is_active: service.is_active,
    });
    setEditing(service);
    setCreating(false);
  };

  const closeModal = () => {
    setEditing(null);
    setCreating(false);
  };

  const save = async () => {
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      duration_minutes: Number(form.duration_minutes),
      price: Number(form.price),
      is_active: form.is_active,
    };
    if (editing) {
      const { error } = await supabase
        .from("services")
        .update(payload)
        .eq("id", editing.id);
      if (!error) {
        setServices((prev) =>
          prev.map((s) => (s.id === editing.id ? { ...s, ...payload } : s))
        );
        closeModal();
      }
    } else {
      const { data, error } = await supabase
        .from("services")
        .insert(payload)
        .select()
        .single();
      if (!error && data) {
        setServices((prev) => [...prev, data as Service]);
        closeModal();
      }
    }
    setSaving(false);
  };

  const toggleActive = async (service: Service) => {
    setTogglingId(service.id);
    const next = !service.is_active;
    const { error } = await supabase
      .from("services")
      .update({ is_active: next })
      .eq("id", service.id);
    if (!error) {
      setServices((prev) =>
        prev.map((s) => (s.id === service.id ? { ...s, is_active: next } : s))
      );
    }
    setTogglingId(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Catalog"
        title="Services"
        description="Manage what clients can book. Inactive services stay here but won't appear on the public site."
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            New service
          </button>
        }
      />

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-ink-500">
            <Loader2 className="h-5 w-5 animate-spin inline" /> Loading…
          </div>
        ) : services.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-2xl text-ink-950">
              No services yet
            </p>
            <p className="text-ink-600 mt-2">
              Add your first consultation type to start accepting bookings.
            </p>
            <button onClick={openCreate} className="btn-primary mt-6 mx-auto">
              <Plus className="h-4 w-4" />
              Create service
            </button>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-sand-50/60 text-ink-500 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3 text-left">Service</th>
                <th className="px-5 py-3 text-left">Duration</th>
                <th className="px-5 py-3 text-left">Price</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {services.map((s) => (
                <tr key={s.id}>
                  <td className="px-5 py-4 align-top">
                    <p className="font-medium text-ink-900">{s.name}</p>
                    {s.description && (
                      <p className="text-xs text-ink-500 mt-1 max-w-md line-clamp-2">
                        {s.description}
                      </p>
                    )}
                  </td>
                  <td className="px-5 py-4 align-top text-ink-800">
                    {formatDuration(s.duration_minutes)}
                  </td>
                  <td className="px-5 py-4 align-top text-ink-800">
                    {formatCurrency(s.price)}
                  </td>
                  <td className="px-5 py-4 align-top">
                    <span
                      className={`chip ${
                        s.is_active
                          ? "bg-emerald2-500/10 text-emerald2-600 ring-emerald2-500/20"
                          : "bg-ink-100 text-ink-600 ring-ink-200"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          s.is_active ? "bg-emerald2-500" : "bg-ink-400"
                        }`}
                      />
                      {s.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-5 py-4 align-top text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => openEdit(s)}
                        className="btn-secondary py-2 px-3 text-xs"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => toggleActive(s)}
                        disabled={togglingId === s.id}
                        className="btn-secondary py-2 px-3 text-xs"
                      >
                        {s.is_active ? (
                          <>
                            <PowerOff className="h-3.5 w-3.5" /> Deactivate
                          </>
                        ) : (
                          <>
                            <Power className="h-3.5 w-3.5" /> Activate
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal
        open={creating || !!editing}
        onClose={closeModal}
        title={editing ? "Edit service" : "Create new service"}
        description={
          editing
            ? "Update the details and save. Changes apply to the booking flow immediately."
            : "Add a new consultation type. Active services appear instantly on the booking page."
        }
        size="lg"
        footer={
          <>
            <button onClick={closeModal} className="btn-secondary">
              Cancel
            </button>
            <button
              onClick={save}
              disabled={saving || !form.name.trim() || form.duration_minutes <= 0}
              className="btn-primary"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editing ? "Save changes" : "Create service"}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Service name</label>
            <input
              type="text"
              className="input mt-2"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Buyer Consultation"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Description</label>
            <textarea
              rows={3}
              className="input mt-2 resize-none"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="A private session to outline budget, neighborhoods, and timeline."
            />
          </div>
          <div>
            <label className="label">Duration (minutes)</label>
            <input
              type="number"
              min={5}
              step={5}
              className="input mt-2"
              value={form.duration_minutes}
              onChange={(e) =>
                setForm({
                  ...form,
                  duration_minutes: Number(e.target.value),
                })
              }
            />
          </div>
          <div>
            <label className="label">Price (USD)</label>
            <input
              type="number"
              min={0}
              step={1}
              className="input mt-2"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: Number(e.target.value) })
              }
            />
          </div>
          <div className="sm:col-span-2 flex items-center gap-3 rounded-xl bg-sand-50 ring-1 ring-sand-100 p-4">
            <label className="inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
              />
              <div className="w-10 h-6 bg-ink-200 peer-checked:bg-navy-900 rounded-full transition relative">
                <div
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                    form.is_active ? "translate-x-4" : ""
                  }`}
                />
              </div>
            </label>
            <div>
              <p className="text-sm font-medium text-ink-900">Active</p>
              <p className="text-xs text-ink-500">
                Only active services are shown to clients on the public site.
              </p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
