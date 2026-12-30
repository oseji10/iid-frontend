'use client'

// React Imports
import type { CSSProperties } from 'react'

// Third-party Imports
import styled from '@emotion/styled'

// Config Imports
import themeConfig from '@/configs/themeConfig'

type LogoTextProps = {
  color?: CSSProperties['color']
}

const LogoMark = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  inline-size: 32px;
  block-size: 32px;
  border-radius: 7px;
  background-color: var(--mui-palette-primary-main);
  color: #fff;
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.02em;
`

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
      <LogoMark aria-hidden>IID</LogoMark>
      <LogoText color={color} className={textClassName}>{themeConfig.templateName}</LogoText>
    </div>
  )
}

export default Logo
