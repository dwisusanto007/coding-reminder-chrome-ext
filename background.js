const REMINDER_ID = "coding-reminder";
const ALARM_NAME = "daily-coding-reminder";
let cachedIconDataUrl = null;

function loadIconDataUrl() {
  if (cachedIconDataUrl) return Promise.resolve(cachedIconDataUrl);
  const iconUrl = chrome.runtime.getURL("icon128.png");
  return fetch(iconUrl)
    .then((res) => res.blob())
    .then((blob) => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        cachedIconDataUrl = reader.result;
        resolve(cachedIconDataUrl);
      };
      reader.readAsDataURL(blob);
    }));
}

function getTodayKey() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function showReminder() {
  loadIconDataUrl().then((iconDataUrl) => {
    chrome.notifications.getPermissionLevel((level) => {
      if (level !== "granted") return;
      chrome.notifications.create(REMINDER_ID, {
        type: "basic",
        iconUrl: iconDataUrl,
        title: "Waktunya Coding",
        message: "Buka editor dan mulai coding sebentar hari ini.",
        priority: 1
      });
    });
  });
}

function checkAndNotify() {
  const today = getTodayKey();
  chrome.storage.local.get(["lastReminderDate"], (res) => {
    if (res.lastReminderDate === today) return;
    showReminder();
    chrome.storage.local.set({ lastReminderDate: today });
  });
}

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create(ALARM_NAME, { delayInMinutes: 0.1, periodInMinutes: 24 * 60 });
  checkAndNotify();
});

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(ALARM_NAME, { delayInMinutes: 0.1, periodInMinutes: 24 * 60 });
  checkAndNotify();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name !== ALARM_NAME) return;
  checkAndNotify();
});

chrome.action.onClicked.addListener(() => {
  // Manual test: click the extension icon to trigger a reminder now.
  showReminder();
});
