import './theme.css';
import type { VariantDefinition } from '../_types';
import Header from './Header.astro';
import Footer from './Footer.astro';
import Hero from './Hero.astro';
import Work from './Work.astro';
import Skills from './Skills.astro';
import About from './About.astro';
import Contact from './Contact.astro';

export const volt: VariantDefinition = {
  slug: 'volt',
  label: 'VoltAgent',
  blurb: 'Void-black canvas, emerald glow, animated node graph and terminal-styled panels.',
  reference: 'https://voltagent.dev',
  Header,
  Footer,
  sections: [Hero, Work, Skills, About, Contact],
};

export default volt;
