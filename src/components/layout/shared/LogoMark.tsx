// React Imports
import type { SVGAttributes } from 'react'

// The letters I, I, D as two steel I-beams and a half gear.
// The same drawing is saved as files in public/images/brand.
const letters =
  'M6.4 18h12.6v5H15.2V41h3.8v5H6.4v-5h3.8V23H6.4zM20.9 18h12.6v5H29.7V41h3.8v5H20.9v-5h3.8V23H20.9zM35.4 18H40A14 14 0 0 1 45.11 18.97L47.16 15.92A17.6 17.6 0 0 1 50.35 17.76L48.73 21.06A14 14 0 0 1 50.94 23.27L54.24 21.65A17.6 17.6 0 0 1 56.08 24.84L53.03 26.89A14 14 0 0 1 53.84 29.91L57.5 30.16A17.6 17.6 0 0 1 57.5 33.84L53.84 34.09A14 14 0 0 1 53.03 37.11L56.08 39.16A17.6 17.6 0 0 1 54.24 42.35L50.94 40.73A14 14 0 0 1 48.73 42.94L50.35 46.24A17.6 17.6 0 0 1 47.16 48.08L45.11 45.03A14 14 0 0 1 40 46H35.4zM40.4 23.2V40.8A8.6 8.8 0 0 0 40.4 23.2z'

type Props = SVGAttributes<SVGElement> & {
  // Leave out the green tile and draw the letters in the current text colour
  plain?: boolean
}

const LogoMark = ({ plain, ...props }: Props) => (
  // <svg viewBox={plain ? '6 14 52 36' : '0 0 64 64'} aria-hidden {...props}>
  //   {!plain && <rect width='64' height='64' rx='14' fill='#0B6B45' />}
  //   <path fill={plain ? 'currentColor' : '#fff'} fillRule='evenodd' d={letters} />
  // </svg>
 <img
              src='/images/logo.png'
              alt='Coat of arms of Nigeria'
              width={64}
              height={64}
              className='shrink-0'
            />
)

export default LogoMark
