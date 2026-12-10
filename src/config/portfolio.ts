export interface Project {
  name: string
  summary: string
  tags: string[]
  sample?: boolean
  source?: string
  demo?: string
  image?: string
}
export interface Entry {
  title: string
  organization?: string
  dates?: string
  description?: string
  url?: string
  logo?: string
}
export interface CardDesign {
  role: string
  label: string
  field: string
  variant: 'standard' | 'retro'
  photo?: string
}
export type SkillIcon =
  | 'python' | 'cplusplus' | 'c' | 'sql'
  | 'react' | 'fastapi' | 'tailwindcss' | 'tensorflow' | 'pytorch'
  | 'numpy' | 'pandas' | 'scikitlearn' | 'matplotlib'
  | 'postgresql' | 'supabase' | 'neon' | 'vercel' | 'render' | 'aws'
  | 'git' | 'github' | 'vscode' | 'postman' | 'linux' | 'pytest' | 'autocad'
  | 'spoken'
export interface Portfolio {
  name: string
  initials: string
  title: string
  about: string
  github: string
  linkedin?: string
  email?: string
  resume?: string
  projects: Project[]
  skillGroups: {
    title: string
    items: { name: string; icon: SkillIcon }[]
  }[]
  experience: Entry[]
  activities: Entry[]
  card: CardDesign
  seo: {
    title: string
    description: string
    canonical?: string
    socialImage?: string
  }
}
export const portfolio: Portfolio = {
  name: 'Aryan Kanani',
  initials: 'AK',
  title: 'ICT Undergraduate',
  about:
    "I'm an ICT undergrad passionate about building reliable software and integrating AI/ML into practical applications. I love working on side projects and tinkering with new technologies.",
  github: 'https://github.com/AryanKanani',
  linkedin: 'https://in.linkedin.com/in/aryan-kanani-96108a31b',
  email: 'aryankanani.1828@gmail.com',
  projects: [
    {
      name: 'AI-Based Restoration of Degraded Images',
      summary:
        'Built a 3.74M-parameter convolutional neural network to restore noisy, downsampled images. It achieved 28.57 dB PSNR and 0.787 SSIM on held-out validation images.',
      tags: ['Python', 'NumPy', 'PyTorch', 'LPIPS'],
      source: 'https://github.com/DHR2206/Pixel_Alchemists_PS01',
    },
    {
      name: 'Airline Reservation System',
      summary:
        'Designed a normalized PostgreSQL database with SQL views and stored procedures for flight search, passenger booking, ticket management, and reporting.',
      tags: ['PostgreSQL', 'SQL', 'Python', 'FastAPI'],
      source: 'https://github.com/AryanKanani/FlightBase',
    },
  ],
  skillGroups: [
    {
      title: 'Programming Languages',
      items: [
        { name: 'Python', icon: 'python' },
        { name: 'C++', icon: 'cplusplus' },
        { name: 'C', icon: 'c' },
        { name: 'SQL', icon: 'sql' },
      ],
    },
    {
      title: 'Frameworks & Libraries',
      items: [
        { name: 'React.js', icon: 'react' },
        { name: 'FastAPI', icon: 'fastapi' },
        { name: 'Tailwind CSS', icon: 'tailwindcss' },
        { name: 'TensorFlow', icon: 'tensorflow' },
        { name: 'PyTorch', icon: 'pytorch' },
        { name: 'NumPy', icon: 'numpy' },
        { name: 'pandas', icon: 'pandas' },
        { name: 'scikit-learn', icon: 'scikitlearn' },
        { name: 'Matplotlib', icon: 'matplotlib' },
      ],
    },
    {
      title: 'Cloud & Databases',
      items: [
        { name: 'PostgreSQL', icon: 'postgresql' },
        { name: 'Supabase', icon: 'supabase' },
        { name: 'Neon DB', icon: 'neon' },
        { name: 'Vercel', icon: 'vercel' },
        { name: 'Render', icon: 'render' },
        { name: 'AWS', icon: 'aws' },
      ],
    },
    {
      title: 'Developer Tools',
      items: [
        { name: 'Git', icon: 'git' },
        { name: 'GitHub', icon: 'github' },
        { name: 'VS Code', icon: 'vscode' },
        { name: 'Postman', icon: 'postman' },
        { name: 'Linux', icon: 'linux' },
        { name: 'pytest', icon: 'pytest' },
        { name: 'AutoCAD', icon: 'autocad' },
      ],
    },
    {
      title: 'Spoken Languages',
      items: [
        { name: 'English', icon: 'spoken' },
        { name: 'Hindi', icon: 'spoken' },
        { name: 'Gujarati', icon: 'spoken' },
      ],
    },
  ],
  experience: [
    {
      title: 'Research Intern',
      organization: 'Dhirubhai Ambani University',
      dates: 'June to December 2026',
      description:
        'Research on offline keyword spotting, speech recognition, and intent classification for low-power microcontrollers. Work includes dataset preparation, feature extraction, and model evaluation.',
    },
  ],
  activities: [
    {
      title: 'Volunteer',
      organization: 'Pratibha Foundation',
      dates: 'December 2025 to January 2026',
      description:
        'Helped organize community outreach and awareness programs, coordinated event logistics and participant registration, and supported distribution of educational materials.',
    },
    {
      title: 'Member',
      organization: 'Business Club, Dhirubhai Ambani University',
      dates: 'July 2025 to January 2026',
      description:
        'Helped organize an eChai entrepreneurship networking event for students, startup founders, and industry professionals.',
    },
  ],
  card: {
    role: 'BTECH UNDERGRAD',
    label: 'Student identification',
    field: 'Artificial intelligence / Machine learning',
    variant: 'standard',
  },
  seo: {
    title: 'Aryan Kanani | ICT Undergraduate',
    description:
      'Portfolio of Aryan Kanani, an ICT undergraduate at Dhirubhai Ambani University. Projects include image restoration and a PostgreSQL reservation system.',
  },
}
export function assetUrl(path: string) {
  return /^(https?:\/\/|\/\/)/.test(path)
    ? path
    : './' + path.replace(/^(\.\/|\/)/, '')
}
