import React from 'react';
import * as RadixVisuallyHidden from '@radix-ui/react-visually-hidden';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface VisuallyHiddenProps {
  children: React.ReactNode;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const VisuallyHidden: React.FC<VisuallyHiddenProps> = ({
  children,
}) => (
  <RadixVisuallyHidden.Root>{children}</RadixVisuallyHidden.Root>
);

VisuallyHidden.displayName = 'VisuallyHidden';
