import type { ReactNode } from 'react';

interface PrivateLayoutProps {
  children: ReactNode;
  modal: ReactNode;
}

// The @modal slot lives next to /notes so the intercepting route
// and the route it intercepts share the same layout scope.
export default function PrivateLayout({ children, modal }: PrivateLayoutProps) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
