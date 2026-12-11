import type { SessionClaims } from './auth';

export type NavigationItem = { label: string; href: string; roles: SessionClaims['role'][] };
export const navigation: NavigationItem[] = [
  { label: 'Overview', href: '/dashboard', roles: ['ADMIN', 'TEACHER', 'ACCOUNTANT', 'STUDENT'] },
  { label: 'My profile', href: '/profile', roles: ['ADMIN', 'TEACHER', 'ACCOUNTANT', 'STUDENT'] },
  { label: 'Users', href: '/users', roles: ['ADMIN'] },
  { label: 'Staff', href: '/staff', roles: ['ADMIN'] },
];
export function navigationFor(role: SessionClaims['role']) {
  return navigation.filter((item) => item.roles.includes(role));
}
