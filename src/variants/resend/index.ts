import './theme.css';
import type { VariantDefinition } from '../_types';
import Header from './Header.astro';
import Footer from './Footer.astro';
import Hero from './Hero.astro';
import Work from './Work.astro';
import Skills from './Skills.astro';
import About from './About.astro';
import Contact from './Contact.astro';

export const resend: VariantDefinition = {
  slug: 'resend',
  label: 'Resend',
  blurb:
    'Narrow, quiet, mono-forward. A chronological column that reads like well-typeset documentation.',
  reference: 'https://resend.com',
  Header,
  Footer,
  sections: [Hero, Work, Skills, About, Contact],
};

export default resend;
