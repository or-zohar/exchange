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
 * How far in from the right edge of a cover the book (or object) starts, as a
 * fraction of the image width. The covers are photographed on black, so this is the
 * first column from the right that is clearly not black. Lets the caption line up
 * with the book instead of with the image's black margin.
 */
const insetCache = new Map<string, number>();
export async function rightInset(cover: ImageMetadata): Promise<number> {
  const path = (cover as ImageMetadata & { fsPath?: string }).fsPath;
  if (!path) return 0;
  if (insetCache.has(path)) return insetCache.get(path)!;
  const sharp = (await import('sharp')).default;
  const { data, info } = await sharp(path)
    .resize({ width: 400 })
    .removeAlpha()
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  let inset = 0;
  for (let x = w - 1; x >= 0; x--) {
    let bright = 0;
    for (let y = 0; y < h; y++) if (data[y * w + x] > 40) bright++;
    if (bright > h * 0.05) { inset = (w - 1 - x) / w; break; }
  }
  insetCache.set(path, inset);
  return inset;
}
