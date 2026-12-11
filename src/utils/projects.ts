import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'design-projects'>;

const localImages = import.meta.glob<{ default: ImageMetadata }>('/src/assets/**/*.jpg', { eager: true });

/** All projects, in their `order`. */
export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection('design-projects');
  return projects.sort((a, b) => a.data.order - b.data.order);
}

/** The project's images in page order: cover first (unless hidden), then the images in the body. */
export function projectImages(project: Project): ImageMetadata[] {
  const images: ImageMetadata[] = [];
  if (!project.data.hideCoverOnDetail) images.push(project.data.cover);
  for (const m of (project.body ?? '').matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
    const rel = m[1].match(/assets\/(.+)$/);
    const img = rel ? localImages[`/src/assets/${rel[1]}`]?.default : undefined;
    if (img) images.push(img);
  }
  return images;
}

/** Project titles come with typographic quotes in the data; the captions show them plain. */
export function plainTitle(title: string): string {
  return title.replace(/^"|"$/g, '');
}

/** The year at the end of a credit line ("…. 2026"). */
export function yearOf(credit?: string): string {
  return credit?.match(/(\d{4})\s*$/)?.[1] ?? '';
}

export const pad = (n: number) => String(n).padStart(2, '0');

/**
 * The visible part of an image photographed on black: how much black margin it has on
 * each side, as fractions of the image height (top, bottom) and width (left, right).
 * The layout crops these margins away, so images line up by what you actually see
 * (the book, the page) rather than by the edges of the file. Margins under 1% are
 * left alone, so ordinary photos are never trimmed.
 */
export interface ContentBox { top: number; right: number; bottom: number; left: number }
const boxCache = new Map<string, ContentBox>();
export async function contentBox(img: ImageMetadata): Promise<ContentBox> {
  const path = (img as ImageMetadata & { fsPath?: string }).fsPath;
  const none = { top: 0, right: 0, bottom: 0, left: 0 };
  if (!path) return none;
  if (boxCache.has(path)) return boxCache.get(path)!;
  const sharp = (await import("sharp")).default;
  const { data, info } = await sharp(path)
    .resize({ width: 800 })
    .removeAlpha()
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  // A row or column counts as background only if it is truly black: fewer than three
  // pixels in it rise above 24/255. Dark areas inside a poster or photo are never
  // pure enough to be taken for margin.
  const lit = (v: number) => v > 24;
  const rowLit = (y: number) => { let n = 0; for (let x = 0; x < w; x++) if (lit(data[y * w + x])) n++; return n >= 3; };
  const colLit = (x: number) => { let n = 0; for (let y = 0; y < h; y++) if (lit(data[y * w + x])) n++; return n >= 3; };
  let t = 0; while (t < h - 1 && !rowLit(t)) t++;
  let b = h - 1; while (b > t && !rowLit(b)) b--;
  let l = 0; while (l < w - 1 && !colLit(l)) l++;
  let r = w - 1; while (r > l && !colLit(r)) r--;
  // The crop sits exactly on the content edge, so captions and neighbouring images
  // line up with the page itself. (Thin details such as a bookmark tip are kept by
  // the three-pixel rule above.) Margins under 1% are not cropped.
  const keep = (v: number) => (v < 0.01 ? 0 : v);
  const box = { top: keep(t / h), bottom: keep((h - 1 - b) / h), left: keep(l / w), right: keep((w - 1 - r) / w) };
  boxCache.set(path, box);
  return box;
}

/** Aspect ratio (width / height) of the visible part of an image. */
export function contentRatio(img: ImageMetadata, box: ContentBox): number {
  return (img.width * (1 - box.left - box.right)) / (img.height * (1 - box.top - box.bottom));
}

/**
 * Where each project's cover sits on the home page: [first column, number of columns]
 * on the 12-column grid, by the project's position. The project page opens with the
 * same cover at the same place and size.
 */
const coverPlacements: [number, number][] = [
  [1, 12],
  [1, 7],
  [7, 6],
  [3, 8],
  [1, 5],
  [6, 7],
  [2, 7],
  [8, 5],
];
export function coverPlacement(index: number): [number, number] {
  return coverPlacements[index % coverPlacements.length];
}
/** Covers are never taller than this, on the home page and at the top of a project. */
export const coverMaxHeight = '88vh';
