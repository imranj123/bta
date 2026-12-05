import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'bta.reminders';
export const supported = Platform.OS !== 'web';
export const DEFAULTS = {
  morning: { on: true, hour: 6, minute: 0 },
  evening: { on: true, hour: 16, minute: 30 },
  night: { on: false, hour: 19, minute: 0 },
};
const COPY = {
  morning: ['Time for your Morning Adhkar', "Start your day in Allah's protection. About 12 minutes."],
  evening: ['Time for your Evening Adhkar', "Before Maghrib, remember Allah and be protected through the night."],
  night: ['Last two verses of Al-Baqarah', 'Recite them tonight: they will suffice you.'],
};

const N = () => require('expo-notifications');

export async function loadReminders() {
  try { return { ...DEFAULTS, ...JSON.parse((await AsyncStorage.getItem(KEY)) || '{}') }; } catch { return DEFAULTS; }
}

export function setupNotifications(onOpen) {
  if (!supported) return () => {};
  const Notifications = N();
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  Notifications.setNotificationChannelAsync('adhkar', { name: 'Adhkar reminders', importance: Notifications.AndroidImportance.HIGH }).catch(() => {});
  Notifications.setNotificationCategoryAsync('adhkar', [
    { identifier: 'start', buttonTitle: 'Start now', options: { opensAppToForeground: true } },
    { identifier: 'snooze', buttonTitle: 'Remind me in 30 min', options: { opensAppToForeground: false } },
  ]).catch(() => {});
  const sub = Notifications.addNotificationResponseReceivedListener(async (r) => {
    const session = r.notification.request.content.data?.session;
    if (r.actionIdentifier === 'snooze') {
      const [title, body] = COPY[session] || COPY.morning;
      await Notifications.scheduleNotificationAsync({
        content: { title, body, data: { session }, categoryIdentifier: 'adhkar' },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 30 * 60, channelId: 'adhkar' },
      });
    } else if (session) onOpen(session);
  });
  return () => sub.remove();
}

export async function saveReminders(r, askPermission = true) {
  await AsyncStorage.setItem(KEY, JSON.stringify(r));
  if (!supported) return { ok: true };
  const Notifications = N();
  if (askPermission && Object.values(r).some((x) => x.on)) {
    const cur = await Notifications.getPermissionsAsync();
    if (!cur.granted && !(await Notifications.requestPermissionsAsync()).granted) return { ok: false };
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const [session, x] of Object.entries(r)) {
    if (!x.on) continue;
    const [title, body] = COPY[session];
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data: { session }, categoryIdentifier: 'adhkar' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: x.hour, minute: x.minute, channelId: 'adhkar' },
    });
  }
  return { ok: true };
}

export const fmtTime = ({ hour, minute }) => {
  const h = hour % 12 || 12;
  return `${h}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`;
};
