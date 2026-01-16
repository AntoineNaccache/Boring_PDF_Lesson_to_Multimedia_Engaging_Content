# Storage Design - PDF Knowledge Assistant

## Data Requirements

- **Local Storage**: API settings, chat history, theme preferences, last used configuration
- **No Backend Required**: All processing happens client-side with user-configured AI endpoints

## Storage Strategy

### Client-Side Only Approach
- PDF processing: Client-side using PDF.js
- Chat history: localStorage per session
- Settings: localStorage for API configuration persistence
- No server-side storage needed - user controls their own AI endpoint

### Data Structures

```json
// Settings: localStorage key "pdfbrain_settings"
{
  "useLocalModel": true,
  "cloudApiUrl": "",
  "cloudApiKey": "",
  "cloudModel": "gpt-4",
  "localUrl": "http://localhost:11434",
  "localModel": "llama2",
  "darkMode": false,
  "fontSize": 14
}

// Chat history: localStorage key "pdfbrain_chat"
{
  "messages": [
    {"role": "user", "content": "...", "timestamp": 1234567890},
    {"role": "assistant", "content": "...", "timestamp": 1234567891}
  ],
  "documentName": "example.pdf"
}
```

### localStorage Keys Used

- `pdfbrain_settings` - User preferences and API configuration
- `pdfbrain_chat` - Current chat session history

### Authentication Requirements

- None required - fully client-side application
- User provides their own API keys for cloud services