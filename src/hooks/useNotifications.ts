import { useCallback, useEffect, useRef, useState } from "react";
import { apiClient } from "../api/client";
import {
  getNotificationsConnection,
  startNotificationsConnection,
  stopNotificationsConnection,
} from "../api/notifications.connection";

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: number;
  targetUrl: string | null;
  isRead: boolean;
  createdAt: string;
  readAt: string | null;
}

interface NotificationsResponse {
  unreadCount: number;
  totalCount: number;
  page: number;
  pageSize: number;
  items: AppNotification[];
}

/**
 * Single notifications implementation shared by the storefront header
 * and the workspace header. Replaces the two duplicated copies.
 */
export function useNotifications(enabled: boolean) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<NotificationsResponse>("/api/notifications", {
        params: { page: 1, pageSize: 10 },
      });
      setItems(response.data.items);
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // SignalR live stream
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const connection = getNotificationsConnection();

    const handleReceived = (notification: AppNotification) => {
      if (!active) return;
      setItems((current) =>
        current.some((item) => item.id === notification.id)
          ? current
          : [notification, ...current].slice(0, 10),
      );
      if (!notification.isRead) {
        setUnreadCount((count) => count + 1);
      }
    };

    connection.on("NotificationReceived", handleReceived);
    startNotificationsConnection().catch((error) => {
      console.error("SignalR connection failed:", error);
    });

    return () => {
      active = false;
      connection.off("NotificationReceived", handleReceived);
      void stopNotificationsConnection();
    };
  }, [enabled]);

  // Initial fetch
  useEffect(() => {
    if (enabled) void fetchNotifications();
  }, [enabled, fetchNotifications]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const toggleOpen = useCallback(() => {
    setOpen((current) => {
      const next = !current;
      if (next) void fetchNotifications();
      return next;
    });
  }, [fetchNotifications]);

  const markAsRead = useCallback(async (notification: AppNotification) => {
    if (notification.isRead) return;
    try {
      await apiClient.patch(`/api/notifications/${notification.id}/read`);
      setItems((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, isRead: true, readAt: new Date().toISOString() }
            : item,
        ),
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);
    try {
      await apiClient.patch("/api/notifications/read-all");
      setItems((current) =>
        current.map((item) => ({
          ...item,
          isRead: true,
          readAt: item.readAt ?? new Date().toISOString(),
        })),
      );
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
    } finally {
      setMarkingAll(false);
    }
  }, [unreadCount, markingAll]);

  const close = useCallback(() => setOpen(false), []);

  return {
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
  };
}
