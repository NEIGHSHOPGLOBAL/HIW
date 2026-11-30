/**
 * Prefixed public identifiers (ast_/job_/des_/prj_) — stable, non-guessable, URL-safe.
 */

import { v4 as uuidv4 } from 'uuid';

export const newId = (prefix) => `${prefix}_${uuidv4().replace(/-/g, '')}`;

export default newId;
