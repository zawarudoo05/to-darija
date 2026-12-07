const API_URL = "http://localhost:8080/translator/translate";
const USERNAME = "user";
const PASSWORD = "superpassword";

const sourceTextEl = document.getElementById("sourceText");
const translateBtnEl = document.getElementById("translateBtn");
const statusEl = document.getElementById("status");
const resultBoxEl = document.getElementById("resultBox");

let lastTranslatedText = "";

// sends plain text to the spring-boot REST endpoint with Basic Auth
async function translateText(text) {
  const cleanedText = text ? text.trim() : "";
  if (!cleanedText) {
    statusEl.textContent = "Please select or enter some text first.";
    statusEl.className = "error";
    return;
  }

  lastTranslatedText = cleanedText;
  statusEl.textContent = "Translating...";
  statusEl.className = "";
  translateBtnEl.disabled = true;

  const basicAuthToken = btoa(`${USERNAME}:${PASSWORD}`);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain; charset=UTF-8",
        "Authorization": `Basic ${basicAuthToken}`
      },
      body: cleanedText
    });

    if (!response.ok) {
      throw new Error(`Server responded with HTTP ${response.status}`);
    }

    const translatedText = await response.text();
    resultBoxEl.textContent = translatedText;
    statusEl.textContent = "";
  } catch (error) {
    lastTranslatedText = ""; // allow retrying on failure
    resultBoxEl.textContent = "";
    statusEl.className = "error";
    statusEl.textContent =
      error.message === "Failed to fetch"
        ? "Could not reach localhost:8080. Make sure Spring Boot is running."
        : `Translation failed: ${error.message}`;
  } finally {
    translateBtnEl.disabled = false;
  }
}

// Paste text and trigger translation (skipping duplicate consecutive selections)
function handleIncomingSelection(text) {
  const cleanedText = text ? text.trim() : "";
  if (!cleanedText || cleanedText === lastTranslatedText) return;

  sourceTextEl.value = cleanedText;
  translateText(cleanedText);
}

// Case 1: Side panel just opened via right-click
document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.local.get(["selectedText"], (data) => {
    if (data.selectedText) {
      handleIncomingSelection(data.selectedText);
    }
  });
});

// Case 2: Right-click used while side panel is already open
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes.updatedAt) {
    chrome.storage.local.get(["selectedText"], (data) => {
      if (data.selectedText) {
        handleIncomingSelection(data.selectedText);
      }
    });
  }
});

// Case 3: Plain text selection on the webpage while side panel is already open
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "LIVE_SELECTION" && message.text) {
    handleIncomingSelection(message.text);
  }
});

// Manual button click inside the side panel
translateBtnEl.addEventListener("click", () => {
  translateText(sourceTextEl.value);
});
