import * as React from 'react'

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline'

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  default: { background: '#111827', color: '#ffffff', border: '1px solid transparent' },
  secondary: { background: '#f3f4f6', color: '#374151', border: '1px solid transparent' },
  destructive: { background: '#ef4444', color: '#ffffff', border: '1px solid transparent' },
  outline: { background: 'transparent', color: '#374151', border: '1px solid #d1d5db' },
}

export function Badge({
  variant = 'default',
  children,
  style,
  className: _className,
  ...props
}: React.ComponentProps<'span'> & { variant?: BadgeVariant }) {
  return (
    <span
      data-slot="badge"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '6px',
        padding: '2px 8px',
        fontSize: '11px',
        fontWeight: 500,
        whiteSpace: 'nowrap',
        lineHeight: '1.4',
        ...variantStyles[variant],
        ...style,
      }}
      {...props}
    >
      {children}
    </span>
  )
}
