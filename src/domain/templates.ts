// ============================================================================
// SLATE - Front Matter Templates
// ============================================================================

export interface TitlePageTemplate {
  id: string;
  name: string;
  description: string;
  layout: 'centered' | 'left-aligned' | 'right-aligned' | 'split';
  showSubtitle: boolean;
  showAuthor: boolean;
  showPublisher: boolean;
  titleStyle: {
    fontScale: number;
    uppercase: boolean;
    letterSpacing: number;
  };
  preview: string; // SVG or simple HTML preview
}

export interface CopyrightTemplate {
  id: string;
  name: string;
  format: string; // Template string with placeholders
  includeIsbn: boolean;
  includePublisher: boolean;
  includeYear: boolean;
  includeRightsStatement: boolean;
}

export interface TocTemplate {
  id: string;
  name: string;
  style: 'classic' | 'modern' | 'minimal' | 'dotted' | 'numbered';
  showPageNumbers: boolean;
  indentSubchapters: boolean;
}

// ---------------------------------------------------------------------------
// Built-in Title Page Templates
// ---------------------------------------------------------------------------

export const TITLE_PAGE_TEMPLATES: TitlePageTemplate[] = [
  {
    id: 'classic-centered',
    name: 'Classic Centered',
    description: 'Traditional centered layout with elegant spacing',
    layout: 'centered',
    showSubtitle: true,
    showAuthor: true,
    showPublisher: false,
    titleStyle: { fontScale: 2.5, uppercase: false, letterSpacing: 0.05 },
    preview: `<div style="text-align:center;padding:2em"><h1 style="font-size:2em;margin-bottom:0.5em">Book Title</h1><p style="font-style:italic;margin-bottom:1.5em">A Subtitle</p><p>by Author Name</p></div>`,
  },
  {
    id: 'modern-minimal',
    name: 'Modern Minimal',
    description: 'Clean, minimalist design with bold title',
    layout: 'centered',
    showSubtitle: false,
    showAuthor: true,
    showPublisher: false,
    titleStyle: { fontScale: 3, uppercase: true, letterSpacing: 0.2 },
    preview: `<div style="text-align:center;padding:2em"><h1 style="font-size:2.5em;letter-spacing:0.2em;text-transform:uppercase;margin-bottom:1em">BOOK TITLE</h1><p style="font-size:0.9em">Author Name</p></div>`,
  },
  {
    id: 'left-literary',
    name: 'Left-Aligned Literary',
    description: 'Sophisticated left-aligned layout for literary fiction',
    layout: 'left-aligned',
    showSubtitle: true,
    showAuthor: true,
    showPublisher: true,
    titleStyle: { fontScale: 2.2, uppercase: false, letterSpacing: 0 },
    preview: `<div style="text-align:left;padding:2em"><h1 style="font-size:2em;margin-bottom:0.3em">Book Title</h1><p style="font-style:italic;margin-bottom:1.5em">A Subtitle</p><p style="margin-bottom:2em">by Author Name</p><p style="font-size:0.8em">Publisher</p></div>`,
  },
  {
    id: 'bold-statement',
    name: 'Bold Statement',
    description: 'Eye-catching design for non-fiction and memoirs',
    layout: 'centered',
    showSubtitle: true,
    showAuthor: true,
    showPublisher: false,
    titleStyle: { fontScale: 3.5, uppercase: true, letterSpacing: 0.1 },
    preview: `<div style="text-align:center;padding:2em"><h1 style="font-size:3em;font-weight:900;letter-spacing:0.1em;text-transform:uppercase;margin-bottom:0.5em">TITLE</h1><p style="font-size:1.2em;margin-bottom:1em">The Subtitle Goes Here</p><p>Author Name</p></div>`,
  },
  {
    id: 'elegant-script',
    name: 'Elegant Script',
    description: 'Romantic style perfect for fiction and poetry',
    layout: 'centered',
    showSubtitle: true,
    showAuthor: true,
    showPublisher: false,
    titleStyle: { fontScale: 2.8, uppercase: false, letterSpacing: 0.02 },
    preview: `<div style="text-align:center;padding:2em;font-family:Georgia,serif"><h1 style="font-size:2.5em;font-style:italic;margin-bottom:0.5em">Book Title</h1><p style="margin-bottom:1.5em">~ A Subtitle ~</p><p>by Author Name</p></div>`,
  },
  {
    id: 'split-modern',
    name: 'Split Modern',
    description: 'Contemporary split layout with visual interest',
    layout: 'split',
    showSubtitle: true,
    showAuthor: true,
    showPublisher: false,
    titleStyle: { fontScale: 2.5, uppercase: false, letterSpacing: 0.05 },
    preview: `<div style="display:flex;height:100%;padding:2em"><div style="flex:1;display:flex;flex-direction:column;justify-content:center"><h1 style="font-size:2em">Book Title</h1><p style="font-style:italic">A Subtitle</p></div><div style="flex:1;display:flex;align-items:end;justify-content:end"><p>Author Name</p></div></div>`,
  },
];

// ---------------------------------------------------------------------------
// Built-in Copyright Templates
// ---------------------------------------------------------------------------

export const COPYRIGHT_TEMPLATES: CopyrightTemplate[] = [
  {
    id: 'standard-fiction',
    name: 'Standard Fiction',
    format: `Copyright © {{year}} {{author}}

All rights reserved. No part of this publication may be reproduced, distributed, or transmitted in any form or by any means without the prior written permission of the publisher.

This is a work of fiction. Names, characters, places, and incidents either are the product of the author's imagination or are used fictitiously.

{{isbn}}`,
    includeIsbn: true,
    includePublisher: false,
    includeYear: true,
    includeRightsStatement: true,
  },
  {
    id: 'standard-nonfiction',
    name: 'Standard Non-Fiction',
    format: `Copyright © {{year}} {{author}}

All rights reserved. No part of this book may be reproduced in any form or by any electronic or mechanical means, including information storage and retrieval systems, without written permission from the author.

{{isbn}}

Published by {{publisher}}`,
    includeIsbn: true,
    includePublisher: true,
    includeYear: true,
    includeRightsStatement: true,
  },
  {
    id: 'minimal',
    name: 'Minimal',
    format: `© {{year}} {{author}}
All rights reserved.
{{isbn}}`,
    includeIsbn: true,
    includePublisher: false,
    includeYear: true,
    includeRightsStatement: false,
  },
  {
    id: 'creative-commons',
    name: 'Creative Commons',
    format: `{{title}} by {{author}}

This work is licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License.

You are free to share and adapt this work for non-commercial purposes, as long as you give appropriate credit and distribute under the same license.

{{year}}`,
    includeIsbn: false,
    includePublisher: false,
    includeYear: true,
    includeRightsStatement: true,
  },
  {
    id: 'public-domain',
    name: 'Public Domain',
    format: `{{title}}
by {{author}}

This work has been released into the public domain by the author. You may copy, modify, and distribute this work, even for commercial purposes, without asking permission.

{{year}}`,
    includeIsbn: false,
    includePublisher: false,
    includeYear: true,
    includeRightsStatement: false,
  },
];

// ---------------------------------------------------------------------------
// Built-in TOC Templates
// ---------------------------------------------------------------------------

export const TOC_TEMPLATES: TocTemplate[] = [
  {
    id: 'classic-dotted',
    name: 'Classic Dotted',
    style: 'dotted',
    showPageNumbers: true,
    indentSubchapters: true,
  },
  {
    id: 'modern-clean',
    name: 'Modern Clean',
    style: 'modern',
    showPageNumbers: true,
    indentSubchapters: false,
  },
  {
    id: 'minimal',
    name: 'Minimal',
    style: 'minimal',
    showPageNumbers: false,
    indentSubchapters: false,
  },
  {
    id: 'numbered',
    name: 'Numbered Chapters',
    style: 'numbered',
    showPageNumbers: true,
    indentSubchapters: true,
  },
  {
    id: 'classic-simple',
    name: 'Classic Simple',
    style: 'classic',
    showPageNumbers: true,
    indentSubchapters: true,
  },
];

// ---------------------------------------------------------------------------
// Font Library
// ---------------------------------------------------------------------------

export interface FontDefinition {
  id: string;
  name: string;
  family: string;
  category: 'serif' | 'sans-serif' | 'display' | 'handwriting' | 'monospace';
  source: 'google' | 'system' | 'custom';
  weights: number[];
  isCustom: boolean;
}

export const FONT_LIBRARY: FontDefinition[] = [
  // Serif Fonts
  { id: 'merriweather', name: 'Merriweather', family: 'Merriweather', category: 'serif', source: 'google', weights: [400, 700], isCustom: false },
  { id: 'crimson-text', name: 'Crimson Text', family: 'Crimson Text', category: 'serif', source: 'google', weights: [400, 600, 700], isCustom: false },
  { id: 'georgia', name: 'Georgia', family: 'Georgia', category: 'serif', source: 'system', weights: [400, 700], isCustom: false },
  { id: 'times-new-roman', name: 'Times New Roman', family: 'Times New Roman', category: 'serif', source: 'system', weights: [400, 700], isCustom: false },
  { id: 'palatino', name: 'Palatino', family: 'Palatino Linotype', category: 'serif', source: 'system', weights: [400, 700], isCustom: false },
  { id: 'garamond', name: 'EB Garamond', family: 'EB Garamond', category: 'serif', source: 'google', weights: [400, 500, 600, 700], isCustom: false },
  { id: 'libre-baskerville', name: 'Libre Baskerville', family: 'Libre Baskerville', category: 'serif', source: 'google', weights: [400, 700], isCustom: false },
  { id: 'lora', name: 'Lora', family: 'Lora', category: 'serif', source: 'google', weights: [400, 500, 600, 700], isCustom: false },
  
  // Sans-Serif Fonts
  { id: 'inter', name: 'Inter', family: 'Inter', category: 'sans-serif', source: 'google', weights: [400, 500, 600, 700], isCustom: false },
  { id: 'source-sans', name: 'Source Sans Pro', family: 'Source Sans Pro', category: 'sans-serif', source: 'google', weights: [400, 600, 700], isCustom: false },
  { id: 'open-sans', name: 'Open Sans', family: 'Open Sans', category: 'sans-serif', source: 'google', weights: [400, 600, 700], isCustom: false },
  { id: 'lato', name: 'Lato', family: 'Lato', category: 'sans-serif', source: 'google', weights: [400, 700], isCustom: false },
  { id: 'roboto', name: 'Roboto', family: 'Roboto', category: 'sans-serif', source: 'google', weights: [400, 500, 700], isCustom: false },
  
  // Display Fonts
  { id: 'playfair', name: 'Playfair Display', family: 'Playfair Display', category: 'display', source: 'google', weights: [400, 500, 600, 700], isCustom: false },
  { id: 'cormorant', name: 'Cormorant Garamond', family: 'Cormorant Garamond', category: 'display', source: 'google', weights: [400, 500, 600, 700], isCustom: false },
  
  // Monospace
  { id: 'courier-prime', name: 'Courier Prime', family: 'Courier Prime', category: 'monospace', source: 'google', weights: [400, 700], isCustom: false },
];

// Helper to get font by ID
export function getFontById(id: string): FontDefinition | undefined {
  return FONT_LIBRARY.find(f => f.id === id);
}

// Helper to get fonts by category
export function getFontsByCategory(category: FontDefinition['category']): FontDefinition[] {
  return FONT_LIBRARY.filter(f => f.category === category);
}
