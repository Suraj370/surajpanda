import contact from "@/data/contact.json";

/** Every outbound link on the site lives here, so nothing drifts out of sync. */
export const site = {
  name: "Suraj Panda",
  url: "https://surajpanda.vercel.app",
  email: contact.email,
  resume: "/resume.pdf",
  github: "https://github.com/Suraj370",
  linkedin: "https://www.linkedin.com/in/panda-suraj/",
  x: "https://x.com/surajpanda2077",
} as const;
