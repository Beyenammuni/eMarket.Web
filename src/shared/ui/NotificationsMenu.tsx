import { Bell, BellRing, CheckCheck, LoaderCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../hooks/useNotifications";
import { formatDateTime } from "../lib/format";

/**
 * Shared notifications bell + dropdown used by both the storefront header
 * and the workspace header.
 */
export default function NotificationsMenu({ enabled }: { enabled: boolean }) {
  const navigate = useNavigate();
  const {
    open,
    items,
    unreadCount,
    loading,
    markingAll,
    containerRef,
    toggleOpen,
    close,
    markAsRead,
    markAllAsRead,
  } = useNotifications(enabled);

  const handleItemClick = async (notificationId: string) => {
    const notification = items.find((item) => item.id === notificationId);
    if (!notification) return;
    await markAsRead(notification);
    close();
    if (notification.targetUrl && notification.targetUrl.startsWith("/")) {
      navigate(notification.targetUrl);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={toggleOpen}
        aria-label="Bildirimler"
        aria-expanded={open}
        className={`relative flex h-10 w-10 items-center justify-center rounded-[10px] transition-colors ${
          open
            ? "bg-pine-50 text-pine-700"
            : "text-ink-muted hover:bg-mist hover:text-ink"
        }`}
      >
        <Bell size={19} strokeWidth={1.9} />
        {unreadCount > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-4.25 min-w-4.25 items-center justify-center rounded-full bg-sand-500 px-1 text-[9px] font-bold text-white ring-2 ring-paper">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
      <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(390px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-line bg-paper shadow-pop">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-mist/60 px-5 py-4">
          <div>
            <h3 className="text-sm font-bold text-ink">Bildirimler</h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              {unreadCount > 0 ? `${unreadCount} okunmamış bildirim` : "Tümü okundu"}
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={markingAll}
              className="flex items-center gap-1.5 text-xs font-semibold text-pine-700 transition-colors hover:text-pine-800 disabled:opacity-50"
            >
              {markingAll ? (
                <LoaderCircle size={14} className="animate-spin" />
              ) : (
                <CheckCheck size={15} />
              )}
              Tümünü okundu işaretle
            </button>
          )}
        </div>

        <div className="scroll-slim max-h-96 overflow-y-auto">
          {loading && items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12">
              <LoaderCircle size={24} className="animate-spin text-pine-500" />
              <p className="text-xs text-ink-muted">Bildirimler yükleniyor...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pine-50 text-pine-500">
                <BellRing size={21} />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">Henüz bildirim yok</p>
              <p className="mt-1 text-xs text-ink-muted">
                Bildirimleriniz burada görüntülenecek.
              </p>
            </div>
          ) : (
            items.map((notification) => (
              <button
                key={notification.id}
                type="button"
                onClick={() => void handleItemClick(notification.id)}
                className={`flex w-full gap-3 border-b border-line/70 px-5 py-4 text-left transition-colors last:border-0 hover:bg-pine-50/50 ${
                  !notification.isRead ? "bg-pine-50/40" : ""
                }`}
              >
                <span
                  className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] ${
                    notification.isRead
                      ? "bg-mist-deep text-ink-faint"
                      : "bg-pine-100 text-pine-700"
                  }`}
                >
                  <Bell size={15} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span
                      className={`text-[13px] ${
                        notification.isRead
                          ? "font-medium text-ink-muted"
                          : "font-bold text-ink"
                      }`}
                    >
                      {notification.title}
                    </span>
                    {!notification.isRead && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sand-500" />
                    )}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-xs leading-5 text-ink-muted">
                    {notification.message}
                  </span>
                  <span className="mt-2 block text-[10px] font-medium text-ink-faint">
                    {formatDateTime(notification.createdAt)}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      </div>
      )}
    </div>
  );
}
