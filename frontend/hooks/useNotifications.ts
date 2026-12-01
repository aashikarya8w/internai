"use client";

import { useEffect, useCallback } from "react";
import { useNotificationStore } from "@/store/notificationStore";
import { studentApiService } from "@/services/api/studentApiService";
import { useAuthStore } from "@/store/authStore";
import type { Notification } from "@/types/notification";

export function useNotifications() {
  const store = useNotificationStore();
  const user = useAuthStore((s) => s.user);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = (await studentApiService.getNotifications({ limit: 50 })) as any;
      const raw = res?.data?.data ?? res?.data ?? [];
      if (Array.isArray(raw)) {
        const mapped: Notification[] = raw.map((n: any, idx: number) => ({
          id: String(n._id ?? n.id ?? idx),
          userId: String(n.userId ?? user.id),
          type: n.type ?? "SYSTEM",
          title: n.title ?? "Notification",
          message: n.message ?? "",
          read: Boolean(n.isRead ?? n.read),
          isRead: Boolean(n.isRead ?? n.read),
          actionUrl: n.actionUrl ?? n.link,
          createdAt: n.createdAt ?? new Date().toISOString(),
        }));
        store.setNotifications(mapped);
      }
    } catch {
      store.setNotifications([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = useCallback(
    async (id: string) => {
      store.markAsRead(id);
      try {
        await studentApiService.markNotificationRead(id);
      } catch {}
    },
    [store]
  );

  const markAllAsRead = useCallback(async () => {
    store.markAllAsRead();
    try {
      await studentApiService.markAllRead();
    } catch {}
  }, [store]);

  return {
    notifications: store.notifications,
    unreadCount: store.unreadCount,
    markAsRead,
    markAllAsRead,
    refetch: fetchNotifications,
  };
}
