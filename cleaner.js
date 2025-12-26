const TextCleaner = {
  clean: function (text, options = {}) {
    if (!text) return "";

    console.log("Cleaning text with options:", options);

    // --- Mandatory Rules (Always Applied) ---

    // 1. Replace smart quotes and other special punctuation
    text = text
      .replace(/[\u2018\u2019]/g, "'") // Smart single quotes
      .replace(/[\u201C\u201D]/g, '"') // Smart double quotes
      .replace(/[\u2013\u2014]/g, "-") // En/Em dashes
      .replace(/\u2026/g, "..."); // Ellipsis

    // 2. Remove invisible characters and non-breaking spaces
    // Remove zero-width spaces, joiners, etc. (\u200B-\u200D, \uFEFF)
    text = text.replace(/[\u200B-\u200D\uFEFF]/g, "");
    // Replace non-breaking spaces with normal spaces
    text = text.replace(/\u00A0/g, " ");

    // 3. Normalize whitespace (basics)
    // Convert all other fancy unicode spaces to normal space
    text = text.replace(/[\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]/g, " ");

    // --- Optional Rules ---

    // Remove Emojis
    if (options.removeEmojis) {
      // Regex for emojis is complex. This captures a wide range.
      const emojiRegex =
        /(\u00a9|\u00ae|[\u2000-\u3300]|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])/g;
      text = text.replace(emojiRegex, "");
    }

    // Remove Bullets
    if (options.removeBullets) {
      // Remove bullet characters at the start of lines or standalone
      // Includes: •, ●, -, *, and some unicode bullets
      text = text.replace(/^[ \t]*[•●\-*][ \t]*/gm, "");
    }

    // Convert Tabs to Spaces
    if (options.convertTabs) {
      text = text.replace(/\t/g, "    "); // 4 spaces default
    }

    // Collapse Multiple Spaces
    if (options.collapseSpaces) {
      text = text.replace(/ +/g, " ");
    }

    // Normalize Line Breaks
    // First, standardize to \n
    text = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

    // Preserve Paragraph Breaks logic
    if (options.preserveParagraphs) {
      // Reduce 3+ newlines to 2 (paragraph break)
      text = text.replace(/\n{3,}/g, "\n\n");
    } else {
      // Create a single block of text? The PRD says "Normalize excessive line breaks"
      // If preserve is OFF, we probably still want single newlines, or maybe spaces?
      // Usually, "Normalize excessive" means max 2 newlines (for paragraphs).
      // If "Preserve Paragraph Breaks" is OFF, it implies we might want to join lines?
      // Let's assume:
      // OFF: Remove all empty lines, just single line breaks? Or completely single line?
      // "Preserve Paragraph Breaks (on/off)" - If off, maybe it means remove paragraph spacing?
      // Let's interpret OFF as: Replace multiple newlines with a single newline.
      text = text.replace(/\n+/g, "\n");
    }

    // Remove Empty Lines (Aggressive)
    if (options.removeEmptyLines) {
      // defined as removing lines that are just whitespace
      text = text.replace(/^\s*[\r\n]/gm, "");
    }

    // Remove Duplicate Lines
    if (options.removeDuplicateLines) {
      // Split, Set to remove dupes, Join
      // We should trim lines before checking uniqueness to be smart?
      // uniqueLines usually implies exact match, or trimmed match.
      // Let's go with exact match for now, maybe trim if helpful.
      // Actually, standard behavior is usually per-line.
      const lines = text.split("\n");
      const seen = new Set();
      const resultLines = [];
      for (const line of lines) {
        if (!seen.has(line)) {
          seen.add(line);
          resultLines.push(line);
        }
      }
      text = resultLines.join("\n");
    }

    // Sort Lines
    if (options.sortLines) {
      const lines = text.split("\n");
      // Check if specific sort order requested?
      // options.sortLines could be 'asc' or 'desc' or true (asc default)
      if (options.sortLines === "desc" || options.sortLines === "Z-A") {
        lines.sort((a, b) => b.localeCompare(a));
      } else {
        lines.sort((a, b) => a.localeCompare(b));
      }
      text = lines.join("\n");
    }

    // Strip HTML
    if (options.stripHtml) {
      text = text.replace(/<[^>]*>?/gm, "");
    }

    // Custom Find & Replace
    if (options.customReplace && Array.isArray(options.customReplace)) {
      options.customReplace.forEach((rule) => {
        if (rule.find) {
          // Determine if global replace is needed. Ideally yes.
          // Escaping regex characters is tricky if user inputs regex characters.
          // For MVP, simple string replaceAll or regex with escape.
          // Let's use split/join for literal string replacement to be safe.
          text = text.split(rule.find).join(rule.replace || "");
        }
      });
    }

    // Trim leading/trailing whitespace
    text = text.trim();

    // Final cleanup of lines (trimming end of lines)
    text = text
      .split("\n")
      .map((line) => line.trimRight())
      .join("\n");

    return text;
  },

  // Helpers for independent transformations
  toUpper: (text) => text.toUpperCase(),
  toLower: (text) => text.toLowerCase(),
  toTitle: (text) => {
    // Smart Title Case with Acronym Preservation
    const minorWords = /^(a|an|and|as|at|but|by|en|for|if|in|nor|of|on|or|per|the|to|v|vs|via)$/i;

    return text.replace(/[A-Za-z0-9\u00C0-\u00FF]+[^\s-]*/g, function(match, index, title) {
      if (index > 0 && index + match.length !== title.length &&
          match.search(minorWords) > -1 && 
          title.charAt(index - 2).search(/[:.!?;]/) < 0 &&
          (title.charAt(index + match.length) !== '-' || title.charAt(index - 1) === '-') &&
          title.charAt(index - 1).search(/[^\s-]/) < 0) {
        return match.toLowerCase();
      }
      
      // Preservation Check: If word is ALL CAPS and length > 1 (e.g. UAE, USA), keep it.
      // (Unless the whole text was seemingly CAPS LOCK, but we treat per word here for simplicity in this context)
      if (match.length > 1 && match === match.toUpperCase()) {
          return match;
      }

      return match.charAt(0).toUpperCase() + match.substr(1).toLowerCase();
    });
  },
  toSentence: (text) => {
    // Smart Sentence Case: 
    // If text looks like it's SHOUTING (mostly caps) OR Title Cased (Many Capitalized Words), we normalize to lowercase first.
    // If it looks mixed (normal sentences), we trust the user's casing.
    
    if (!text) return "";
    
    // Heuristic 1: If > 50% of characters are upper case, assume SHOUTING.
    const upperCount = text.replace(/[^A-Z]/g, "").length;
    const lowerCount = text.replace(/[^a-z]/g, "").length;
    
    // Heuristic 2: If > 40% of words start with a Capital (and aren't just "I"), assume Title Case.
    // We ignore the first word of lines to avoid false positives from short lines.
    const words = text.split(/\s+/);
    let capWords = 0;
    let totalWords = 0;
    words.forEach(w => {
        if (w.length > 0 && /[A-Za-z]/.test(w)) {
            totalWords++;
            if (/^[A-Z]/.test(w) && w !== 'I') capWords++;
        }
    });
    
    let workingText = text;
    // Normalize if Shouting OR appears to be Title Case (lots of caps)
    if (upperCount > lowerCount || (totalWords > 0 && capWords / totalWords > 0.4)) {
        workingText = text.toLowerCase();
    }
    
    // Capitalize start of sentences
    return workingText.replace(/(^\s*["'\u2018\u2019\u201C\u201D]?\w|[\.\!\?]\s*["'\u2018\u2019\u201C\u201D]?\w|,\s*["'\u2018\u2019\u201C\u201D]\w)/g, (c) => c.toUpperCase());
  },
};

// Expose for testing, browser, or Service Worker
if (typeof module !== "undefined" && module.exports) {
  module.exports = TextCleaner;
} else if (typeof window !== "undefined") {
  window.TextCleaner = TextCleaner;
} else if (typeof self !== "undefined") {
  self.TextCleaner = TextCleaner;
} else {
  globalThis.TextCleaner = TextCleaner;
}
