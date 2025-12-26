// Import cleaner logic
try {
    importScripts('cleaner.js');
} catch (e) {
    console.error('Failed to import cleaner.js', e);
}

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "clean-selection",
        title: "Clean Selection",
        contexts: ["selection"]
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "clean-selection" && info.selectionText) {
        
        // Use default mandatory rules for context menu "Quick Clean"
        // We could perform a storage get to use user prefs, but it's async and might feel slow.
        // For MVP, "Clean Selection" applies standard cleaning + no emojis/bullets logic? 
        // Let's load prefs for best experience.
        
        chrome.storage.local.get(['removeEmojis', 'removeBullets', 'convertTabs', 'collapseSpaces', 'preserveParagraphs', 'stripHtml'], (prefs) => {
            // Apply defaults if not set? 
            // cleaner.js handles empty opts? checking cleaner.js, yes, defaults are optional.
            // But mandatory rules are always applied.
            
            // Map keys
            const options = { ...prefs };
            
            let text = info.selectionText;
            if (self.TextCleaner) {
                text = self.TextCleaner.clean(text, options);
            } else {
                console.error("TextCleaner not loaded");
            }

            // Write back to clipboard
            // Script injection to write to clipboard
            if (tab && tab.id) {
                chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    func: (cleanedText) => {
                        // Create hidden input or use navigator (requires permission/focus)
                        // Navigator writeText usually works with user gesture (context menu click counts? context menu click happened in background?)
                        // executeScript runs in the page, but "user activation" state might be lost?
                        // Actually, navigator.clipboard.writeText requires user activation in the document.
                        // Executing script *might* not have it.
                        // Fallback: execCommand copy?
                        
                        navigator.clipboard.writeText(cleanedText).then(() => {
                            console.log('Cleaned text copied');
                            // Optional: Visual feedback?
                        }).catch(err => {
                             console.error('Clipboard write failed, trying fallback', err);
                             // Fallback
                             const textArea = document.createElement("textarea");
                             textArea.value = cleanedText;
                             document.body.appendChild(textArea);
                             textArea.focus();
                             textArea.select();
                             try {
                                 document.execCommand('copy');
                                 console.log('Fallback copy success');
                             } catch (err2) {
                                 console.error('Fallback failed', err2);
                             }
                             document.body.removeChild(textArea);
                        });
                    },
                    args: [text]
                });
            }
        });
    }
});
