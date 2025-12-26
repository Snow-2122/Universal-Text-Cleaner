document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const textInput = document.getElementById('textInput');
    const cleanBtn = document.getElementById('cleanBtn');
    const copyBtn = document.getElementById('copyBtn');
    const clearBtn = document.getElementById('clearBtn');
    const statsBar = document.getElementById('statsBar');
    
    // Toast Container
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container';
        document.body.appendChild(toastContainer);
    }
    
    // Case Buttons
    const btnUpper = document.getElementById('btnUpper');
    const btnLower = document.getElementById('btnLower');
    const btnTitle = document.getElementById('btnTitle');
    const btnSentence = document.getElementById('btnSentence');
    
    // Find Replace
    const findInput = document.getElementById('findInput');
    const replaceInput = document.getElementById('replaceInput');

    // Toggles
    const toggles = {
        removeEmojis: document.getElementById('removeEmojis'),
        removeBullets: document.getElementById('removeBullets'),
        convertTabs: document.getElementById('convertTabs'),
        collapseSpaces: document.getElementById('collapseSpaces'),
        preserveParagraphs: document.getElementById('preserveParagraphs'),
        stripHtml: document.getElementById('stripHtml'),
        removeDuplicateLines: document.getElementById('removeDuplicateLines'),
        removeEmptyLines: document.getElementById('removeEmptyLines')
    };

    // New Buttons
    const btnSortAsc = document.getElementById('btnSortAsc');
    const btnSortDesc = document.getElementById('btnSortDesc');
    const undoBtn = document.getElementById('undoBtn');
    const themeToggle = document.getElementById('themeToggle');

    // Undo Stack
    const historyStack = [];
    const MAX_HISTORY = 10;

    function saveState() {
        if (historyStack.length >= MAX_HISTORY) {
            historyStack.shift();
        }
        historyStack.push(textInput.value);
        updateUndoButton();
    }

    function updateUndoButton() {
        if (historyStack.length > 0) {
            undoBtn.style.opacity = '1';
            undoBtn.disabled = false;
        } else {
            undoBtn.style.opacity = '0.5';
            undoBtn.disabled = true;
        }
    }
    
    // Init undo
    updateUndoButton();

    // --- Persistence ---
    // Load preferences
    chrome.storage.local.get([...Object.keys(toggles), 'findText', 'replaceText', 'themeMode', 'savedText', 'savedBaseText'], (result) => {
        // Toggles
        for (const [key, element] of Object.entries(toggles)) {
            if (result[key] !== undefined) {
                element.checked = result[key];
            }
        }
        // Inputs
        if (result.findText) findInput.value = result.findText;
        if (result.replaceText) replaceInput.value = result.replaceText;

        // Theme
        if (result.themeMode) {
            setTheme(result.themeMode);
        }

        // Restore Draft
        if (result.savedText) {
            textInput.value = result.savedText;
            baseText = result.savedBaseText || result.savedText;
            updateStats();
            showToast('Draft restored 💾');
        }
    });

    // Theme Logic
    function setTheme(mode) {
        document.body.classList.remove('light-mode', 'dark-mode');
        if (mode === 'dark') {
            document.body.classList.add('dark-mode');
            themeToggle.textContent = '🌙';
        } else if (mode === 'light') {
            document.body.classList.add('light-mode');
            themeToggle.textContent = '☀️';
        } else {
            // auto
            themeToggle.textContent = '🌓';
        }
    }

    themeToggle.addEventListener('click', () => {
        // Cycle: Auto -> Dark -> Light -> Auto
        let current = 'auto';
        if (document.body.classList.contains('dark-mode')) current = 'dark';
        else if (document.body.classList.contains('light-mode')) current = 'light';

        let next = 'dark';
        if (current === 'dark') next = 'light';
        else if (current === 'light') next = 'auto';

        setTheme(next);
        chrome.storage.local.set({ themeMode: next });
    });

    // Save preferences on change
    for (const [key, element] of Object.entries(toggles)) {
        element.addEventListener('change', () => {
            chrome.storage.local.set({ [key]: element.checked });
        });
    }
    
    // Save inputs
    findInput.addEventListener('input', () => chrome.storage.local.set({ findText: findInput.value }));
    replaceInput.addEventListener('input', () => chrome.storage.local.set({ replaceText: replaceInput.value }));

    // --- Stats & Helpers ---
    let baseText = ""; // Store original text for stateless case conversion

    function updateStats() {
        const text = textInput.value || "";
        const chars = text.length;
        const lines = text ? text.split(/\r\n|\r|\n/).length : 0;
        // Simple word count: split by whitespace
        const words = text ? text.trim().split(/\s+/).filter(w => w.length > 0).length : 0;
        
        statsBar.textContent = `${chars} chars | ${words} words | ${lines} lines`;
    }

    // --- Persistence Helper ---
    function saveDraft() {
        chrome.storage.local.set({
            savedText: textInput.value,
            savedBaseText: baseText
        });
    }

    textInput.addEventListener('input', () => {
        baseText = textInput.value; // Update 'truth' on user edit
        saveDraft(); // Save changes
        updateStats();
    });

    // --- Clipboard & Auto-Paste ---
    // --- Clipboard & Auto-Paste ---
    // Try to read clipboard on load
    async function readClipboard() {
        try {
            // Give the popup a moment to gain full focus
            await new Promise(resolve => setTimeout(resolve, 50));
            textInput.focus();

            const text = await navigator.clipboard.readText();
            if (text) {
                // If textInput is already populated (restored draft), DO NOT auto-paste.
                if (textInput.value.trim().length > 0) {
                    console.log('Auto-paste skipped: Draft present.');
                    return;
                }

                // Check if this text was just cleared by the user (and not just manually pasted)
                // Actually, if user focuses, we read. 
                // We should be careful not to overwrite if they are typing. 
                // But this runs on load only.
                chrome.storage.local.get(['lastClearedText'], (result) => {
                    const saved = result.lastClearedText;
                    
                    // Normalize function for robust comparison (ignore line ending differences)
                    const normalize = (str) => (str || '').replace(/\r/g, '');
                    
                    if (saved && normalize(saved) === normalize(text)) {
                        console.log('Auto-paste skipped: Text matches last cleared text.');
                        return;
                    }
                    
                    // Save initial state before auto-paste (which is empty usually, but good for consistency)
                    // Actually, no need to undo auto-paste usually.
                    
                    textInput.value = text;
                    baseText = text; // Clipboard is new truth
                    saveDraft();
                    updateStats();
                    showToast('Text pasted from clipboard', 'success');
                });
            }
        } catch (err) {
            console.error('Failed to read clipboard:', err);
            // Fallback
            try {
                textInput.focus();
                // ExecCommand doesn't allow checking content easily without pasting.
                // We'll skip smart check for fallback to ensure robustness.
                const success = document.execCommand('paste');
                if (success) {
                     showToast('Text pasted (fallback)', 'success');
                     return;
                }
            } catch (fallbackErr) {
                console.error('Fallback paste failed:', fallbackErr);
            }
            showToast('Auto-paste failed. Paste manually.', 'error');
        }
    }

    // Call after a slight delay
    setTimeout(readClipboard, 100);

    // --- Actions ---

    // Case Conversion Handlers
    const handleCase = (method) => {
        try {
            const val = textInput.value;
            if(!val) return;
            saveState(); // Save before change
            
            // Lossless Switching Logic:
            const normalize = (str) => (str || '').replace(/\r/g, '');
            
            let source = val;
            if (baseText && normalize(val).toLowerCase() === normalize(baseText).toLowerCase()) {
                source = baseText;
            }

            const result = TextCleaner[method](source);
            if (result === undefined || result === null) {
                throw new Error("Conversion returned empty result");
            }
            textInput.value = result;
            // NOTE: We do NOT update baseText here to support chain.
            saveDraft(); // Save result (baseText preserved)
            
            updateStats();
            flashSuccess();
        } catch (err) {
            console.error("Case conversion error:", err);
            showToast("Error during conversion!", "error");
        }
    };
    
    btnUpper.addEventListener('click', () => handleCase('toUpper'));
    btnLower.addEventListener('click', () => handleCase('toLower'));
    btnTitle.addEventListener('click', () => handleCase('toTitle'));
    btnSentence.addEventListener('click', () => handleCase('toSentence'));

    // Sort Handlers
    const handleSort = (direction) => {
        const val = textInput.value;
        if (!val) return;
        saveState();
        textInput.value = TextCleaner.clean(val, { sortLines: direction });
        saveDraft();
        updateStats();
        flashSuccess();
    };

    btnSortAsc.addEventListener('click', () => handleSort(true));
    btnSortDesc.addEventListener('click', () => handleSort('desc'));

    cleanBtn.addEventListener('click', () => {
        const rawText = textInput.value;
        if (!rawText) return;

        saveState(); // Save before clean

        const options = {};
        for (const [key, element] of Object.entries(toggles)) {
            options[key] = element.checked;
        }
        
        // Add Custom Replace Rule
        if (findInput.value) {
            options.customReplace = [{
                find: findInput.value,
                replace: replaceInput.value,
                // flags: 'g' // implied
            }];
        }

        const cleanedText = TextCleaner.clean(rawText, options);
        textInput.value = cleanedText;
        baseText = cleanedText; // Clean replaces the truth
        saveDraft();
        updateStats();
        showToast('Text cleaned! ✨', 'success');
        flashSuccess();
    });

    undoBtn.addEventListener('click', () => {
        if (historyStack.length === 0) return;
        const previous = historyStack.pop();
        textInput.value = previous;
        baseText = previous; // Undo restores a previous truth
        saveDraft();
        updateStats();
        updateUndoButton();
        showToast('Undo successful ↩');
    });

    copyBtn.addEventListener('click', async () => {
        const text = textInput.value;
        if (!text) {
            showToast('Nothing to copy!', 'error');
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
            showToast('Copied to clipboard! 📋', 'success');
            flashSuccess();
        } catch (err) {
            console.error('Failed to copy', err);
            showToast('Copy failed ❌', 'error');
        }
    });

    clearBtn.addEventListener('click', () => {
        const currentText = textInput.value;
        // Save to ignore list so it doesn't auto-paste next time
        if (currentText) {
            saveState(); // Allow undo of clear
            chrome.storage.local.set({ lastClearedText: currentText });
        }
        
        textInput.value = '';
        baseText = '';
        saveDraft();
        textInput.focus();
        updateStats();
        showToast('Cleared', 'success');
    });

    // --- Helpers ---
    function showToast(msg, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = msg;
        
        toastContainer.appendChild(toast);
        
        // Remove after 3s
        setTimeout(() => {
            toast.classList.add('fade-out');
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }, 3000);
    }

    function flashSuccess() {
        textInput.style.borderColor = 'var(--secondary-color)';
        setTimeout(() => {
            textInput.style.borderColor = '';
        }, 500);
    }
});
