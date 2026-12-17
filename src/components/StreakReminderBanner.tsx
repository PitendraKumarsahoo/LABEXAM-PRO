import React from 'react';
import { Bell, BellOff, BellRing, Check, Clock, Flame, Send, X } from 'lucide-react';

const REMINDER_ENABLED_KEY = 'labexam_pro_streak_reminder_enabled_v1';
const REMINDER_TIME_KEY = 'labexam_pro_streak_reminder_time_v1';
const REMINDER_DISMISSED_DAY_KEY = 'labexam_pro_streak_reminder_dismissed_day_v1';
const REMINDER_SENT_DAY_KEY = 'labexam_pro_streak_reminder_sent_day_v1';

type ReminderSlot = '20:00' | '21:30' | '22:30';

const REMINDER_SLOTS: Array<{ value: ReminderSlot; label: string }> = [
  { value: '20:00', label: '8:00 PM' },
  { value: '21:30', label: '9:30 PM' },
  { value: '22:30', label: '10:30 PM' },
];

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getCountdownToMidnight(): { hours: number; minutes: number; isUrgentEvening: boolean } {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diffMs = Math.max(0, midnight.getTime() - now.getTime());
  const totalMinutes = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return { hours, minutes, isUrgentEvening: hours < 4 };
}

function getNotificationPermissionSafe(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  try {
    return window.Notification.permission;
  } catch {
    return 'unsupported';
  }
}

interface StreakReminderBannerProps {
  streakDays: number;
  studiedToday: boolean;
  onStartDaily20: () => void;
}

export const StreakReminderBanner: React.FC<StreakReminderBannerProps> = ({
  streakDays,
  studiedToday,
  onStartDaily20,
}) => {
  const [permission, setPermission] = React.useState<NotificationPermission | 'unsupported'>(() =>
    getNotificationPermissionSafe(),
  );
  const [reminderEnabled, setReminderEnabled] = React.useState<boolean>(() => {
    try {
      return localStorage.getItem(REMINDER_ENABLED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [reminderSlot, setReminderSlot] = React.useState<ReminderSlot>(() => {
    try {
      const saved = localStorage.getItem(REMINDER_TIME_KEY);
      if (saved === '20:00' || saved === '21:30' || saved === '22:30') return saved;
    } catch {
      // Ignore storage error
    }
    return '21:30';
  });
  const [dismissedToday, setDismissedToday] = React.useState<boolean>(() => {
    try {
      return localStorage.getItem(REMINDER_DISMISSED_DAY_KEY) === getTodayKey();
    } catch {
      return false;
    }
  });
  const [feedbackMsg, setFeedbackMsg] = React.useState<string | null>(null);
  const [countdown, setCountdown] = React.useState(() => getCountdownToMidnight());

  // Tick midnight countdown every minute
  React.useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownToMidnight());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const dispatchLocalNotification = React.useCallback(
    async (title: string, body: string): Promise<boolean> => {
      if (typeof window === 'undefined' || !('Notification' in window)) return false;
      if (window.Notification.permission !== 'granted') return false;
      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg && typeof reg.showNotification === 'function') {
            await reg.showNotification(title, {
              body,
              tag: 'labexam-pro-daily-streak',
            });
            return true;
          }
        }
        const notif = new window.Notification(title, {
          body,
          tag: 'labexam-pro-daily-streak',
        });
        notif.onclick = () => {
          window.focus();
          notif.close();
        };
        return true;
      } catch {
        return false;
      }
    },
    [],
  );

  // Schedule local pre-midnight browser notification while the app is open
  React.useEffect(() => {
    if (permission !== 'granted' || !reminderEnabled || studiedToday) return;

    const todayKey = getTodayKey();
    try {
      if (localStorage.getItem(REMINDER_SENT_DAY_KEY) === todayKey) return;
    } catch {
      // Ignore storage error
    }

    const [hh, mm] = reminderSlot.split(':').map(Number);
    const now = new Date();
    const target = new Date(now);
    target.setHours(hh, mm, 0, 0);
    const delayMs = target.getTime() - now.getTime();

    const triggerReminder = async () => {
      const sent = await dispatchLocalNotification(
        streakDays > 0
          ? `Protect your ${streakDays}-day DMLT study streak before midnight`
          : 'Complete today’s DMLT Daily 20 before midnight',
        'Just 10 minutes keeps your streak alive and moves you closer to your next LABEXAM PRO milestone badge.',
      );
      if (sent) {
        try {
          localStorage.setItem(REMINDER_SENT_DAY_KEY, todayKey);
        } catch {
          // Ignore storage error
        }
      }
    };

    if (delayMs <= 0 && delayMs > -2 * 60 * 60 * 1000) {
      // Reminder window recently passed today and student hasn't practiced yet
      const t = window.setTimeout(() => {
        void triggerReminder();
      }, 4000);
      return () => window.clearTimeout(t);
    }
    if (delayMs > 0) {
      const t = window.setTimeout(() => {
        void triggerReminder();
      }, Math.min(delayMs, 2147483640));
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [permission, reminderEnabled, reminderSlot, studiedToday, streakDays, dispatchLocalNotification]);

  const showTimedFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => {
      setFeedbackMsg((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  const handleSelectSlot = (slot: ReminderSlot) => {
    setReminderSlot(slot);
    try {
      localStorage.setItem(REMINDER_TIME_KEY, slot);
    } catch {
      // Ignore storage error
    }
  };

  const handleEnableReminders = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      setReminderEnabled(true);
      try {
        localStorage.setItem(REMINDER_ENABLED_KEY, 'true');
      } catch {
        // Ignore
      }
      showTimedFeedback('Browser push is unavailable here — in-app before-midnight countdown stays active.');
      return;
    }

    try {
      const result = await window.Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        setReminderEnabled(true);
        try {
          localStorage.setItem(REMINDER_ENABLED_KEY, 'true');
        } catch {
          // Ignore
        }
        const slotLabel = REMINDER_SLOTS.find((s) => s.value === reminderSlot)?.label || reminderSlot;
        const fired = await dispatchLocalNotification(
          'LABEXAM PRO Midnight Reminder Enabled',
          `We will remind you at ${slotLabel} if your daily DMLT streak is still unprotected.`,
        );
        showTimedFeedback(
          fired
            ? `Reminder enabled for ${slotLabel}. Confirmation sent.`
            : `Reminder enabled for ${slotLabel} before midnight.`,
        );
      } else if (result === 'denied') {
        setReminderEnabled(false);
        showTimedFeedback('Notifications blocked by browser — enable them in site settings to receive alerts.');
      }
    } catch {
      setReminderEnabled(true);
      showTimedFeedback('In-app before-midnight reminder enabled for this device.');
    }
  };

  const handleSendTestAlert = async () => {
    const sent = await dispatchLocalNotification(
      streakDays > 0
        ? `Keep your ${streakDays}-day DMLT streak alive!`
        : 'Start your Day-1 DMLT study streak before midnight!',
      `${countdown.hours}h ${countdown.minutes}m remaining until midnight. Tap to solve Daily 20 now.`,
    );
    showTimedFeedback(
      sent
        ? 'Test notification sent to your device.'
        : 'Browser preview blocked system popups — in-app reminder banner remains active.',
    );
  };

  const handleTogglePause = () => {
    const next = !reminderEnabled;
    setReminderEnabled(next);
    try {
      localStorage.setItem(REMINDER_ENABLED_KEY, String(next));
    } catch {
      // Ignore
    }
    showTimedFeedback(next ? 'Midnight streak reminders resumed.' : 'Streak reminders paused.');
  };

  const handleDismissForToday = () => {
    setDismissedToday(true);
    try {
      localStorage.setItem(REMINDER_DISMISSED_DAY_KEY, getTodayKey());
    } catch {
      // Ignore
    }
  };

  const activeSlotLabel = REMINDER_SLOTS.find((s) => s.value === reminderSlot)?.label || reminderSlot;

  // Compact active status bar when permission is granted & reminders are enabled
  if (permission === 'granted' && reminderEnabled) {
    return (
      <div className="mb-6 rounded-2xl bg-[#E6F4ED] border border-[#16845D]/45 px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-[#16845D] text-white flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm sm:text-[15px] font-extrabold text-[#142B49]">
                Before-Midnight Streak Reminder Active · Scheduled {activeSlotLabel}
              </p>
              <p className="text-xs sm:text-sm text-[#2C5B49] font-mono tabular-nums mt-0.5">
                {studiedToday
                  ? `Today’s streak secured · ${countdown.hours}h ${countdown.minutes}m until next reset`
                  : `${countdown.hours}h ${countdown.minutes}m left before midnight to protect your ${streakDays}d streak`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center p-0.5 bg-white border border-[#B8DEC9] rounded-lg"
              role="group"
              aria-label="Reminder time before midnight"
            >
              {REMINDER_SLOTS.map((slot) => (
                <button
                  key={slot.value}
                  type="button"
                  onClick={() => handleSelectSlot(slot.value)}
                  className={`min-h-[36px] px-2.5 rounded-md text-xs font-mono font-bold tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                    reminderSlot === slot.value
                      ? 'bg-[#142B49] text-white'
                      : 'text-[#2C5B49] hover:text-[#142B49]'
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSendTestAlert}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#F2FAF6] border border-[#16845D]/40 text-[#126B4B] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Test Alert</span>
            </button>

            <button
              type="button"
              onClick={handleTogglePause}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-[#C6DDD1] text-[#4D627A] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <BellOff className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
          </div>
        </div>

        {feedbackMsg && (
          <p className="mt-2.5 pt-2.5 border-t border-[#16845D]/20 text-xs font-bold text-[#126B4B] flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{feedbackMsg}</span>
          </p>
        )}
      </div>
    );
  }

  // If user dismissed for today and hasn't enabled yet, show a subtle 1-row reopen option
  if (dismissedToday) {
    return (
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-white/80 border border-[#E5DCCB] text-xs sm:text-sm text-[#4D627A]">
        <span className="font-mono tabular-nums flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-[#B3740D]" />
          <span>
            {countdown.hours}h {countdown.minutes}m before midnight streak reset
          </span>
        </span>
        <button
          type="button"
          onClick={() => setDismissedToday(false)}
          className="min-h-[36px] px-3 rounded-lg text-xs font-bold text-[#087F8C] hover:bg-[#EAF1FA] transition-colors cursor-pointer"
        >
          Turn On Midnight Reminders
        </button>
      </div>
    );
  }

  // Primary Prominent Permission Request / Pre-Midnight Reminder Banner
  return (
    <div
      className={`mb-6 rounded-2xl border p-4 sm:p-5 shadow-sm ${
        countdown.isUrgentEvening && !studiedToday
          ? 'bg-[#FDF2EE] border-[#E77960]'
          : 'bg-gradient-to-r from-[#142B49] via-[#1B3A6B] to-[#087F8C] text-white border-[#142B49]'
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
              countdown.isUrgentEvening && !studiedToday
                ? 'bg-[#D6583E] text-white'
                : 'bg-[#E5A83B] text-[#0B1930]'
            }`}
          >
            <Bell className="w-5 h-5" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono font-bold tabular-nums mb-1">
              <span
                className={
                  countdown.isUrgentEvening && !studiedToday ? 'text-[#9A341F]' : 'text-[#F4CA74]'
                }
              >
                {countdown.hours}h {countdown.minutes}m LEFT BEFORE MIDNIGHT
              </span>
              <span aria-hidden="true" className="opacity-50">
                ·
              </span>
              <span
                className={
                  countdown.isUrgentEvening && !studiedToday ? 'text-[#7D2B1A]' : 'text-[#7CE4EE]'
                }
              >
                {studiedToday
                  ? 'Today Complete'
                  : streakDays > 0
                    ? `${streakDays}-Day Streak Active`
                    : 'Daily Streak Protection'}
              </span>
            </div>

            <h3
              className={`text-base sm:text-lg font-extrabold leading-snug ${
                countdown.isUrgentEvening && !studiedToday ? 'text-[#142B49]' : 'text-white'
              }`}
            >
              {permission === 'denied'
                ? 'Browser Notifications Are Blocked — Keep Your Streak Safe In-App'
                : 'Never Lose Your DMLT Streak Before Midnight'}
            </h3>

            <p
              className={`text-sm mt-0.5 leading-relaxed ${
                countdown.isUrgentEvening && !studiedToday ? 'text-[#5C2D22]' : 'text-[#D4E4F7]'
              }`}
            >
              {permission === 'denied'
                ? 'Allow notifications in your mobile browser site settings for automatic evening alerts, or launch today’s 10-minute Daily 20 right now.'
                : 'Get a gentle local mobile reminder before midnight whenever you haven’t completed your daily DMLT practice.'}
            </p>
          </div>
        </div>

        {/* Interactive Reminder Time Picker + Permission / Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0">
          {permission !== 'denied' && (
            <div
              className={`inline-flex items-center p-1 rounded-xl border self-start sm:self-auto ${
                countdown.isUrgentEvening && !studiedToday
                  ? 'bg-white border-[#E77960]/50'
                  : 'bg-[#0B1930]/50 border-white/15'
              }`}
              role="group"
              aria-label="Select evening reminder time"
            >
              {REMINDER_SLOTS.map((slot) => (
                <button
                  key={slot.value}
                  type="button"
                  onClick={() => handleSelectSlot(slot.value)}
                  className={`min-h-[38px] px-2.5 rounded-lg text-xs font-mono font-bold tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                    reminderSlot === slot.value
                      ? countdown.isUrgentEvening && !studiedToday
                        ? 'bg-[#142B49] text-white'
                        : 'bg-white text-[#142B49]'
                      : countdown.isUrgentEvening && !studiedToday
                        ? 'text-[#7D2B1A] hover:text-[#142B49]'
                        : 'text-[#C8DBF2] hover:text-white'
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2">
            {permission === 'denied' ? (
              <button
                type="button"
                onClick={onStartDaily20}
                className="flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl bg-[#16845D] hover:bg-[#116A4A] text-white text-sm font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
              >
                <Flame className="w-4 h-4" />
                <span>Protect Streak Now</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleEnableReminders}
                className={`flex-1 sm:flex-none min-h-[44px] px-4 py-2 rounded-xl text-sm font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                  countdown.isUrgentEvening && !studiedToday
                    ? 'bg-[#142B49] hover:bg-[#0B1930] text-white'
                    : 'bg-[#E5A83B] hover:bg-[#D4972C] text-[#0B1930]'
                }`}
              >
                <BellRing className="w-4 h-4" />
                <span>Enable Reminder</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDismissForToday}
              aria-label="Dismiss reminder banner for today"
              className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                countdown.isUrgentEvening && !studiedToday
                  ? 'bg-white border border-[#E77960]/40 text-[#7D2B1A] hover:bg-[#FCE6DE]'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {feedbackMsg && (
        <p
          className={`mt-3 pt-2.5 border-t text-xs font-bold flex items-center gap-1.5 ${
            countdown.isUrgentEvening && !studiedToday
              ? 'border-[#E77960]/30 text-[#9A341F]'
              : 'border-white/15 text-[#7CE4EE]'
          }`}
        >
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>{feedbackMsg}</span>
        </p>
      )}
    </div>
  );
};
