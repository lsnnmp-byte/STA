/**
 * Markdown Checklist Parser
 * Parses plain-text/Markdown checklists into structured items.
 * Supports:
 * - [ ] Unchecked item
 * - [x] Checked item
 * - # Title (ignored)
 * - ## Subtitle (ignored)
 * - Plain text lines (ignored)
 */

export function parseMarkdownChecklist(content) {
  const lines = content.split('\n');
  const items = [];
  let currentItem = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd();
    const trimmed = line.trim();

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
      continue;
    }
  }

  return items;
}

export function parseChecklistFile(filePath) {
  import fs from 'fs';
  const content = fs.readFileSync(filePath, 'utf-8');
  return parseMarkdownChecklist(content);
}