export const dynamic = 'force-static';

export function GET() {
  return Response.json({ build: Number(process.env.SITE_BUILD) });
}
