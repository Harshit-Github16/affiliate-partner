import Notification from '@/models/Notification';

export async function createNotification({
  userId,
  companyId = null,
  type,
  title,
  message,
  link = '',
}) {
  if (!userId) return null;
  try {
    return await Notification.create({
      userId,
      companyId,
      type,
      title,
      message,
      link, }); } catch (err) {
    console.error('[Notification Error]', err?.message);
    return null; }
}
