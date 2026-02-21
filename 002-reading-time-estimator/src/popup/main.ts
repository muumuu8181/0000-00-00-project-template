const wpmInput = document.getElementById('wpm') as HTMLInputElement;
const saveButton = document.getElementById('save') as HTMLButtonElement;
const statusSpan = document.getElementById('status') as HTMLSpanElement;

function loadSettings() {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['wpm'], (result) => {
      if (wpmInput) {
        wpmInput.value = (result.wpm || 200).toString();
      }
    });
  } else {
    // Dev mode fallback
    if (wpmInput) wpmInput.value = '200';
  }
}

function saveSettings() {
  if (!wpmInput || !statusSpan) return;

  const wpm = parseInt(wpmInput.value, 10);
  if (wpm > 0) {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ wpm }, () => {
        statusSpan.textContent = 'Saved!';
        statusSpan.style.color = '#28a745';
        setTimeout(() => {
          statusSpan.textContent = '';
        }, 2000);
      });
    } else {
      // Dev mode fallback
      statusSpan.textContent = 'Saved (Dev)!';
      statusSpan.style.color = '#28a745';
      setTimeout(() => {
        statusSpan.textContent = '';
      }, 2000);
    }
  } else {
    statusSpan.textContent = 'Invalid WPM';
    statusSpan.style.color = 'red';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  if (saveButton) {
    saveButton.addEventListener('click', saveSettings);
  }
});
