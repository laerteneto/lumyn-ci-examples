// Not a test: `tsc --noEmit` reads this file to check the types that @lumyn/playwright ships.
import { metaFromAnnotations } from '@lumyn/playwright';

export const meta = metaFromAnnotations([{ type: 'severity', description: 'critical' }]);
// @ts-expect-error a severity is one of blocker, critical, normal, minor and trivial
export const wrong: boolean = meta.severity === 'nonsense';
