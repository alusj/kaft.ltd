import type { Course } from "@/types/content";

/**
 * Planned KAFT Academy programs. Schedule, duration, format, fees and
 * certification are left undefined until confirmed and render as
 * "To be announced". Later these come from the `courses` table.
 */
export const courses: Course[] = [
  {
    id: "computer-literacy",
    title: "Computer Literacy & Digital Skills",
    track: "Digital foundations",
    level: "Beginner",
    summary: "Confident everyday use of computers, files, email, the internet and online safety.",
  },
  {
    id: "office-productivity",
    title: "Microsoft Office & Productivity Tools",
    track: "Digital foundations",
    level: "Beginner",
    summary: "Word, Excel, PowerPoint and the productivity tools used in study and work.",
  },
  {
    id: "hardware",
    title: "Hardware Maintenance & Troubleshooting",
    track: "Digital foundations",
    level: "Beginner – Intermediate",
    summary: "Assembling, maintaining and diagnosing computers and common hardware faults.",
  },
  {
    id: "programming",
    title: "Programming Fundamentals",
    track: "Software & development",
    level: "Beginner",
    summary: "Core programming concepts, problem solving and writing your first real programs.",
  },
  {
    id: "web-mobile",
    title: "Web & Mobile Development",
    track: "Software & development",
    level: "Intermediate",
    summary: "Building responsive websites, web applications and mobile apps.",
  },
  {
    id: "networking",
    title: "Networking & System Administration",
    track: "Infrastructure & security",
    level: "Intermediate",
    summary: "Designing, configuring and maintaining computer networks and servers.",
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity Fundamentals",
    track: "Infrastructure & security",
    level: "Beginner – Intermediate",
    summary: "Common threats, safe practices and the basics of protecting systems and data.",
  },
  {
    id: "graphic-design",
    title: "Graphic Design & Digital Creativity",
    track: "Creative & emerging tech",
    level: "Beginner",
    summary: "Visual design principles and tools for print, social media and brand work.",
  },
  {
    id: "ai",
    title: "AI & Emerging Technologies",
    track: "Creative & emerging tech",
    level: "Intermediate",
    summary: "A practical introduction to artificial intelligence and how to use it responsibly.",
  },
  {
    id: "professional",
    title: "Professional & Entrepreneurship Skills",
    track: "Professional growth",
    level: "All levels",
    summary: "Workplace skills, communication and the foundations of starting a business.",
  },
];
