export interface EducationEntry {
  period: string;
  institution: string;
  degree: string;
  details: string;
}

export interface ExperienceEntry {
  period: string;
  organization: string;
  role: string;
  details: string;
}

export interface SoftwareGroup {
  group: string;
  items: {
    name: string;
    note?: string;
  }[];
}

export const SITE = {
  name: 'Adhin Hanif Anadi',
  shortName: 'Adhin Hanif Anadi',
  role: 'Architecture Student — Intern Applicant',
  siteTitle: 'Adhin Hanif Anadi — Architecture Portfolio',
  siteDescription:
    'Selected architectural studio projects, orthographic drawings, spatial studies, and physical models by Adhin Hanif Anadi.',
  url: 'https://addnif9122003-web.github.io',
  location: 'Indonesia [City To Be Filled]',
  availability: 'Available for Architecture Internships [Dates To Be Filled]',
  focus: 'Civic, Residential, Adaptive Reuse & Scale Models',
  edition: 'Monograph v2 · 2026',
  cvPath: '/cv/Adhin-Hanif-Anadi-CV.pdf',
  cvNote: 'Placeholder CV template [Replace public/cv/Adhin-Hanif-Anadi-CV.pdf]',
  contact: {
    email: 'adhin.hanif@example.com',
    emailStatus: '[To Be Filled]',
    linkedinUrl: 'https://linkedin.com/in/adhin-hanif-anadi',
    linkedinHandle: 'linkedin.com/in/adhin-hanif-anadi',
    linkedinStatus: '[To Be Filled]',
    githubUrl: 'https://github.com/addnif9122003-web/addnif9122003-web.github.io',
  },
  bio: [
    'Adhin Hanif Anadi is an architecture student based in Indonesia ([University Name To Be Filled], [Current Semester / Year To Be Filled]). Academic and studio work focuses on building organization, daylight and ventilation diagrams, orthographic drafting, and physical scale models.',
    'This second-edition monograph indexes four placeholder project slots across civic, residential, adaptive reuse, and physical modeling categories. Replace the wireframe plates and bracketed entries with verified studio documentation before submitting applications.',
  ],
  education: [
    {
      period: '[Year–Year To Be Filled]',
      institution: '[University Name To Be Filled]',
      degree: 'Bachelor of Architecture [Program Title To Be Filled]',
      details:
        '[Location To Be Filled]. Relevant studio coursework, GPA (optional), and thesis or capstone topic [To Be Filled].',
    },
    {
      period: '[Year To Be Filled]',
      institution: '[Secondary School / Exchange / Summer Program To Be Filled]',
      degree: '[Program / Certificate To Be Filled]',
      details: '[Optional entry — remove if not needed.]',
    },
  ] satisfies EducationEntry[],
  experience: [
    {
      period: '[Month Year To Be Filled]',
      organization: '[Architecture Studio / Organization To Be Filled]',
      role: '[Intern / Studio Assistant / Volunteer To Be Filled]',
      details:
        'Describe concise drafting, modeling, survey, or competition deliverables completed and software used [To Be Filled].',
    },
    {
      period: '[Month Year To Be Filled]',
      organization: '[Competition / Workshop / Student Committee To Be Filled]',
      role: '[Role / Team Contribution To Be Filled]',
      details:
        'State brief scope, team size, drawing outputs, and recognition if applicable [To Be Filled].',
    },
  ] satisfies ExperienceEntry[],
  software: [
    {
      group: 'Drafting & CAD',
      items: [
        { name: 'AutoCAD', note: '[Update proficiency]' },
        { name: 'Vectorworks / ArchiCAD', note: '[To Be Filled / remove if unused]' },
      ],
    },
    {
      group: '3D Modeling & BIM',
      items: [
        { name: 'SketchUp', note: '[Update proficiency]' },
        { name: 'Revit', note: '[Update proficiency]' },
        { name: 'Rhino 3D', note: '[Update proficiency]' },
      ],
    },
    {
      group: 'Visualization & Layout',
      items: [
        { name: 'Enscape', note: '[Update proficiency]' },
        { name: 'Adobe Photoshop', note: '[Update proficiency]' },
        { name: 'Adobe InDesign', note: '[Update proficiency]' },
        { name: 'Adobe Illustrator', note: '[Update proficiency]' },
      ],
    },
    {
      group: 'Physical Making & Documentation',
      items: [
        { name: 'Hand drafting & sketching', note: '[Update proficiency]' },
        { name: 'Card, basswood & chipboard modeling', note: '[Update proficiency]' },
        { name: 'Markdown / GitHub Pages', note: '[Portfolio publishing]' },
      ],
    },
  ] satisfies SoftwareGroup[],
  languages: [
    'Indonesian — Native',
    'English — Professional Working Proficiency [To Be Filled]',
  ],
  categories: ['Civic', 'Residential', 'Adaptive Reuse', 'Physical Model'] as const,
};

export type ProjectCategory = (typeof SITE.categories)[number];
