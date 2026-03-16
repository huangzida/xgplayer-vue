<script setup lang="ts">
import type { ProgressDot, XGPlayerInstance, XGPlayerProps } from './types'

import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

import Player, { Events } from 'xgplayer'

import { defaultXGPlayerProps } from './config'
import ChunkInfoPlugin from './plugins/ChunkInfoPlugin'
import NextChunkPlugin from './plugins/NextChunkPlugin'
import PrevChunkPlugin from './plugins/PrevChunkPlugin'
import TitlePlugin from './plugins/TitlePlugin'
import { wsToHttp } from './utils'

import 'xgplayer/dist/index.min.css'

/**
 * XGPlayer 组件 - 基于西瓜播放器的视频播放器封装
 *
 * 支持多片段视频播放、插件扩展等功能
 */

// Props 定义
const props = withDefaults(defineProps<XGPlayerProps>(), defaultXGPlayerProps)
const emit = defineEmits<{
  ended: []
}>()

// 播放器容器引用
const playerRef = ref<HTMLDivElement>()
// 播放器实例引用
const playerInstanceRef = ref<any>(null)
// 当前播放片段索引（内部状态）
const currentIndex = ref(0)
// 存储每个片段的实际时长
const chunkDurations = ref<number[]>([])
const resumeAfterSourceChange = ref(false)

/**
 * 设置播放器事件监听器
 */
function handlePlayerEvents(playerInstance: any) {
  // 监听播放器加载元数据事件，获取视频时长
  playerInstance.on(Events.LOADED_METADATA, () => {
    const duration = playerInstance.duration
    if (duration && duration > 0) {
      // 存储当前片段的时长
      chunkDurations.value[currentIndex.value] = duration
      // 重新添加标签到播放器
      addTags(currentIndex.value)
    }
    if (resumeAfterSourceChange.value) {
      resumeAfterSourceChange.value = false
      playerInstance.play()
    }
  })

  // 监听播放结束事件
  playerInstance.on(Events.ENDED, () => {
    // 如果有多个片段且当前不是最后一个，自动播放下一个
    if (props.urls && props.urls.length > 1) {
      const nextIndex = currentIndex.value + 1
      if (nextIndex < props.urls.length) {
        resumeAfterSourceChange.value = true
        currentIndex.value = nextIndex
        return
      }
    }

    // 播放结束
    emit('ended')
  })

  // 监听自定义事件：上一个片段
  playerInstance.on('prevChunk', () => {
    if (props.urls && props.urls.length > 1) {
      const newIndex = Math.max(0, currentIndex.value - 1)
      if (newIndex !== currentIndex.value) {
        currentIndex.value = newIndex
      }
    }
  })

  // 监听自定义事件：下一个片段
  playerInstance.on('nextChunk', () => {
    if (props.urls && props.urls.length > 1) {
      const newIndex = Math.min(props.urls.length - 1, currentIndex.value + 1)
      if (newIndex !== currentIndex.value) {
        currentIndex.value = newIndex
      }
    }
  })

  // 监听播放器重新播放事件
  playerInstance.on(Events.REPLAY, () => {
    currentIndex.value = 0
  })

  // 监听播放器错误事件
  playerInstance.on(Events.ERROR, (err: any) => {
    console.error('XGPlayer 错误:', err)
  })

  // 监听播放器销毁事件
  playerInstance.on(Events.DESTROY, () => {
  })
}

async function addTags(currentChunkIndex: number = 0) {
  try {
    // 检查播放器是否有 progressPreview 插件
    const progressPreviewPlugin
      = playerInstanceRef.value.getPlugin?.('progressPreview')
    if (!progressPreviewPlugin) {
      console.warn('XGPlayer: progressPreview plugin not found')
      return
    }

    // 清空现有标签 - 删除所有现有的 dots
    const existingDots = progressPreviewPlugin._dotsList || []
    existingDots.forEach((dot: ProgressDot) => {
      if (dot.id) {
        progressPreviewPlugin.deleteDot(dot.id)
      }
    })

    // 如果没有标签数据，直接返回
    if (!props.tags || props.tags.length === 0) {
      return
    }

    // 如果是单文件模式，直接使用原始标签
    if (!props.urls || props.urls.length <= 1) {
      props.tags.forEach((tag: ProgressDot) => {
        const dotConfig = {
          ...tag,
          style: {
            background: '#ff4d4f',
          },
        }
        progressPreviewPlugin.createDot(dotConfig)
      })
      return
    }

    // 多片段模式：计算当前片段的累积时长
    let accumulatedDuration = 0
    for (let i = 0; i < currentChunkIndex; i++) {
      // 使用实际存储的片段时长，如果没有则使用默认值
      accumulatedDuration += chunkDurations.value[i] || 60
    }

    const currentChunkStartTime = accumulatedDuration
    const currentChunkDuration = chunkDurations.value[currentChunkIndex] || 60
    const currentChunkEndTime = accumulatedDuration + currentChunkDuration

    // 过滤出属于当前片段的标签（标签时间点在当前片段的时间范围内）
    const currentChunkTags = props.tags.filter((tag: any) => {
      return (
        tag.timePoint >= currentChunkStartTime
        && tag.timePoint < currentChunkEndTime
      )
    })

    // 为当前片段的标签创建打点
    currentChunkTags.forEach((tag: any) => {
      const relativeTime = tag.timePoint - currentChunkStartTime // 计算相对时间
      const dotConfig = {
        id: String(tag.id), // 必需: 唯一标识符
        time: Math.max(0, relativeTime), // 必需: 时间点(秒)，确保不小于0
        text: tag.content, // 可选: 鼠标悬停时显示的文本
        duration: 1, // 可选: 标记持续时间(秒)，默认 1
        color: '#ff4d4f', // 可选: 显示颜色
        width: 6, // 必需: 标记宽度(px)
        height: 6, // 必需: 标记高度(px)
        style: {
          background: '#ff4d4f',
        },
      }
      progressPreviewPlugin.createDot(dotConfig)
    })
  }
  catch (error) {
    console.error('XGPlayer: Failed to apply tags:', error)
  }
}

function updateChunkInfo(newIndex: number) {
  // 更新片段信息插件
  const chunkInfoPlugin = playerInstanceRef.value.getPlugin('chunkInfoPlugin')
  if (chunkInfoPlugin) {
    chunkInfoPlugin.updateInfo(props.urls, newIndex)
  }
}

/**
 * 创建播放器实例
 */
async function createPlayer() {
  // 销毁现有的播放器实例
  if (playerInstanceRef.value) {
    playerInstanceRef.value.destroy()
    playerInstanceRef.value = null
  }

  // 等待 DOM 更新
  await nextTick()

  // 如果容器不存在，则不创建播放器
  if (!playerRef.value)
    return

  // 检查播放模式：单文件或多文件
  const isMultiFileMode = props.urls && props.urls.length > 0
  const isSingleFileMode = props.url && !isMultiFileMode

  // 初始化片段时长数组
  if (isMultiFileMode) {
    chunkDurations.value = Array.from({ length: props.urls.length }, () => 0)
  }

  // 如果没有有效的播放源，则不创建播放器
  if (!isSingleFileMode && !isMultiFileMode) {
    console.error('XGPlayer: No valid URL or URLs provided')
    return
  }

  // 获取当前播放的URL
  const currentUrl = isSingleFileMode
    ? props.url
    : props.urls![currentIndex.value]

  // 检查 URL 是否有效
  if (!currentUrl) {
    console.error('XGPlayer: Invalid URL provided')
    return
  }

  const url = wsToHttp(currentUrl) as string
  try {
    // 创建新的播放器实例
    // 开启最高级别调试 || 链接加?xgplayerdebugger=1
    // Player.debugger = 3;
    const playerInstance = new Player({
      ...props,
      el: playerRef.value,
      url,
      plugins: [
        ...(props.plugins || []),
        ...(props.title ? [TitlePlugin] : []),
        ...(props.showChunkButtons && isMultiFileMode
          ? [PrevChunkPlugin, NextChunkPlugin]
          : []),
        ...(isMultiFileMode && props.urls!.length > 1 ? [ChunkInfoPlugin] : []),
      ],
      // plugins: [Mp4Plugin], // 使用 MP4 插件增强解码能力
      // mp4Plugin: {
      //   closeDowngrade: false, // 允许降级到原生播放
      // },
    })

    playerInstanceRef.value = playerInstance

    updateChunkInfo(currentIndex.value)
    // 设置事件监听器
    handlePlayerEvents(playerInstance)
  }
  catch (error) {
    console.error('XGPlayer 初始化失败:', error)
  }
}

/**
 * 销毁播放器
 */
function destroyPlayer() {
  if (playerInstanceRef.value) {
    playerInstanceRef.value.destroy()
    playerInstanceRef.value = null
  }
}

// 监听 URL 变化，重新创建播放器
watch([() => props.url, () => props.urls], () => {
  // 重置当前索引
  currentIndex.value = 0

  const hasValidSource
    = (props.url && props.url.trim() !== '')
      || (props.urls && props.urls.length > 0)

  if (hasValidSource) {
    createPlayer()
  }
  else {
    destroyPlayer()
  }
})

// 监听title变化，更新插件
watch(
  () => props.title,
  (newTitle) => {
    if (playerInstanceRef.value) {
      const titlePlugin = playerInstanceRef.value.getPlugin('titlePlugin')
      if (titlePlugin) {
        titlePlugin.updateTitle(newTitle)
      }
    }
  },
)

// 监听currentIndex变化，切换播放源
watch(
  () => currentIndex.value,
  (newIndex) => {
    if (playerInstanceRef.value && props.urls && props.urls[newIndex]) {
      const shouldResume
        = resumeAfterSourceChange.value || !playerInstanceRef.value.paused
      resumeAfterSourceChange.value = shouldResume
      playerInstanceRef.value.src = props.urls[newIndex]
      // 更新片段信息插件
      updateChunkInfo(newIndex)
    }
  },
)

// 组件挂载时初始化播放器
onMounted(() => {
  const hasValidSource
    = (props.url && props.url.trim() !== '')
      || (props.urls && props.urls.length > 0)

  if (hasValidSource) {
    createPlayer()
  }
})

// 组件卸载时清理播放器资源
onUnmounted(() => {
  destroyPlayer()
})

/**
 * 暴露播放器方法给父组件
 */
const getPlayer = (): any => playerInstanceRef.value

// 暴露方法给父组件
defineExpose<XGPlayerInstance>({
  getPlayer,
})
</script>

<template>
  <div class="xg-player-wrapper">
    <div
      ref="playerRef"
      class="xg-player"
      :class="props.class"
      :style="props.style"
    />
  </div>
</template>

<style lang="scss" scoped>
@use './index.scss';
</style>
