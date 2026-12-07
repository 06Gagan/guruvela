// tests/seoConfig.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROUTE_SEO_MAP,
  HOME_FAQS,
  getRouteSeo,
  buildRouteJsonLd,
} from '../src/lib/seoConfig.js';

test('Every route has an optimal SEO title (30-60 chars) and meta description (120-160 chars)', () => {
  for (const [path, seo] of Object.entries(ROUTE_SEO_MAP)) {
    assert.ok(
      seo.title.length >= 30 && seo.title.length <= 60,
      `Title length out of 30-60 range for ${path}: "${seo.title}" (${seo.title.length})`
    );
    assert.ok(
      seo.description.length >= 120 && seo.description.length <= 160,
      `Description length out of 120-160 range for ${path}: "${seo.description}" (${seo.description.length})`
    );
    assert.ok(
      seo.keywords && seo.keywords.length > 20,
      `Keywords missing or too short for ${path}`
    );
  }
});

test('getRouteSeo handles trailing slashes and dynamic /pages/:slug paths', () => {
  assert.equal(getRouteSeo('/rank-predictor/').path, '/rank-predictor');
  const dynamicSeo = getRouteSeo('/pages/freeze-float-slide-rules');
  assert.match(dynamicSeo.title, /Freeze Float Slide Rules/i);
  assert.equal(dynamicSeo.schemaType, 'Article');
});

test('buildRouteJsonLd emits valid Schema.org graph with FAQPage on home and BreadcrumbList on subpages', () => {
  const homeGraph = buildRouteJsonLd('/', 'https://guruvela.com');
  assert.equal(homeGraph['@context'], 'https://schema.org');
  assert.ok(homeGraph['@graph'].some((node) => node['@type'] === 'WebApplication'));
  const faqNode = homeGraph['@graph'].find((node) => node['@type'] === 'FAQPage');
  assert.ok(faqNode);
  assert.equal(faqNode.mainEntity.length, HOME_FAQS.length);

  const predictorGraph = buildRouteJsonLd('/rank-predictor', 'https://guruvela.com');
  const breadcrumbNode = predictorGraph['@graph'].find((node) => node['@type'] === 'BreadcrumbList');
  assert.ok(breadcrumbNode);
  assert.equal(breadcrumbNode.itemListElement.length, 2);
  assert.equal(breadcrumbNode.itemListElement[1].item, 'https://guruvela.com/rank-predictor');
});
