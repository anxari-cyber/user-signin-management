import type { Role } from './auth';

type NavigationItem = {
  label: string;
  href: string;
  roles: readonly Role[];
};

export const navigation: readonly NavigationItem[] = [
  { label: 'Dashboard', href: '/dashboard', roles: ['ADMIN', 'TEACHER', 'ACCOUNTANT', 'STUDENT'] },
  { label: 'Courses', href: '/courses', roles: ['ADMIN', 'ACCOUNTANT', 'STUDENT'] },
  { label: 'Batches', href: '/batches', roles: ['ADMIN'] },
  { label: 'My batches', href: '/my-batches', roles: ['TEACHER'] },
];

export function navigationFor(role: Role) {
  return navigation.filter(item => item.roles.includes(role));
}
