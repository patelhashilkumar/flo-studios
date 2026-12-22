import { MOTION_REELS } from '../data/motionReels'

const PHONE = '(max-width: 768px)'

// Smallest file first; the browser takes the first one it can play. AV1 is half the size of the
// others, and naming its exact codec lets browsers without it skip straight to the next line.
export default function VideoSources({ webm, mp4 }) {
  const reel = Object.values(MOTION_REELS).find((item) => item.mp4 === mp4)
  return (
    <>
      {reel && <source src={reel.webmMobile} type="video/webm" media={PHONE} />}
      {reel && <source src={reel.mp4Mobile} type="video/mp4" media={PHONE} />}
      {reel && <source src={reel.av1} type={'video/webm; codecs="av01.0.08M.08"'} />}
      {(webm || reel) && <source src={webm || reel.webm} type="video/webm" />}
      {mp4 && <source src={mp4} type="video/mp4" />}
    </>
  )
}
