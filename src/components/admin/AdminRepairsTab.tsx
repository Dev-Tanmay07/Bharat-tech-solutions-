import { useMemo, useState } from 'react';
import { Archive, MessageCircle, Phone, RotateCcw, X } from 'lucide-react';
import type { RepairRequest, RepairStatus } from '../../types/domain';
import { REPAIR_STATUSES } from '../../utils/constants';
import { buildWhatsAppLink } from '../../utils/whatsapp';
import { useStore } from '../../context/StoreContext';

export function AdminRepairsTab({
  repairs,
  onRefresh,
}: {
  repairs: RepairRequest[];
  onRefresh: () => Promise<void>;
}) {
  const { addToast } = useStore();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [showArchived, setShowArchived] = useState(false);
  const [selected, setSelected] = useState<RepairRequest | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [editEstimate, setEditEstimate] = useState('');
  const [editStatus, setEditStatus] = useState<RepairStatus>('New Request');

  const filtered = useMemo(() => {
    return repairs.filter((r) => {
      if (!showArchived && r.is_archived) return false;
      if (showArchived && !r.is_archived) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      return true;
    });
  }, [repairs, statusFilter, showArchived]);

  const openInspector = (r: RepairRequest) => {
    setSelected(r);
    setEditNotes(r.internal_notes || '');
    setEditEstimate(r.estimated_cost || '');
    setEditStatus(r.status);
  };

  const saveRepairUpdate = async () => {
    if (!selected) return;
    const res = await fetch(`/api/admin/repairs/${selected.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: editStatus,
        internal_notes: editNotes,
        estimated_cost: editEstimate,
      }),
    });
    if (res.ok) {
      addToast(`Updated repair ${selected.enquiry_code} to ${editStatus}.`, 'success');
      setSelected(null);
      await onRefresh();
    }
  };

  const toggleArchive = async (r: RepairRequest) => {
    const res = await fetch(`/api/admin/repairs/${r.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_archived: !r.is_archived }),
    });
    if (res.ok) {
      addToast(r.is_archived ? 'Repair enquiry restored.' : 'Repair enquiry archived.', 'success');
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter repair requests by status"
            className="rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-xs font-semibold"
          >
            <option value="">All Statuses</option>
            {REPAIR_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className={`rounded-lg border px-3.5 py-2 text-xs font-semibold ${
              showArchived ? 'border-[#17191C] bg-[#17191C] text-white' : 'border-[#E5E5E5] bg-white text-[#171717]'
            }`}
          >
            {showArchived ? 'Viewing Archived Enquiries' : 'Active Enquiries'}
          </button>
        </div>
        <span className="text-xs text-[#777777]">
          Total shown: <strong className="font-mono-num text-[#171717]">{filtered.length}</strong>
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E5E5E5] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E5E5E5] bg-[#F5F4F0] text-xs font-semibold text-[#777777]">
            <tr>
              <th className="px-4 py-3">Enquiry ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Device &amp; Issue</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Estimate</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#777777]">
                  No repair enquiries match this filter.
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="hover:bg-[#F5F4F0]/40">
                  <td className="px-4 py-3 font-mono-num text-xs font-semibold text-[#171717]">
                    {r.enquiry_code}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#171717]">{r.customer_name}</p>
                    <p className="font-mono-num text-xs text-[#777777]">{r.mobile_number}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#171717]">
                      {r.laptop_brand} {r.laptop_model}
                    </p>
                    <p className="text-xs text-[#777777]">{r.repair_type}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-[#171717]">{r.status}</td>
                  <td className="px-4 py-3 font-mono-num text-xs text-[#777777]">
                    {r.estimated_cost || 'Pending'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openInspector(r)}
                        className="rounded-lg border border-[#E5E5E5] px-3 py-1.5 text-xs font-semibold hover:bg-[#F5F4F0]"
                      >
                        Manage
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleArchive(r)}
                        aria-label={r.is_archived ? `Restore ${r.enquiry_code}` : `Archive ${r.enquiry_code}`}
                        className="rounded-lg border border-[#E5E5E5] p-2 hover:bg-[#F5F4F0]"
                      >
                        {r.is_archived ? <RotateCcw className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Repair Detail & Status Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17191C]/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
              <div>
                <p className="font-mono-num text-xs font-semibold text-[#8A6D46]">{selected.enquiry_code}</p>
                <h2 className="font-display text-xl font-bold text-[#171717]">
                  {selected.customer_name} · {selected.laptop_brand} {selected.laptop_model}
                </h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-2" aria-label="Close modal">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-[#F5F4F0] p-4 space-y-2 text-xs">
              <p><strong>Service:</strong> {selected.repair_type}</p>
              <p><strong>Preferred Contact:</strong> {selected.preferred_contact_method}</p>
              <p><strong>Problem Description:</strong> {selected.problem_description}</p>
            </div>

            {selected.images.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-[#171717] mb-2">Customer Uploaded Photos</p>
                <div className="flex flex-wrap gap-3">
                  {selected.images.map((img) => (
                    <a key={img.id} href={img.url} target="_blank" rel="noopener noreferrer">
                      <img src={img.url} alt="Repair upload" className="h-20 w-24 rounded-lg border border-[#E5E5E5] object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold">Repair Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as RepairStatus)}
                  className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm"
                >
                  {REPAIR_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold">Estimated Cost (INR)</label>
                <input
                  type="text"
                  value={editEstimate}
                  onChange={(e) => setEditEstimate(e.target.value)}
                  placeholder="e.g. ₹3,500 – ₹4,200"
                  className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm font-mono-num"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold">Internal Technician Notes</label>
              <textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E5E5] pt-4">
              <div className="flex items-center gap-2">
                <a
                  href={buildWhatsAppLink(
                    `91${selected.mobile_number.replace(/\D/g, '').slice(-10)}`,
                    `Hello ${selected.customer_name}, regarding your repair enquiry ${selected.enquiry_code} (${selected.laptop_brand} ${selected.laptop_model}) at Bharat Tech Solutions: status is "${editStatus}".`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] px-3 py-2 text-xs font-semibold"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#8A6D46]" />
                  <span>WhatsApp Customer</span>
                </a>
                <a
                  href={`tel:${selected.mobile_number}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] px-3 py-2 text-xs font-semibold"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call</span>
                </a>
              </div>

              <button
                type="button"
                onClick={saveRepairUpdate}
                className="rounded-lg bg-[#17191C] px-5 py-2 text-xs font-semibold text-white"
              >
                Save Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
