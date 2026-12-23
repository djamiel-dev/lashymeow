// Helpers for the text files in src/i18n.

/** Fill in {placeholders}. {{double braces}} are left alone: they mark something the owner still has to supply. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/(?<!\{)\{(\w+)\}(?!\})/g, (whole, key) => {
    if (!(key in values)) throw new Error(`No value for ${whole} in "${text}"`);
    return String(values[key]);
  });

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Text to HTML: a line break, [[text the owner still has to check]] and {{something she still has to supply}}. */
export const rich = (text: string) =>
  escape(text)
    .replace(/\n/g, '<br>')
    .replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>')
    .replace(/\{\{(.+?)\}\}/g, '<span class="gap">$1</span>');
