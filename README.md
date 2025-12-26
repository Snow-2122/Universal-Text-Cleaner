# Universal Text Cleaner 🧹✨

![Extension Screenshot](assets/screenshot.jpg)

**Universal Text Cleaner** is a powerful, privacy-focused Chrome Extension designed to boost productivity by providing advanced text formatting, case conversion, and cleaning tools right in your browser.

> **Note**: This extension runs entirely offline. Your text never leaves your browser.

## 🌟 Key Features

### 🔠 Smart Case Conversion

Stop worrying about capitalization rules. Our algorithms handle the nuance for you.

- **Smart Title Case**: Automatically capitalizes major words while keeping minor words (like _a, an, the, in, on_) lowercase, unless they start a sentence or follow punctuation.
- **Smart Sentence Case**: Intelligently normalizes text while preserving proper nouns, acronyms, and quotes.
- **Acronym Preservation**: Unique "Lossless Switching" logic ensures that acronyms (e.g., "NASA", "USA") are remembered even when converting to lowercase and back.

### 💾 Draft Persistence (Auto-Save)

Never lose your work to a closed tab again.

- **Auto-Save**: Everything you type or convert is saved instantly to your local storage.
- **State Restoration**: Close the popup, switch tabs, or even restart your browser—your text (and undo history) will be waiting for you.
- **Clipboard Intelligence**: Automatically detects if you've copied new text, but respects your current draft if you're in the middle of editing.

### 🛠️ Professional Cleaning Tools

Clean up messy text copied from PDFs, websites, or emails in seconds.

- **Remove Emojis**: Strip distracting emojis for professional documents.
- **Remove Bullets**: Turn bulleted lists into plain text paragraphs.
- **Convert Tabs to Spaces**: perfect for code snippets or standardizing indentation.
- **Collapse Spaces**: Fix accidental double/triple spacing.
- **Strip HTML**: Remove hidden tags, links, and formatting from web content.
- **Deduplicate Lines**: Instantly remove duplicate entries from lists.
- **Sort Lines**: Organize lists Alphabetically (A-Z or Z-A).

## 🎨 Modern User Experience

- **Toast Notifications**: Get instant, animated feedback for every action.
- **Dark/Light Mode**: Matches your system theme automatically, with a manual toggle for night owls.
- **Undo/Redo**: A robust history stack lets you experiment fearlessly.

---

## 📥 Installation

### From GitHub (Developer Mode)

1.  **Download** this repository (Code -> Download ZIP) and unzip it, or clone it via git:
    ```bash
    git clone https://github.com/Snow-2122/Universal-Text-Cleaner.git
    ```
2.  Open Chrome and navigate to `chrome://extensions/`.
3.  Enable **Developer Mode** (toggle in the top right corner).
4.  Click **Load unpacked**.
5.  Select the `Universal_Text_Cleaner` folder you just downloaded.
6.  🎉 The extension is now installed! Pin it to your toolbar for easy access.

## 📖 How to Use

1.  **Click the Icon**: Open the extension from your browser toolbar.
2.  **Input Text**: Type directly, paste manually, or let the auto-paste feature grab your clipboard.
3.  **Convert**: Use the top row of buttons (`Upper`, `Lower`, `Title`, `Sentence`) to transform your text.
4.  **Clean**: Toggle specific cleaning options (e.g., `Remove Emojis`) and click **Clean Text**.
5.  **Refine**: Use **Find & Replace** for specific words.
6.  **Copy**: Hit the **Copy** button to grab the polished result.

## 💻 Technology Stack

Built with performance and privacy in mind.

- **Core**: Vanilla JavaScript (ES6+) - No heavy frameworks.
- **Storage**: Chrome Storage API (Local) - For persistence.
- **Styling**: CSS3 with CSS Variables for theming.
- **Manifest**: V3 compliant.

## 🤝 Contributing

Contributions are welcome! If you have an idea for a new feature or found a bug:

1.  Fork the repository.
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
