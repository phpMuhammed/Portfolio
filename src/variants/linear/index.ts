import './theme.css';
import type { VariantDefinition } from '../_types';
import Header from './Header.astro';
import Footer from './Footer.astro';
import Hero from './Hero.astro';
import Work from './Work.astro';
import Skills from './Skills.astro';
import About from './About.astro';
import Contact from './Contact.astro';

export const linear: VariantDefinition = {
  slug: 'linear',
  label: 'Linear',
  blurb: 'Ultra-minimal precision. Hairline rows, mono labels, violet accent, dark-first.',
  reference: 'https://linear.app',
  Header,
  Footer,
  sections: [Hero, Work, Skills, About, Contact],
};

export default linear;
