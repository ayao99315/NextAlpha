import React from 'react';
import Image from 'next/image';

export function Footer() {
  return (
    <footer className="flex items-center justify-end px-4 py-4 md:px-6">
      <small className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <span>Copyright © {new Date().getFullYear()}</span>
        <Image
          src="/brands/logo.svg"
          alt="NextAlpha Logo"
          width={67}
          height={16}
          className="dark:invert" // Invert logo color in dark mode for visibility
        />
        <span>Team Inc.</span>
      </small>
    </footer>
  );
}
