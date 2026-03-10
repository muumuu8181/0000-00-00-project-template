import { NextResponse } from 'next/server';
// @ts-ignore
import { parseCommits } from 'conventional-commits-parser';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { commits } = body;

    if (typeof commits !== 'string') {
      return NextResponse.json({ error: 'Commits must be a string' }, { status: 400 });
    }

    // Split by newlines, filtering empty lines.
    // This assumes one commit per line, which is common for "paste logs" features in simple tools.
    // Ideally we'd support multi-line commits if separated clearly, but for now this works for --oneline style.
    const rawCommits = commits.split('\n').filter(line => line.trim() !== '');

    // @ts-ignore
    const parse = parseCommits();
    const generator = parse(rawCommits);

    const parsed: any[] = [];
    for await (const commit of generator) {
      parsed.push(commit);
    }

    return NextResponse.json({ parsed });
  } catch (error) {
    console.error('Error parsing commits:', error);
    return NextResponse.json({ error: 'Failed to parse commits' }, { status: 500 });
  }
}
