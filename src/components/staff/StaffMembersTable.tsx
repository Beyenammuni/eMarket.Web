import { Crown, Trash2, Users, ShieldCheck } from "lucide-react";
import type { BusinessMember } from "../../api/businesses.api";
import { formatDate } from "../../shared/lib/format";

interface StaffMembersTableProps {
  members: BusinessMember[];
  roleLabels: Record<string, string>;
  roleOptions: { value: number; label: string }[];
  saving: boolean;
  onRoleChange: (userId: string, role: number) => void;
  onRemove: (userId: string) => void;
  canManagePermissions: boolean;
  onManagePermissions: (userId: string) => void;
}

export default function StaffMembersTable({
  members,
  roleLabels,
  roleOptions,
  saving,
  onRoleChange,
  onRemove,
  canManagePermissions,
  onManagePermissions,
}: StaffMembersTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-175 text-left text-sm">
        <thead className="bg-mist text-[11px] uppercase tracking-wide text-ink-muted">
          <tr>
            <th className="px-5 py-4 font-semibold">Personel</th>
            <th className="px-5 py-4 font-semibold">Rol</th>
            <th className="px-5 py-4 font-semibold">Durum</th>
            <th className="px-5 py-4 font-semibold">Katılma Tarihi</th>
            <th className="px-5 py-4 text-right font-semibold">İşlemler</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {members.map((member) => (
            <tr key={member.userId} className="transition-colors hover:bg-mist/60">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
                    {member.role === "Owner" ? <Crown size={18} aria-hidden="true" /> : <Users size={18} aria-hidden="true" />}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">
                      {member.role === "Owner" ? "Mağaza Sahibi" : "Personel"}
                    </p>
                    <p className="mt-0.5 max-w-60 truncate text-xs text-ink-faint">
                      {member.userId}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-5 py-4">
                <span className="text-sm font-medium text-ink-soft">
                  {roleLabels[member.role] || member.role}
                </span>
              </td>
              <td className="px-5 py-4">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  member.isActive
                    ? "bg-ok-soft text-ok"
                    : "bg-mist-deep text-ink-muted"
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${
                    member.isActive ? "bg-ok" : "bg-ink-faint"
                  }`} />
                  {member.isActive ? "Aktif" : "Pasif"}
                </span>
              </td>
              <td className="px-5 py-4 text-sm text-ink-muted">
                {formatDate(member.joinedAt)}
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
                        className="max-w-40 rounded-[10px] border border-line bg-paper px-2 py-2 text-xs outline-none focus:border-pine-500 disabled:opacity-50"
                        aria-label={`Personel rolü ${member.userId}`}
                      >
                        {roleOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      {canManagePermissions && (
                        <button
                          type="button"
                          onClick={() => onManagePermissions(member.userId)}
                          disabled={saving}
                          title="Yetkileri yönet"
                          aria-label={`Yetkileri yönet: ${member.userId}`}
                          className="rounded-[10px] p-2 text-ink-faint transition-colors hover:bg-pine-50 hover:text-pine-700 disabled:opacity-50"
                        >
                          <ShieldCheck size={17} aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onRemove(member.userId)}
                        disabled={saving}
                        title="Personeli kaldır"
                        aria-label="Personeli kaldır"
                        className="rounded-[10px] p-2 text-ink-faint transition-colors hover:bg-danger-soft hover:text-danger disabled:opacity-50"
                      >
                        <Trash2 size={17} aria-hidden="true" />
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
