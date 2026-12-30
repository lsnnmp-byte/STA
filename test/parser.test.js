import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseMarkdownChecklist } from '../src/importer/parser.js';

describe('Markdown Checklist Parser', () => {
  describe('parseMarkdownChecklist', () => {
    it('parses unchecked items', () => {
      const input = '- [ ] Buy milk\n- [ ] Walk the dog';
      const result = parseMarkdownChecklist(input);
      assert.deepStrictEqual(result, [
        { title: 'Buy milk', completed: false },
        { title: 'Walk the dog', completed: false }
      ]);
    });

    it('parses checked items', () => {
      const input = '- [x] Done task\n- [X] Another done';
      const result = parseMarkdownChecklist(input);
      assert.deepStrictEqual(result, [
        { title: 'Done task', completed: true },
        { title: 'Another done', completed: true }
      ]);
    });

    it('parses mixed checked and unchecked', () => {
      const input = '- [ ] First\n- [x] Second\n- [ ] Third';
      const result = parseMarkdownChecklist(input);
      assert.deepStrictEqual(result, [
        { title: 'First', completed: false },
        { title: 'Second', completed: true },
        { title: 'Third', completed: false }
      ]);
    });

    it('ignores headers', () => {
      const input = '# Shopping List\n- [ ] Milk\n## Subtitle\n- [x] Eggs';
      const result = parseMarkdownChecklist(input);
      assert.deepStrictEqual(result, [
        { title: 'Milk', completed: false },
        { title: 'Eggs', completed: true }
      ]);
    });

    it('ignores empty lines and plain text', () => {
      const input = 'Some text\n\n- [ ] Item\n\nMore text';
      const result = parseMarkdownChecklist(input);
      assert.deepStrictEqual(result, [
        { title: 'Item', completed: false }
      ]);
    });

    it('handles asterisk bullets', () => {
      const input = '* [ ] Asterisk item\n- [x] Dash item';
      const result = parseMarkdownChecklist(input);
      assert.deepStrictEqual(result, [
        { title: 'Asterisk item', completed: false },
        { title: 'Dash item', completed: true }
      ]);
    });

    it('handles uppercase X', () => {
      const input = '- [X] Uppercase';
      const result = parseMarkdownChecklist(input);
      assert.deepStrictEqual(result, [
        { title: 'Uppercase', completed: true }
      ]);
    });

    it('handles plain list items without checkbox', () => {
      const input = '- Plain item\n- [x] Checked item';
      const result = parseMarkdownChecklist(input);
      assert.deepStrictEqual(result, [
        { title: 'Plain item', completed: false },
        { title: 'Checked item', completed: true }
      ]);
    });

    it('handles empty input', () => {
      const result = parseMarkdownChecklist('');
      assert.deepStrictEqual(result, []);
    });

    it('handles only whitespace', () => {
      const result = parseMarkdownChecklist('   \n\n   ');
      assert.deepStrictEqual(result, []);
    });
  });
});