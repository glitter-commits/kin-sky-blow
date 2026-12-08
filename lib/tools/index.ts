import { compat } from './compat';
import { foundations } from './foundations';
import { harmonics } from './harmonics';
import { lotTools } from './lots';
import { numbers } from './numbers';
import { points } from './points';
import { timing } from './timing';
import type { ToolImpl } from './types';

export const IMPLEMENTATIONS: Record<string, ToolImpl> = {
  ...foundations,
  ...timing,
  ...compat,
  ...points,
  ...lotTools,
  ...harmonics,
  ...numbers,
};

export type { Block, Input, Result, Row, ToolImpl, Values, WheelData } from './types';
