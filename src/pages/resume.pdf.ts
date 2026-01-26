import type { APIRoute } from 'astro';
import { renderToBuffer } from '@react-pdf/renderer';
import React from 'react';
import { ResumePDF } from '../pdf/ResumePDF';
import rawContent from '../content/cv.md?raw';

export const GET: APIRoute = async () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const buffer = await renderToBuffer(React.createElement(ResumePDF, { cvContent: rawContent }) as any);

  return new Response(new Uint8Array(buffer), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="marijn-van-der-werf-resume.pdf"',
    },
  });
};
