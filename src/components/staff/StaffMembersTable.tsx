import { Crown, Trash2, Users } from "lucide-react";
import type { BusinessMember } from "../../api/businesses.api";

interface StaffMembersTableProps {
  members: BusinessMember[];
  roleLabels: Record<string, string>;
  roleOptions: { value: number; label: string }[];
  saving: boolean;
  onRoleChange: (userId: string, role: number) => void;
  onRemove: (userId: string) => void;
}

export default function StaffMembersTable({
  members,
  roleLabels,
  roleOptions,
  saving,
  onRoleChange,
  onRemove,
}: StaffMembersTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[700px] text-left">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-4 font-semibold">Personel</th>
            <th className="px-5 py-4 font-semibold">Rol</th>
            <th className="px-5 py-4 font-semibold">Durum</th>
            <th className="px-5 py-4 font-semibold">Katılma Tarihi</th>
            <th className="px-5 py-4 text-right font-semibold">İşlemler</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {members.map((member) => (
            <tr key={member.userId} className="transition-colors hover:bg-slate-50/70">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 font-bold text-emerald-800">
                    {member.role === "Owner" ? <Crown size={18} /> : <Users size={18} />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800">
                      {member.role === "Owner" ? "Mağaza Sahibi" : "Personel"}
                    </p>
                    <p className="mt-0.5 max-w-[240px] truncate text-xs text-slate-400">
                      {member.userId}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-5 py-4">
                <span className="text-sm font-medium text-slate-700">
                  {roleLabels[member.role] || member.role}
                </span>
              </td>
              <td className="px-5 py-4">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  member.isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${
                    member.isActive ? "bg-emerald-600" : "bg-slate-400"
                  }`} />
                  {member.isActive ? "Aktif" : "Pasif"}
                </span>
              </td>
              <td className="px-5 py-4 text-sm text-slate-500">
                {new Date(member.joinedAt).toLocaleDateString("tr-TR")}
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center justify-end gap-2">
                  {member.role !== "Owner" && (
                    <>
                      <select
                        value={
                          roleOptions.find(
                            (option) => option.label === roleLabels[member.role]
                          )?.value ?? 7
                        }
                        disabled={saving}
                        onChange={(event) => onRoleChange(member.userId, Number(event.target.value))}
                        className="max-w-40 rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-emerald-600 disabled:opacity-50"
                        aria-label={`Personel rolü ${member.userId}`}
                      >
                        {roleOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => onRemove(member.userId)}
                        disabled={saving}
                        title="Personeli kaldır"
                        aria-label="Personeli kaldır"
                        className="rounded-xl p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
