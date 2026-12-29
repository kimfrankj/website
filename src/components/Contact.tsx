import { site } from "@/lib/site";

/** Email and LinkedIn, fixed in the bottom right corner of every page. */
export function Contact() {
  return (
    <ul className="contact" aria-label="Contact">
      <li><a href={`mailto:${site.email}`}>Email</a></li>
      <li><a href={site.links.linkedin} target="_blank" rel="me noopener noreferrer">LinkedIn</a></li>
    </ul>
  );
}
