/**
 * Alt text from the CMS, made fit to describe a picture. Uploads sometimes
 * carry their file name ("leo-gmbh-website-faq-page.webp") or a stand-in
 * ("Placeholder logo 1") where a description belongs: screen readers read
 * those out as they are, and search engines learn nothing from them.
 *
 * - A stand-in, or no alt at all, becomes `fallback`: the name of the
 *   project, client, article or person the picture belongs to.
 * - A file name becomes its words: the extension, separators and number
 *   runs go, the fallback keeps its own spelling where it appears whole
 *   ("leo-gmbh-website-faq-page.webp" for Leo GmbH → "Leo GmbH website faq
 *   page"), and so do the words it writes with inner capitals ("ai" → "AI").
 *   A file name with too few words left ("IMG_2041.jpg") becomes `fallback`.
 *
 * Any other text is kept exactly as written.
 */
export function altText(alt: string | undefined, fallback: string): string {
  const text = alt?.trim() ?? "";
  if (!text || STAND_IN.test(text)) return fallback;

  const name = text.replace(IMAGE_EXTENSION, "");
  const fileName = name !== text || (!/\s/.test(name) && /[-_.]/.test(name));
  if (!fileName) return text;
  if (squash(name) === squash(fallback)) return fallback;
  // Typed words with an extension left on ("Leo GmbH homepage.png").
  if (/\s/.test(name)) return name;

  const own = slug(fallback);
  const marked = `-${slug(name)}-`.replace(own ? `-${own}-` : "\u0000", `-${OWN}-`);
  const spelling = new Map(
    fallback
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => /\p{Lu}/u.test(word.slice(1)))
      .map((word) => [word.toLowerCase(), word]),
  );
  const words = marked
    .split("-")
    .filter((word) => word && !/^\d{3,}$/.test(word) && !/^(?=.*\d)[\da-f]{8,}$/.test(word))
    .map((word) => (word === OWN ? fallback : (spelling.get(word) ?? word)));
  const real = words.filter((word) => word === fallback || /\p{L}{2}/u.test(word));
  if (real.length < 2 && !words.includes(fallback)) return fallback;

  const sentence = words.join(" ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

/** Words that stand in for a description: "Image", "photo 3", "Placeholder logo 1". */
const STAND_IN =
  /^(?:an?\s+)?(?:placeholder\b.*|untitled|image|img|photo|picture|pic|logo|screenshot|banner|thumbnail|cover|graphic|icon|default|file)(?:[\s_-]*\d+)?$/i;

const IMAGE_EXTENSION = /(?:\.(?:jpe?g|png|webp|gif|avif|svg|heic|tiff?|bmp))+$/i;

/** Marks the fallback's place among a file name's words. */
const OWN = "\u0001";

/** Letters and digits only, in lower case: "D12 Construction & Engineering" → "d12constructionengineering". */
function squash(text: string) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}

/** Words joined by hyphens, in lower case: "Leo GmbH" → "leo-gmbh". */
function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}
