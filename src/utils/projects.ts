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
 * Where the book (or object) sits inside a cover photographed on black: how far in
 * from the right edge and from the bottom edge it starts, both as fractions of the
 * image WIDTH (so they can be used as CSS percentages, which are always relative to
 * width). Lets the home caption hang just under the book's bottom-right corner
 * instead of under the image's black margin.
 */
export interface BookInsets { right: number; bottom: number }
const insetCache = new Map<string, BookInsets>();
export async function bookInsets(cover: ImageMetadata): Promise<BookInsets> {
  const path = (cover as ImageMetadata & { fsPath?: string }).fsPath;
  if (!path) return { right: 0, bottom: 0 };
  if (insetCache.has(path)) return insetCache.get(path)!;
  const sharp = (await import("sharp")).default;
  const { data, info } = await sharp(path)
    .resize({ width: 400 })
    .removeAlpha()
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const lit = (v: number) => v > 40;
  let right = 0;
  for (let x = w - 1; x >= 0; x--) {
    let n = 0;
    for (let y = 0; y < h; y++) if (lit(data[y * w + x])) n++;
    if (n > h * 0.05) { right = (w - 1 - x) / w; break; }
  }
  let bottom = 0;
  for (let y = h - 1; y >= 0; y--) {
    let n = 0;
    for (let x = 0; x < w; x++) if (lit(data[y * w + x])) n++;
    if (n > w * 0.05) { bottom = (h - 1 - y) / w; break; }
  }
  const result = { right, bottom };
  insetCache.set(path, result);
  return result;
}
