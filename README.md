# Universal Text Cleaner 🧹✨

**Universal Text Cleaner** is a powerful, privacy-focused Chrome Extension designed to boost productivity by providing advanced text formatting, case conversion, and cleaning tools right in your browser.

Unlike basic text tools, this extension features **Smart Logic** for linguistically accurate capitalization, **Draft Persistence** to save your work automatically, and a modern, responsive UI.

## 🚀 Features

### 🔠 Advanced Case Conversion

- **Smart Title Case**: Capitalizes major words but keeps minor words (a, an, the, for, etc.) lowercase unless they start a sentence. Correctly handles punctuation (`.`, `:`, `?`) and quotes.
- **Smart Sentence Case**: Intelligently normalizes text, handling proper nouns inside quotes and fixing accidental caps lock usage.
- **UPPER CASE** & **lower case**: Standard conversions with persistent history tracking.
- **Acronym Preservation**: Unique "Lossless Switching" logic ensures that acronyms (e.g., "NASA", "AI") are remembered even when converting to lowercase and back.

### 💾 State Persistence (Draft Saving)

- **Auto-Save**: Never lose your text! The extension automatically saves your input and history.
- **Workflow Continuity**: You can copy text, close the popup, open a new tab, and reopen the extension to find your text exactly as you left it.
- **Window Switching**: Perfect for complex workflows requiring copying/pasting between multiple windows.

### 🛠️ Powerful Cleaning Tools

- **Remove Emojis**: Strip all emojis from text.
- **Remove Bullets**: Clean up lists copied from slides or documents.
- **Convert Tabs to Spaces**: Standardize indentation.
- **Collapse Spaces**: Fix accidental double spacing.
- **Strip HTML**: Remove hidden tags from web content.
- **Deduplicate Lines**: Remove duplicate entries from lists.
- **Sort Lines**: Alphabetically sort lists (Ascending/Descending).

### ⚡ Modern UX

- **Toast Notifications**: sleek, animated feedback for every action.
- **Dark Mode**: Auto-detects system preference and includes a manual toggle.
- **Undo/Redo**: Full history stack for peace of mind.
- **Zero Tracking**: Runs entirely offline in your browser.

## 📥 Installation

1.  **Clone or Download** this repository.
2.  Open Chrome and navigate to `chrome://extensions/`.
3.  Enable **Developer Mode** (toggle in the top right).
4.  Click **Load unpacked**.
5.  Select the folder containing this project (`Universal_Text_Cleaner`).
6.  The extension is now installed! Pin it to your toolbar for easy access.

## 📖 Usage Guide

1.  **Paste Text**: Click the icon to open. Text on your clipboard is automatically detected (optional).
2.  **Convert**: Click `Upper`, `Lower`, `Title`, or `Sentence` to transform text instantly.
3.  **Clean**: Toggle options like `Remove Emojis` or `Strip HTML`, then click **Clean Text**.
4.  **Copy**: Click the **Copy** button to grab your result.
5.  **Undo**: Made a mistake? Hit the Undo button (⎌) to revert.

## 🛠️ Technology Stack

- **Core**: Vanilla JavaScript (ES6+)
- **UI**: HTML5, CSS3 (Variables, Flexbox/Grid)
- **Storage**: Chrome Storage API (Local)
- **Manifest**: V3

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

_Made with ❤️ by [Your Name]_
