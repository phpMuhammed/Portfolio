export type Locale = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';

export interface MetaContent {
  title: string;
  description: string;
}

export interface IdentityContent {
  name: string;
  title: string;
  location: string;
  availability: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  github: string;
  linkedin: string;
}

export interface NavContent {
  work: string;
  articles: string;
  about: string;
  contact: string;
  languageToggleLabel: string;
  themeToggleLightLabel: string;
  themeToggleDarkLabel: string;
  skipToContent: string;
  menuLabel: string;
}

export type SceneId = 'istoria' | 'captab' | 'darent';

export interface HeroContent {
  /** The statement, split so each phrase can link to the scene that shows it. */
  statement: { text: string; scene?: SceneId }[];
  facts: { scene: SceneId; name: string; fact: string }[];
  hireLabel: string;
  downloadCvLabel: string;
}

export interface ProjectContent {
  name: string;
  problem: string;
  /** Three at most. Every line must be traceable to the CV. */
  did: string[];
  role: string;
  dates: string;
  tech: string;
  links: { label: string; href: string }[];
}

export interface IstoriaScene {
  loadLabel: string;
  levels: { low: string; medium: string; high: string };
  source: string;
  lanes: Record<'cache' | 'queue' | 'database', { name: string; note: string }>;
  status: { low: string; medium: string; high: string };
}

export interface CaptabScene {
  pharmacy: string;
  server: string;
  salesLabel: string;
  sellLabel: string;
  cutLabel: string;
  reconnectLabel: string;
  connected: string;
  disconnected: string;
  /** Shown only when the buttons work. */
  hint: string;
  status: { online: string; offline: string; reconnected: string; soldOnline: string; soldOffline: string };
}

export interface DarentExchange {
  service: string;
  title: string;
  request: string;
  action: string;
  waiting: string;
  done: string;
  idle: string;
  again: string;
}

export interface WorkSectionContent {
  heading: string;
  simulationLabel: string;
  opensInNewTab: string;
  istoria: ProjectContent & { scene: IstoriaScene };
  captab: ProjectContent & { scene: CaptabScene };
  darent: ProjectContent & { scene: { self: string; exchange: DarentExchange } };
}

export interface ExperienceContent {
  heading: string;
  entries: { company: string; logo: string; role: string; dates: string; summary: string; points?: string[] }[];
}

export interface ArticlesContent {
  heading: string;
  allLabel: string;
  indexDescription: string;
}

export interface AboutSectionContent {
  heading: string;
  summary: string;
  skillsHeading: string;
  skills: { label: string; items: string }[];
  educationHeading: string;
  education: string;
  languagesHeading: string;
  languages: string;
}

export type EnquiryId = 'job' | 'freelance' | 'consulting';

export interface ContactSectionContent {
  heading: string;
  choose: string;
  enquiries: {
    id: EnquiryId;
    label: string;
    prompt: string;
    action: string;
    subject: string;
    body: string;
  }[];
  form: Record<'name' | 'email' | 'message' | 'send' | 'sending' | 'sent' | 'failed', string>;
  directLabel: string;
  copyLabel: string;
  copiedLabel: string;
  copyFailedLabel: string;
  whatsappLabel: string;
  downloadCvLabel: string;
  cvNote?: string;
}

export interface SiteContent {
  locale: Locale;
  dir: Direction;
  path: string;
  htmlLangAlt: Locale;
  altPath: string;
  meta: MetaContent;
  identity: IdentityContent;
  contact: ContactInfo;
  nav: NavContent;
  hero: HeroContent;
  work: WorkSectionContent;
  experience: ExperienceContent;
  articles: ArticlesContent;
  about: AboutSectionContent;
  contactSection: ContactSectionContent;
}
