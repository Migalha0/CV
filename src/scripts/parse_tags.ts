// Matches "#tag" only at the start of a word, so things like "C#" are left alone
const TAG_REGEX = /(^|\s)#([\w-]+)/g;

export function extractTags(description: string): {
  text: string;
  tags: string[];
} {
  const tags = [...description.matchAll(TAG_REGEX)].map((match) => match[2]);

  const text = description.replace(TAG_REGEX, " ").replace(/\s+/g, " ").trim();

  return { text, tags };
}

export function hasTag(tags: string[], name: string): boolean {
  return tags.some((tag) => tag.toLowerCase() === name.toLowerCase());
}

// Joins tag lists in order, dropping repeats (ignoring case), so a tag both
// set in code and left in a repo description shows once
export function mergeTags(...lists: readonly string[][]): string[] {
  const merged: string[] = [];
  for (const tag of lists.flat()) {
    if (!hasTag(merged, tag)) merged.push(tag);
  }
  return merged;
}
