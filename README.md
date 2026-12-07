# Moroccan Darija Translator

A simple project consisting of a Manifest V3 Chrome extension and a Spring Boot REST API that translates highlighted webpage text into Moroccan Arabic (Darija) using the Google GenAI SDK.

## Architecture

The project has two parts that communicate locally over HTTP:

1. **Chrome Extension (Frontend)**:
- `manifest.json`: Configures Manifest V3 permissions (`sidePanel`, `contextMenus`, `storage`), host access to `http://localhost:8080/*`, service worker, content script, and side panel UI.
- `content.js`: Listens for text selections (`mouseup`) on any webpage and sends `LIVE_SELECTION` messages to the extension.
- `background.js`: Registers a right-click context menu item ("Translate to Moroccan Darija") for selected text, opens the side panel, and stores the selected text in `chrome.storage.local`.
- `sidepanel.html` & `sidepanel.js`: Display the source text, translation output, and status messages, and send `POST` requests with HTTP Basic Authentication to the backend API.

2. **Spring Boot REST API (Backend)**:
- `RestTranslatorApplication.java`: Spring Boot application entry point.
- `BasicAuthConfig.java`: Configures HTTP Basic Authentication (`user` / `superpassword`), CORS, and disables CSRF for stateless API requests.
- `TranslatorResource.java`: Exposes `POST /translator/translate` accepting and returning `text/plain` (and includes OpenAPI/Swagger annotations).
- `LLMClient.java`: Loads `GOOGLE_API_KEY` via `dotenv-java` and calls the Google GenAI SDK (`gemini-3.5-flash-lite`) with a prompt instructing it to return only the Moroccan Darija translation.

## How It Works

1. You highlight text on a webpage (or open the side panel and enter/paste text manually).
2. Right-clicking and choosing **Translate to Moroccan Darija** opens the side panel and saves the text in local storage; highlighting text while the side panel is already open also forwards the selection to the panel.
3. `sidepanel.js` sends a `POST` request to `http://localhost:8080/translator/translate` with `Content-Type: text/plain; charset=UTF-8` and a Basic `Authorization` header.
4. Spring Security authenticates the request and passes the text to `TranslatorResource`, which checks that the text is not blank and delegates to `LLMClient`.
5. `LLMClient` sends the prompt and text to Gemini (`gemini-3.5-flash-lite`) and returns the translated text, which is displayed in the side panel.

## Running the Project

### 1. Backend (Spring Boot)
- Ensure Java 25 and Maven are installed.
- Create a `.env` file in the [backend ](./rest-translator/)working directory  containing your API key:
```env
GOOGLE_API_KEY=your_api_key_here
```
- start the server:     
```bash 
mvn spring-boot:run
```
- The API runs on `http://localhost:8080` 

### 2. Chrome Extension
- Open chrome and go to <chrome://extensions> 
- Enable developer mode
- Click Load unpacked and select the folder containing `manifest.json`.
That's it!





