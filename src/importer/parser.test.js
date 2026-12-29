import { parseMarkdownChecklist } from './parser.js';

describe('Markdown Checklist Parser', () => {
  describe('parseMarkdownChecklist', () => {
    test('parses unchecked items', () => {
      const input = '- [ ] Buy milk\n- [ ] Walk the dog';
      const result = parseMarkdownChecklist(input);
      expect(result).toEqual([
        { title: 'Buy milk', completed: false },
        { title: 'Walk the dog', completed: false }
      ]);
    });

    test('parses checked items', () => {
      const input = '- [x] Done task\n- [X] Another done';
      const result = parseMarkdownChecklist(input);
      expect(result).toEqual([
        { title: 'Done task', completed: true },
        { title: 'Another done', completed: true }
      ]);
    });

    test('parses mixed checked and unchecked', () => {
      const input = '- [ ] First\n- [x] Second\n- [ ] Third';
      const result = parseMarkdownChecklist(input);
      expect(result).toEqual([
        { title: 'First', completed: false },
        { title: 'Second', completed: true },
        { title: 'Third', completed: false }
      ]);
    });

    test('ignores headers', () => {
      const input = '# Shopping List\n- [ ] Milk\n## Subtitle\n- [x] Eggs';
      const result = parseMarkdownChecklist(input);
      expect(result).toEqual([
        { title: 'Milk', completed: false },
        { title: 'Eggs', completed: true }
      ]);
    });

    test('ignores empty lines and plain text', () => {
      const input = 'Some text\n\n- [ ] Item\n\nMore text';
      const result = parseMarkdownChecklist(input);
      expect(result).toEqual([
        { title: 'Item', completed: false }
      ]);
    });

    test('handles asterisk bullets', () => {
      const input = '* [ ] Asterisk item\n- [x] Dash item';
      const result = parseMarkdownChecklist(input);
      expect(result).toEqual([
        { title: 'Asterisk item', completed: false },
        { title: 'Dash item', completed: true }
      ]);
    });

    test('handles uppercase X', () => {
      const input = '- [X] Uppercase';
      const result = parseMarkdownChecklist(input);
      expect(result).toEqual([
        { title: 'Uppercase', completed: true }
      ]);
    });

    test('handles plain list items without checkbox', () => {
      const input = '- Plain item\n- [x] Checked item';
      const result = parseMarkdownChecklist(input);
      expect(result).toEqual([
        { title: 'Plain item', completed: false },
        { title: 'Checked item', completed: true }
      ]);
    });

    test('handles empty input', () => {
      const result = parseMarkdownChecklist('');
      expect(result).toEqual([]);
    });

    test('handles only whitespace', () => {
      const result = parseMarkdownChecklist('   \n\n   ');
      expect(result).toEqual([]);
    });
  });