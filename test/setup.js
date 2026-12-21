import { vi } from 'vitest'

// Vitest serves from /, the site from /ritam-portfolio/. The code reads the root when it loads, so it is set first.
vi.stubEnv('BASE_URL', '/ritam-portfolio/')
