import React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import clsx from 'clsx';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface TabItem {
  value: string;
  label: string;
  content: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  defaultValue?: string;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  defaultValue,
  className,
}) => {
  const resolvedDefault = defaultValue ?? tabs[0]?.value;

  return (
    <TabsPrimitive.Root
      defaultValue={resolvedDefault}
      className={clsx('flex flex-col', className)}
    >
      <TabsPrimitive.List
        className="flex border-b border-border"
        aria-label="Tabs"
      >
        {tabs.map((tab) => (
          <TabsPrimitive.Trigger
            key={tab.value}
            value={tab.value}
            className={clsx(
              'relative px-4 py-2 text-sm font-medium text-foreground-muted',
              'transition-colors duration-fast',
              'hover:text-foreground',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
              'data-[state=active]:text-foreground',
              'data-[state=active]:after:absolute data-[state=active]:after:inset-x-0 data-[state=active]:after:bottom-0',
              'data-[state=active]:after:h-0.5 data-[state=active]:after:bg-primary-600',
            )}
          >
            {tab.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>

      {tabs.map((tab) => (
        <TabsPrimitive.Content
          key={tab.value}
          value={tab.value}
          className="mt-4 focus-visible:outline-none"
        >
          {tab.content}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
};

Tabs.displayName = 'Tabs';
