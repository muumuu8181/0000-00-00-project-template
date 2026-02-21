import { describe, it, expect, beforeEach } from 'vitest';
import { extractPrice } from '../src/utils/parser';

describe('Price Parser', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('should extract price from JSON-LD (Single Offer)', () => {
    document.body.innerHTML = `
      <script type="application/ld+json">
      {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": "Test Product",
        "offers": {
          "@type": "Offer",
          "priceCurrency": "USD",
          "price": "29.99"
        }
      }
      </script>
    `;
    const result = extractPrice(document);
    expect(result).toEqual({ amount: 29.99, currency: 'USD' });
  });

  it('should extract price from JSON-LD (Array of Offers)', () => {
    document.body.innerHTML = `
      <script type="application/ld+json">
      {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": "Test Product",
        "offers": [
          {
            "@type": "Offer",
            "priceCurrency": "USD",
            "price": "29.99"
          }
        ]
      }
      </script>
    `;
    const result = extractPrice(document);
    expect(result).toEqual({ amount: 29.99, currency: 'USD' });
  });

  it('should extract price from meta tags (og:price)', () => {
    document.body.innerHTML = `
      <meta property="og:price:amount" content="19.99">
      <meta property="og:price:currency" content="USD">
    `;
    const result = extractPrice(document);
    expect(result).toEqual({ amount: 19.99, currency: 'USD' });
  });

  it('should extract price from microdata (itemprop)', () => {
    document.body.innerHTML = `
      <div itemscope itemtype="http://schema.org/Product">
        <span itemprop="price" content="49.99">49.99</span>
      </div>
    `;
    const result = extractPrice(document);
    expect(result).toEqual({ amount: 49.99, currency: 'USD' });
  });

  it('should return null if no price found', () => {
    document.body.innerHTML = `<div><h1>No Price Here</h1></div>`;
    const result = extractPrice(document);
    expect(result).toBeNull();
  });
});
