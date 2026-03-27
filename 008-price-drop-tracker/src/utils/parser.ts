export interface ParsedPrice {
  amount: number;
  currency: string;
}

export const extractPriceFromText = (html: string): ParsedPrice | null => {
  // Basic regex search for structured data in text (e.g. JSON-LD)
  // This is a simplified fallback for non-DOM environments
  const priceRegex = /"price":\s*"?([\d,.]+)"?/;
  const currencyRegex = /"priceCurrency":\s*"?([A-Z]{3})"?/;

  const pMatch = html.match(priceRegex);
  const cMatch = html.match(currencyRegex);

  if (pMatch) {
    return {
      amount: parseFloat(pMatch[1].replace(/,/g, '')),
      currency: cMatch ? cMatch[1] : 'USD'
    };
  }

  // OpenGraph fallback
  const ogPrice = html.match(/meta property="og:price:amount" content="([\d.]+)"/);
  if (ogPrice) {
     return {
         amount: parseFloat(ogPrice[1]),
         currency: 'USD'
     };
  }

  return null;
}

export const extractPrice = (document: Document): ParsedPrice | null => {
  // 1. JSON-LD
  const jsonLd = document.querySelectorAll('script[type="application/ld+json"]');
  for (const script of jsonLd) {
    try {
      const data = JSON.parse(script.textContent || '{}');
      // Handle simple Product
      if (data['@type'] === 'Product') {
        const offers = data.offers;
        if (offers) {
           const offer = Array.isArray(offers) ? offers[0] : offers;
           if (offer && (offer.price || offer.highPrice || offer.lowPrice)) {
             const p = offer.price || offer.lowPrice || offer.highPrice;
             return {
               amount: parseFloat(p),
               currency: offer.priceCurrency || 'USD'
             };
           }
        }
      }
      // Handle Graph
      if (data['@graph']) {
        for (const node of data['@graph']) {
             if (node['@type'] === 'Product' || node['@type'] === 'Offer') {
                 if (node.price) {
                     return { amount: parseFloat(node.price), currency: node.priceCurrency || 'USD' };
                 }
                 if (node.offers && node.offers.price) {
                      return { amount: parseFloat(node.offers.price), currency: node.offers.priceCurrency || 'USD' };
                 }
             }
        }
      }
    } catch (e) {
      // ignore
    }
  }

  // 2. Meta tags
  const ogPrice = document.querySelector('meta[property="product:price:amount"]');
  const ogCurrency = document.querySelector('meta[property="product:price:currency"]');
  if (ogPrice) {
    return {
      amount: parseFloat(ogPrice.getAttribute('content') || '0'),
      currency: ogCurrency?.getAttribute('content') || 'USD'
    };
  }

  const ogPrice2 = document.querySelector('meta[property="og:price:amount"]');
  const ogCurrency2 = document.querySelector('meta[property="og:price:currency"]');
  if (ogPrice2) {
      return {
          amount: parseFloat(ogPrice2.getAttribute('content') || '0'),
          currency: ogCurrency2?.getAttribute('content') || 'USD'
      };
  }

  // 3. Microdata
  const itemPropPrice = document.querySelector('[itemprop="price"]');
  if (itemPropPrice) {
      const content = itemPropPrice.getAttribute('content');
      if (content) {
          return { amount: parseFloat(content), currency: 'USD' };
      }
      const text = itemPropPrice.textContent?.trim();
      if (text) {
          const match = text.match(/[\d,.]+/);
          if (match) {
             return { amount: parseFloat(match[0].replace(/,/g, '')), currency: 'USD' };
          }
      }
  }

  return null;
};
