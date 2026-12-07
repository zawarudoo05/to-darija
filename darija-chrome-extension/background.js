// 1. Create the right-click menu item when the extension is installed or reloaded
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "translate-to-darija",
    title: "Translate to Moroccan Darija",
    contexts: ["selection"] // Only show this option when text is highlighted
  });
});

// 2. Handle clicks on our right-click menu item
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "translate-to-darija" && info.selectionText) {
    // Open the side panel immediately while Chrome still recognizes the user's click
    if (tab && tab.id) {
      chrome.sidePanel.open({ tabId: tab.id });
    }

    // Save the highlighted text so sidepanel.js can read it
    chrome.storage.local.set({
      selectedText: info.selectionText,
      updatedAt: Date.now()
    });
  }
});
