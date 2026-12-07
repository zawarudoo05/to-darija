document.addEventListener("mouseup", () => {
  const selectedText = window.getSelection().toString().trim();

  if (selectedText) {
    // Broadcast the selected text.
    // If the side panel is closed, no listener exists, so .catch() quietly ignores it.
    chrome.runtime.sendMessage({
      type: "LIVE_SELECTION",
      text: selectedText
    }).catch(() => {});
  }
});
