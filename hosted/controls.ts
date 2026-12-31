import type { ComponentProps, ComponentType } from 'react';

export type Controls = {
  Button: ComponentType<ComponentProps<'button'> & { pending?: boolean; pendingLabel?: string }>;
  Input: ComponentType<ComponentProps<'input'>>;
  Checkbox: ComponentType<Omit<ComponentProps<'input'>, 'type'>>;
};
