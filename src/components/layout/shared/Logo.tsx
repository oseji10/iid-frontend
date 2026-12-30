'use client'

// React Imports
import type { CSSProperties } from 'react'

// Third-party Imports
import styled from '@emotion/styled'

// Config Imports
import themeConfig from '../../../configs/themeConfig'

// Component Imports
import LogoMark from './LogoMark'

type LogoTextProps = {
  color?: CSSProperties['color']
}

const LogoText = styled.span<LogoTextProps>`
  color: ${({ color }) => color ?? 'var(--mui-palette-text-primary)'};
  font-size: 0.8125rem;
  line-height: 1.25;
  font-weight: 600;
  letter-spacing: -0.01em;
`

type LogoProps = {
  color?: CSSProperties['color']
  textClassName?: string
}

const Logo = ({ color, textClassName }: LogoProps) => {
  return (
    <div className='flex items-center gap-2.5'>
      <LogoMark width={36} height={36} className='shrink-0' />
      <LogoText color={color} className={textClassName}>{themeConfig.templateName}</LogoText>
    </div>
  )
}

export default Logo
