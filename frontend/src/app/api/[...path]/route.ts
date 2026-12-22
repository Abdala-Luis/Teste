import { NextRequest, NextResponse } from 'next/server';

async function forward(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const base = process.env.API_URL;
  if (!base) {
    return NextResponse.json(
      { erro: 'API_INDISPONIVEL', mensagem: 'A API de contas ainda não está configurada neste ambiente.' },
      { status: 503 },
    );
  }
  const { path } = await ctx.params;
  const headers = new Headers(req.headers);
  headers.delete('host');
  const res = await fetch(`${base}/api/${path.map(encodeURIComponent).join('/')}${req.nextUrl.search}`, {
    method: req.method,
    headers,
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : await req.arrayBuffer(),
    cache: 'no-store',
  });
  return new NextResponse(res.body, { status: res.status, headers: res.headers });
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const DELETE = forward;
export const PUT = forward;