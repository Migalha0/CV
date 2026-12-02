const OWNER = "Migalha0";
// HEAD resolves to each repo's default branch, whether it's main or master
const REF = "HEAD";
const EXTENSIONS = [".jpg", ".png", ".jpeg", ".webp", ".gif"];

// Repo name -> its preview.* image URL, or null when it has none
const found = new Map<string, string | null>();
const pending = new Map<string, Promise<string | null>>();

function load(url: string) {
  return new Promise<boolean>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = url;
  });
}

// Looks for preview.<ext> in the repo's root, trying every extension at once
// and keeping the first one in EXTENSIONS order that exists. The image ends
// up in the browser cache, so the card's <img> shows it without a reload
export function findPreview(repo: string): Promise<string | null> {
  const known = found.get(repo);
  if (known !== undefined) return Promise.resolve(known);

  let promise = pending.get(repo);
  if (!promise) {
    const urls = EXTENSIONS.map(
      (extension) =>
        `https://raw.githubusercontent.com/${OWNER}/${repo}/${REF}/preview${extension}`,
    );
    promise = Promise.all(urls.map(load)).then((loaded) => {
      const url = urls[loaded.indexOf(true)] ?? null;
      found.set(repo, url);
      pending.delete(repo);
      return url;
    });
    pending.set(repo, promise);
  }
  return promise;
}

// The answer if it's already known: a URL, null for "no preview", or
// undefined while still unknown
export function peekPreview(repo: string) {
  return found.get(repo);
}
