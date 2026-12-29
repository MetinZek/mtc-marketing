import type {
  Client,
  GalleryItem,
  Post,
  Project,
  Service,
  TeamMember,
  Testimonial,
} from "@/content/types";
import { altText } from "@/lib/alt-text";

/**
 * The public reads' pictures with alt text that describes them (altText):
 * a file name or stand-in typed into the admin's "Alt text" field gives
 * way to words, or to the name of what the picture belongs to. The stored
 * content and the admin panel keep what was typed.
 */

function describe<T extends { alt?: string }>(image: T, name: string): T {
  const alt = altText(image.alt, name);
  return alt === image.alt ? image : { ...image, alt };
}

export function describeProject(project: Project): Project {
  const name = project.title;
  return {
    ...project,
    heroImage: describe(project.heroImage, name),
    ...(project.thumbnail ? { thumbnail: describe(project.thumbnail, name) } : {}),
    gallery: project.gallery.map((image) => describe(image, name)),
    ...(project.media
      ? { media: project.media.map((item) => (item.type === "image" ? describe(item, name) : item)) }
      : {}),
    sections: project.sections.map((section) => ({ ...section, image: describe(section.image, name) })),
  };
}

export function describePost(post: Post): Post {
  return post.coverImage ? { ...post, coverImage: describe(post.coverImage, post.title) } : post;
}

export function describeClient(client: Client): Client {
  return { ...client, logo: describe(client.logo, client.name) };
}

export function describeGalleryItem(item: GalleryItem): GalleryItem {
  return { ...item, image: describe(item.image, item.title) };
}

export function describeService(service: Service): Service {
  return service.image ? { ...service, image: describe(service.image, service.title) } : service;
}

export function describeTeamMember(member: TeamMember): TeamMember {
  return member.portrait ? { ...member, portrait: describe(member.portrait, member.name) } : member;
}

export function describeTestimonial(testimonial: Testimonial): Testimonial {
  const name = testimonial.person || testimonial.company;
  return testimonial.portrait ? { ...testimonial, portrait: describe(testimonial.portrait, name) } : testimonial;
}
