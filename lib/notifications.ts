import prisma from "@/lib/prisma";
import type { Role } from "@prisma/client";

export type NotificationType =
  | "INFO"
  | "CHAT_MESSAGE"
  | "PERMIT_NEW"
  | "PERMIT_VERIFIED"
  | "PERMIT_APPROVED"
  | "PERMIT_REJECTED"
  | "JSA_SUBMITTED";

interface NotifyUsersParams {
  userIds: string[];
  permitId?: string;
  title: string;
  message: string;
  type?: NotificationType;
  link?: string;
  excludeUserId?: string;
}

/**
 * Create in-app notifications for a deduplicated list of user IDs.
 * Errors are logged rather than thrown so notification dispatch never breaks core workflows.
 */
export async function notifyUsers({
  userIds,
  permitId,
  title,
  message,
  type = "INFO",
  link,
  excludeUserId,
}: NotifyUsersParams): Promise<void> {
  try {
    const uniqueIds = Array.from(
      new Set(userIds.filter((id) => Boolean(id) && id !== excludeUserId))
    );
    if (uniqueIds.length === 0) return;

    await prisma.notification.createMany({
      data: uniqueIds.map((userId) => ({
        userId,
        permitId: permitId ?? null,
        title,
        message,
        type,
        link: link ?? null,
      })),
    });
  } catch (err) {
    console.error("notifyUsers error:", err);
  }
}

interface NotifyRolesParams {
  roles: Role[];
  permitId?: string;
  title: string;
  message: string;
  type?: NotificationType;
  link?: string;
  excludeUserId?: string;
}

/**
 * Create in-app notifications for all users holding any of the given roles.
 */
export async function notifyRoles({
  roles,
  permitId,
  title,
  message,
  type = "INFO",
  link,
  excludeUserId,
}: NotifyRolesParams): Promise<void> {
  try {
    const users = await prisma.user.findMany({
      where: {
        role: { in: roles },
        ...(excludeUserId ? { id: { not: excludeUserId } } : {}),
      },
      select: { id: true },
    });

    await notifyUsers({
      userIds: users.map((u) => u.id),
      permitId,
      title,
      message,
      type,
      link,
      excludeUserId,
    });
  } catch (err) {
    console.error("notifyRoles error:", err);
  }
}

interface NotifyVendorParams {
  vendorId: string;
  permitId?: string;
  title: string;
  message: string;
  type?: NotificationType;
  link?: string;
  excludeUserId?: string;
}

/**
 * Create in-app notifications for all user accounts belonging to a vendor.
 */
export async function notifyVendorUsers({
  vendorId,
  permitId,
  title,
  message,
  type = "INFO",
  link,
  excludeUserId,
}: NotifyVendorParams): Promise<void> {
  try {
    const vendorUsers = await prisma.user.findMany({
      where: {
        vendorId,
        ...(excludeUserId ? { id: { not: excludeUserId } } : {}),
      },
      select: { id: true },
    });

    await notifyUsers({
      userIds: vendorUsers.map((u) => u.id),
      permitId,
      title,
      message,
      type,
      link,
      excludeUserId,
    });
  } catch (err) {
    console.error("notifyVendorUsers error:", err);
  }
}
