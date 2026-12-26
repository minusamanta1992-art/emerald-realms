import { NextResponse } from 'next/server';
import { getSiteData } from '@/lib/data';
import type { ServerStatusResponse } from '@/types';


export async function GET() {
  const { siteConfig } = await getSiteData();
  const address =
    process.env.MINECRAFT_SERVER_IP || siteConfig.server.javaIp || '';

  if (!siteConfig.server.statusProviderEnabled || !address) {
    const res: ServerStatusResponse = {
      configured: false,
      online: false,
      playersOnline: 0,
      playersMax: 0,
      version: siteConfig.server.version,
      address: address || 'Not configured',
      checkedAt: new Date().toISOString(),
    };
    return NextResponse.json(res);
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const apiRes = await fetch(
      `https://api.mcsrvstat.us/3/${encodeURIComponent(address)}`,
      {
        signal: controller.signal,
        headers: {
          'User-Agent': 'EmeraldRealmsWebsite/1.0',
        },
        next: { revalidate: 30 },
      }
    );

    clearTimeout(timeout);

    if (!apiRes.ok) {
      throw new Error(`Status provider returned ${apiRes.status}`);
    }

    const data = await apiRes.json();

    const payload: ServerStatusResponse = {
      configured: true,
      online: Boolean(data.online),
      playersOnline: Number(data.players?.online ?? 0),
      playersMax: Number(data.players?.max ?? 0),
      version: data.version || siteConfig.server.version,
      address,
      motd: Array.isArray(data.motd?.clean)
        ? data.motd.clean.join(' ')
        : undefined,
      checkedAt: new Date().toISOString(),
    };

    return NextResponse.json(payload);
  } catch {
    const payload: ServerStatusResponse = {
      configured: true,
      online: false,
      playersOnline: 0,
      playersMax: 0,
      version: siteConfig.server.version,
      address,
      error: 'Unable to reach status provider right now.',
      checkedAt: new Date().toISOString(),
    };
    return NextResponse.json(payload);
  }
}
