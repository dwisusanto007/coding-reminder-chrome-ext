const REMINDER_ID = "coding-reminder";

function getTodayKey() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function showReminder() {
  chrome.notifications.create(REMINDER_ID, {
    type: "basic",
    iconUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAQAAAC1+jfqAAAAF0lEQVR42mP8z8AARMAgqGhgAACWAwH1n5bV4gAAAABJRU5ErkJggg==",
    title: "Waktunya Coding",
    message: "Buka editor dan mulai coding sebentar hari ini.",
    priority: 1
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
  checkAndNotify();
});

chrome.runtime.onInstalled.addListener(() => {
  checkAndNotify();
});
