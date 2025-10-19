import Image from 'next/image'
import { cn } from '@/lib/utils'

type LogoProps = {
  className?: string
  width?: number
  height?: number
  alt?: string
}

// Global logo: renders the brand SVG from public/brands/logo.svg
// Note: This component does not render a Link; wrap it with <Link> where navigation is needed.
export const Logo = ({ className, width = 90, height = 90, alt = 'NextAlpha' }: LogoProps) => {
  return (
    <Image
      src="/brands/logo.svg"
      alt={alt}
      width={width}
      height={height}
      className={cn('dark:invert', className)}
      priority={false}
    />
  )
}
