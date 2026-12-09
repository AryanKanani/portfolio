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
  code: string
  variant: 'standard' | 'retro'
  photo?: string
}
export interface Portfolio {
  name: string
  initials: string
  title: string
  intro: string
  about: string
  github: string
  linkedin?: string
  email?: string
  resume?: string
  projects: Project[]
  skills: {
    name: string
    icon: 'python' | 'numpy' | 'pandas' | 'pytorch' | 'jupyter' | 'scikitlearn'
  }[]
  sampleSkills: boolean
  experience: Entry[]
  education: Entry[]
  achievements: Entry[]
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
  title: 'AI / ML Student',
  intro:
    'I’m a college student exploring artificial intelligence, machine learning, and the ideas that connect them.',
  about:
    'I’m interested in how machines learn from data. This portfolio is a place to share my projects, what I’m studying, and the questions I’m exploring along the way.',
  github: 'https://github.com/AryanKanani',
  projects: [
    {
      name: 'Machine learning study',
      summary:
        'A space for a learning problem, the approach taken, and what the results revealed.',
      tags: ['Modeling', 'Evaluation'],
      sample: true,
    },
    {
      name: 'Data exploration',
      summary:
        'A space for a dataset, a question worth investigating, and the patterns found in the analysis.',
      tags: ['Analysis', 'Visualization'],
      sample: true,
    },
  ],
  sampleSkills: true,
  skills: [
    { name: 'Python', icon: 'python' },
    { name: 'NumPy', icon: 'numpy' },
    { name: 'pandas', icon: 'pandas' },
    { name: 'PyTorch', icon: 'pytorch' },
    { name: 'Jupyter', icon: 'jupyter' },
    { name: 'scikit-learn', icon: 'scikitlearn' },
  ],
  experience: [],
  education: [],
  achievements: [],
  card: {
    role: 'BTECH UNDERGRAD',
    label: 'Student identification',
    field: 'Artificial intelligence / Machine learning',
    code: 'AK · ML',
    variant: 'standard',
  },
  seo: {
    title: 'Aryan Kanani | AI / ML Student',
    description:
      'The personal portfolio of Aryan Kanani, a college student exploring artificial intelligence and machine learning.',
  },
}
export function assetUrl(path: string) {
  return /^(https?:\/\/|\/\/)/.test(path)
    ? path
    : './' + path.replace(/^(\.\/|\/)/, '')
}
