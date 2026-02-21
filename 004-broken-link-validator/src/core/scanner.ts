import { LinkReport, LinkStatus } from './types';

export class PageScanner {
  scan(): LinkReport[] {
    const links = document.querySelectorAll('a');
    const reportMap = new Map<string, LinkReport>();

    links.forEach((link) => {
      const href = link.href;

      if (!href) return;

      if (
        href.startsWith('javascript:') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:')
      ) {
        return;
      }

      let precalculatedStatus: LinkStatus | null = null;
      try {
        const urlObj = new URL(href, window.location.href);
        const isSamePage =
          urlObj.origin === window.location.origin &&
          urlObj.pathname === window.location.pathname &&
          urlObj.search === window.location.search;

        if (isSamePage && urlObj.hash) {
          const id = urlObj.hash.substring(1);
          if (id) {
            const exists =
              id === 'top' ||
              document.getElementById(id) ||
              document.getElementsByName(id).length > 0;

            if (!exists) {
              precalculatedStatus = {
                url: href,
                statusCode: 404,
                ok: false,
                statusText: 'Anchor Not Found',
                error: `Anchor #${id} not found on this page`,
              };
            } else {
               precalculatedStatus = {
                   url: href,
                   statusCode: 200,
                   ok: true,
                   statusText: 'OK',
               }
            }
          }
        }
      } catch (e) {
        console.error('Invalid URL:', href, e);
      }

      if (!reportMap.has(href)) {
        reportMap.set(href, {
          url: href,
          elementHtml: link.outerHTML.substring(0, 150),
          status: precalculatedStatus,
          count: 0,
        });
      }

      const report = reportMap.get(href)!;
      report.count = (report.count || 0) + 1;
    });

    return Array.from(reportMap.values());
  }
}
