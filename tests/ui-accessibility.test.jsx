import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Input, MetricStrip, Select } from '@/components/ui';

describe('form field accessibility', () => {
  it('associates input labels and validation messages with the control', () => {
    const markup = renderToStaticMarkup(<Input id="demo-name" label="Full name" error="Enter your name" />);
    expect(markup).toContain('for="demo-name"');
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain('aria-describedby="demo-name-description"');
    expect(markup).toContain('id="demo-name-description"');
  });

  it('associates select labels with generated control IDs', () => {
    const markup = renderToStaticMarkup(<Select label="I am a"><option>Partner</option></Select>);
    const id = markup.match(/<select[^>]* id="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(markup).toContain(`for="${id}"`);
  });
});


describe('dashboard metric information', () => {
  it('associates the info button with its tooltip without affecting other metrics', () => {
    const markup = renderToStaticMarkup(<MetricStrip columns={4} rows={[[{ label: 'Total Earnings', value: '₹0', description: 'Pending, available and paid credits.' }, { label: 'Other', value: 1 }]]} />);
    const id = markup.match(/aria-label="About Total Earnings" aria-describedby="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(markup).toContain(`id="${id}" role="tooltip"`);
    expect(markup).toContain('Pending, available and paid credits.');
    expect(markup).not.toContain('About Other');
  });
});
