// Reads the project front-matter from the Markdown sources with a real YAML parser, so tests
// derive their expectations from the content instead of hard-coding today's list.
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';

export function projets() {
  return readdirSync('src/content/projets')
    .filter(f => f.endsWith('.md') && !f.startsWith('__fixture'))
    .map(f => {
      const src = readFileSync(`src/content/projets/${f}`, 'utf8');
      return { id: f.replace(/\.md$/, ''), ...parse(src.split(/^---$/m)[1]) };
    })
    .sort((a, b) => a.ordre - b.ordre);
}
