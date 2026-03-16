import type { CSSProperties } from 'vue'

/**
 * 进度条预览图配置
 */
export interface ThumbnailConfig {
  /** 雪碧图url列表 */
  urls: string[]
  /** 预览图总帧数 */
  pic_num: number
  /** 每张雪碧图包含的预览图行数 */
  row: number
  /** 每张雪碧图包含的预览图列数 */
  col: number
  /** 预览图每一帧的高度（单位：px） */
  height: number
  /** 预览图每一帧的宽度（单位：px） */
  width: number
}

/**
 * 进度条故事点配置
 */
export interface ProgressDot {
  /** 唯一标识，用于删除的时候索引 */
  id: number | string
  /** 显示的时间点，单位秒 */
  time: number
  /** hover的时候展示文案 */
  text?: string
  /** 显示时间跨度，单位秒 */
  duration?: number
  /** 自定义样式 */
  style?: CSSProperties
}

/**
 * FLV 播放器特有配置选项
 */
export interface FlvConfig {
  /** 允许当前时间点之前的缓存时长，时间点小于该值的缓存将被清除（秒） */
  bufferBehind?: number
  /** 目标延迟（秒），弃用，推荐使用targetLatency */
  preloadTime?: number
  /** 目标延迟（秒） */
  targetLatency?: number
  /** 最大跳洞距离（秒） */
  maxJumpDistance?: number
  /** 网络错误的最大重试次数 */
  retryCount?: number
  /** 每次重试操作之间的时间(毫秒) */
  retryDelay?: number
  /** 加载 flv 流的最大等待时间(毫秒) */
  loadTimeout?: number
  /** window.fetch 方法的参数 */
  fetchOptions?: RequestInit
  /** 请求两次下发数据间隔最大等待时间，超过会直接断流（毫秒） */
  maxReaderInterval?: number
  /** 流分析时长，超过这个时间将丢弃还未接收到的音频流或视频流（毫秒） */
  analyzeDuration?: number
  /** [直播] 最大延迟，超过该延迟会直接 seek 到 targetLatency 位置（秒） */
  maxLatency?: number
  /** [直播] 当暂停停止播放时，多长时间终止拉流以节省流量（秒） */
  disconnectTime?: number
}

/**
 * 播放器公共样式配置
 */
export interface CommonStyle {
  /** 进度条颜色 */
  progressColor?: string
  /** 已播放部分进度条底色 */
  playedColor?: string
  /** 已缓存进度条底色 */
  cachedColor?: string
  /** 滑块样式 */
  sliderBtnStyle?: CSSProperties
  /** 音量控制条颜色 */
  volumeColor?: string
}

/**
 * XGPlayer 核心事件名称
 */
export type XGPlayerCoreEvent
  = | 'core.bufferappend'
    | 'core.keyframe'
    | 'core.largeavgap'
    | 'core.loadcomplete'
    | 'core.loadresponseheaders'
    | 'core.loadretry'
    | 'core.loadstart'
    | 'core.lowdecode'
    | 'core.metadataparsed'
    | 'core.remuxMetadata'
    | 'core.seiparsed'
    | 'core.streamException'
    | 'core.ttfb'

export interface XGPlayerProps {
  width?: string | number
  height?: string | number
  autoplay?: boolean
  isLive?: boolean
  muted?: boolean
  poster?: string
  class?: string
  showChunkButtons?: boolean
  title?: string
  cssFullscreen?: boolean
  download?: boolean
  enableContextmenu?: boolean
  playbackRate?: number[]
  tags?: ProgressDot[]
  style?: CSSProperties
  urls?: string[]
  url?: string
  plugins?: any[]
  // Add other props as needed
}

export type XGPlayerInstance = any // TODO: refine type from xgplayer
