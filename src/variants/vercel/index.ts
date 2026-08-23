import './theme.css';
import type { VariantDefinition } from '../_types';
import Header from './Header.astro';
import Footer from './Footer.astro';
import Hero from './Hero.astro';
import Work from './Work.astro';
import Skills from './Skills.astro';
import About from './About.astro';
import Contact from './Contact.astro';

export const vercel: VariantDefinition = {
  slug: 'vercel',
  label: 'Vercel',
  blurb: 'Black-and-white precision. Geist, huge display type, bordered bento tiles, no accent colour.',
  reference: 'https://vercel.com',
  Header,
  Footer,
  sections: [Hero, Work, Skills, About, Contact],
};

export default vercel;
