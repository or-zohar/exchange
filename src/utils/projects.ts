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
