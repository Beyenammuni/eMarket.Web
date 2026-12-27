import { Plus, Users, X } from "lucide-react";
import Card from "../../shared/ui/Card";
import Button from "../../shared/ui/Button";
import { Input, Select } from "../../shared/ui/Input";
import { Banner, EmptyState } from "../../shared/ui/States";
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
    case "Owner": return "bg-sand-50 text-sand-600";
    case "Manager": return "bg-info-soft text-info";
    case "Employee": return "bg-mist-deep text-ink-muted";
    default: return "bg-mist-deep text-ink-muted";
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
    <Card
      title="Üyeler"
      description="Mağazada yetkili kullanıcılar ve rolleri"
      actions={
        <Button size="sm" icon={<Plus size={16} />} onClick={onShowAddMember}>
          Üye Ekle
        </Button>
      }
    >
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        {memberError && <Banner tone="danger">{memberError}</Banner>}

        {showAddMember && (
          <div className="rounded-[12px] border border-line bg-mist/70 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[15px] font-bold tracking-tight text-ink">Çalışan Ekle</h3>
              <button
                type="button"
                onClick={onCloseAddMember}
                aria-label="Üye ekleme formunu kapat"
                className="rounded-[10px] p-2 text-ink-faint transition-colors hover:bg-paper hover:text-ink-soft"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <Input
              id="business-member-user-id"
              label="Kullanıcı ID"
              type="text"
              value={newMemberUserId}
              onChange={(event) => onUserIdChange(event.target.value)}
              placeholder="Kullanıcı UUID"
              containerClassName="mt-4"
            />
            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="ghost" onClick={onCloseAddMember}>İptal</Button>
              <Button onClick={onAddMember} disabled={addingMember || !newMemberUserId.trim()} loading={addingMember}>
                {addingMember ? "Ekleniyor..." : "Ekle"}
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {members.length === 0 ? (
            <EmptyState
              icon={<Users size={24} aria-hidden="true" />}
              title="Henüz üye bulunmuyor"
              description="Üyeleri eklediğinizde burada görüntülenecek."
            />
          ) : members.map((member) => (
            <article
              key={member.userId}
              className="flex flex-col gap-3 rounded-[12px] border border-line bg-paper px-4 py-4 transition-colors hover:border-pine-200 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {users[member.userId]?.fullName ?? "Kullanıcı"}
                </p>
                <p className="mt-1 truncate text-xs text-ink-muted">
                  {users[member.userId]?.email ?? "E-posta yükleniyor..."}
                </p>
                {member.role !== "Owner" && member.userId !== currentUserId && (
                  <Select
                    aria-label="Üye rolü"
                    value={member.role}
                    disabled={changingRole === member.userId}
                    onChange={(event) => onChangeRole(member.userId, event.target.value as "Manager" | "Employee")}
                    options={[
                      { value: "Manager", label: "Müdür" },
                      { value: "Employee", label: "Personel" },
                    ]}
                    containerClassName="mt-3 max-w-45"
                  />
                )}
                {changingRole === member.userId && (
                  <span className="ml-2 text-xs text-ink-muted">Güncelleniyor...</span>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${roleStyle(member.role)}`}>
                  {member.role}
                </span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  member.isActive ? "bg-pine-50 text-pine-700" : "bg-danger-soft text-danger"
                }`}>
                  {member.isActive ? "Aktif" : "Pasif"}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Card>
  );
}
