// import { PLAYBACK_RATE_LEVELS } from '#/views/home/constants/player';

const PLAYBACK_RATE_LEVELS = [3, 2, 1.5, 1, 0.5]

/**
 * XGPlayer 默认Props配置
 */
export const defaultXGPlayerProps = {
  width: '100%',
  height: '100%',
  autoplay: true,
  isLive: false,
  muted: true,
  poster: '',
  class: '',
  showChunkButtons: false,
  title: '',
  cssFullscreen: false,
  download: false,
  enableContextmenu: false,
  playbackRate: () => PLAYBACK_RATE_LEVELS,
  tags: () => [],
  style: () => ({}),
  urls: () => [],
}
