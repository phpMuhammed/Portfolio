import './theme.css';
import type { VariantDefinition } from '../_types';
import Header from './Header.astro';
import Footer from './Footer.astro';
import Hero from './Hero.astro';
import Work from './Work.astro';
import Skills from './Skills.astro';
import About from './About.astro';
import Contact from './Contact.astro';

export const raycast: VariantDefinition = {
  slug: 'raycast',
  label: 'Raycast',
  blurb:
    'Polished dark chrome. Glass cards tinted per project, gradient hairlines, spring hover, ⌘K nav.',
  reference: 'https://raycast.com',
  Header,
  Footer,
  sections: [Hero, Work, Skills, About, Contact],
};

export default raycast;
