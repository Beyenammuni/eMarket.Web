import { Plus, Users, X } from "lucide-react";
import type { BusinessMember } from "../../api/businesses.api";
import type { User } from "../../api/users.api";

type Props = {
  members: BusinessMember[];
  users: Record<string, User>;
  currentUserId: string | null;
  changingRole: string | null;
  showAddMember: boolean;
  newMemberUserId: string;
  addingMember: boolean;
  memberError: string;
  onShowAddMember: () => void;
  onCloseAddMember: () => void;
  onUserIdChange: (value: string) => void;
  onAddMember: () => void;
  onChangeRole: (userId: string, role: "Manager" | "Employee") => void;
};

function roleStyle(role: string) {
  switch (role) {
    case "Owner": return "bg-purple-50 text-purple-700";
    case "Manager": return "bg-blue-50 text-blue-700";
    case "Employee": return "bg-gray-100 text-gray-700";
    default: return "bg-gray-100 text-gray-600";
  }
}

export default function BusinessMembersPanel({
  members,
  users,
  currentUserId,
  changingRole,
  showAddMember,
  newMemberUserId,
  addingMember,
  memberError,
  onShowAddMember,
  onCloseAddMember,
  onUserIdChange,
  onAddMember,
  onChangeRole,
}: Props) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-800/5">
            <Users size={19} />
          </span>
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-900">Üyeler</h2>
            <p className="mt-1 text-xs text-gray-500">Mağazada yetkili kullanıcılar ve rolleri</p>
          </div>
        </div>
        <button type="button" onClick={onShowAddMember} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-800 to-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-950/10 transition hover:from-emerald-900 hover:to-teal-800">
          <Plus size={16} /> Üye Ekle
        </button>
      </div>

      {memberError && (
        <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{memberError}</p>
      )}

      {showAddMember && (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-gray-900">Çalışan Ekle</h3>
            <button type="button" onClick={onCloseAddMember} aria-label="Üye ekleme formunu kapat" className="rounded-lg p-2 text-gray-400 transition hover:bg-white hover:text-gray-700">
              <X size={18} />
            </button>
          </div>
          <label htmlFor="business-member-user-id" className="mt-4 block text-sm font-medium text-gray-700">Kullanıcı ID</label>
          <input id="business-member-user-id" type="text" value={newMemberUserId} onChange={(event) => onUserIdChange(event.target.value)} placeholder="Kullanıcı UUID" className="mt-2 w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100" />
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onCloseAddMember} className="rounded-xl px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-white">İptal</button>
            <button type="button" onClick={onAddMember} disabled={addingMember || !newMemberUserId.trim()} className="rounded-xl bg-[#0F766E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#115E59] disabled:cursor-not-allowed disabled:opacity-50">
              {addingMember ? "Ekleniyor..." : "Ekle"}
            </button>
          </div>
        </div>
      )}

      <div className="mt-5 space-y-3">
        {members.length === 0 ? (
          <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-[#E4E9EF] bg-[#F8FAFC] px-4 text-center">
            <Users size={24} className="text-gray-400" />
            <p className="mt-3 text-sm font-semibold text-gray-800">Henüz üye bulunmuyor</p>
            <p className="mt-1 text-sm text-gray-500">Üyeleri eklediğinizde burada görüntülenecek.</p>
          </div>
        ) : members.map((member) => (
          <article key={member.userId} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 transition hover:border-slate-300 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-900">{users[member.userId]?.fullName ?? "Kullanıcı"}</p>
              <p className="mt-1 truncate text-xs text-gray-500">{users[member.userId]?.email ?? "E-posta yükleniyor..."}</p>
              {member.role !== "Owner" && member.userId !== currentUserId && (
                <label className="mt-3 block">
                  <span className="sr-only">Üye rolü</span>
                  <select value={member.role} disabled={changingRole === member.userId} onChange={(event) => onChangeRole(member.userId, event.target.value as "Manager" | "Employee")} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:opacity-60">
                    <option value="Manager">Müdür</option>
                    <option value="Employee">Personel</option>
                  </select>
                  {changingRole === member.userId && <span className="ml-2 text-xs text-gray-500">Güncelleniyor...</span>}
                </label>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${roleStyle(member.role)}`}>{member.role}</span>
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${member.isActive ? "bg-[#E6F4F1] text-[#0F766E]" : "bg-red-50 text-red-600"}`}>{member.isActive ? "Aktif" : "Pasif"}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
