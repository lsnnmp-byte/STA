import fs from 'node:fs';

/**
 * Markdown Checklist Parser
 * Parses plain-text/Markdown checklists into structured items.
 * Supports:
 * - [ ] Unchecked item
 * - [x] Checked item
 * - # Title (ignored)
 * - ## Subtitle (ignored)
 * - Plain text lines (ignored)
 *
 * @param {string} content - Markdown file content
 * @returns {Array<{ title: string, completed: boolean }>}
 */
export function parseMarkdownChecklist(content) {
  const lines = content.split('\n');
  const items = [];

  for (const line of lines) {
    const trimmed = line.trimEnd().trim();

    // Skip empty lines and headers
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    // Check for checklist item: - [ ] or - [x] or * [ ] or * [x]
    const checkboxMatch = trimmed.match(/^[-*]\s*\[([ x])\]\s*(.+)$/i);
    if (checkboxMatch) {
      const checked = checkboxMatch[1].toLowerCase() === 'x';
      const text = checkboxMatch[2].trim();

      if (text) {
        items.push({
          title: text,
          completed: checked
        });
      }
      continue;
    }

    // Check for plain list items without checkbox: - Item or * Item
    const listMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (listMatch) {
      const text = listMatch[1].trim();
      if (text) {
        items.push({
          title: text,
          completed: false
        });
      }
    }
  }

  return items;
}

/**
 * Read a file and parse it as a Markdown checklist.
 *
 * @param {string} filePath - path to a Markdown file
 * @returns {Array<{ title: string, completed: boolean }>}
 */
export function parseChecklistFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  return parseMarkdownChecklist(content);
}