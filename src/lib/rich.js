// Example words and letters are written *cat* or *sh* in the content files.
const MARK = /(\*\*[^*]+\*\*|\*[^*\s](?:[^*]*[^*\s])?\*)/;

export const splitRich = (text) => text.split(MARK).filter(Boolean);

/** The same text without its marks, for labels, menus and searching. */
export const plainText = (text) =>
  splitRich(text)
    .map((part) => (MARK.test(part) ? part.replace(/^\*+|\*+$/g, '') : part))
    .join('');
