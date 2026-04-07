import { ElementType } from 'react';
import * as LucideIcons from 'lucide-react';
import * as HeroIcons from '@heroicons/react/24/outline';
import * as PhosphorIcons from '@phosphor-icons/react';

export type IconSet = 'lucide' | 'heroicons' | 'phosphor';

export interface IconData {
  id: string;
  name: string;
  originalName: string;
  library: IconSet;
  component: ElementType;
}

function createIconList(): IconData[] {
  const allIcons: IconData[] = [];

  // Lucide
  // Lucide exports components and some utilities. We filter by checking if it's a function/component
  // and maybe name convention. Lucide icons are usually PascalCase.
  Object.entries(LucideIcons).forEach(([name, component]) => {
    // Filter out non-component exports (like createLucideIcon, default, etc.)
    if (name === 'createLucideIcon' || name === 'default' || name === 'icons') return;
    // Also check if component is valid (function or object with render)
    if (typeof component !== 'function' && typeof component !== 'object') return;

    // Lucide icons usually have a displayName or render function.
    // Let's assume everything starting with Uppercase is an icon for now.
    if (!/^[A-Z]/.test(name)) return;

    allIcons.push({
      id: `lucide-${name}`,
      name: name,
      originalName: name,
      library: 'lucide',
      component: component as ElementType,
    });
  });

  // Heroicons
  Object.entries(HeroIcons).forEach(([name, component]) => {
     if (!/^[A-Z]/.test(name)) return;
    allIcons.push({
      id: `heroicons-${name}`,
      name: name.replace(/Icon$/, ''),
      originalName: name,
      library: 'heroicons',
      component: component as ElementType,
    });
  });

  // Phosphor
  Object.entries(PhosphorIcons).forEach(([name, component]) => {
    // Filter out Context/Provider
    if (name.includes('Context') || name.includes('Provider') || name === 'default') return;
    if (!/^[A-Z]/.test(name)) return;

    allIcons.push({
      id: `phosphor-${name}`,
      name: name,
      originalName: name,
      library: 'phosphor',
      component: component as ElementType,
    });
  });

  return allIcons;
}

export const ALL_ICONS = createIconList();
