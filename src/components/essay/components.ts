/* The components every project page and post can use in its MDX without importing them. */
import Block from './Block.astro';
import Note from './Note.astro';
import Ref from './Ref.astro';
import Figure from './Figure.astro';
import Table from './Table.astro';
import Link from './Link.astro';
import Stats from './Stats.astro';
import Scaffold from './Scaffold.astro';

export const essayComponents = { Block, Note, Ref, Figure, Table, Stats, Scaffold, a: Link };
