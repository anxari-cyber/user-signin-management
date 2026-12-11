import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function GET() {
  const content = await readFile(join(process.cwd(), 'README.md'), 'utf8');
  return new Response(content, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
