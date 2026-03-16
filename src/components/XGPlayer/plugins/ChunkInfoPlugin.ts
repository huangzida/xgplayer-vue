import { Plugin } from 'xgplayer'

export interface ChunkInfoPluginConfig {
  position?: any
  index?: number
}

export default class ChunkInfoPlugin extends Plugin {
  static override get defaultConfig(): ChunkInfoPluginConfig {
    return {
      position: Plugin.POSITIONS.ROOT,
      index: 2,
    }
  }

  static override get pluginName(): string {
    return 'chunkInfoPlugin'
  }

  override afterCreate(): void {
    // 插件创建后可以进行一些初始化操作
  }

  override destroy(): void {
    super.destroy()
  }

  override render(): string {
    // 初始渲染时先隐藏，等待外部调用updateInfo
    return `<div class="xgplayer-chunk-info xgplayer-chunk-info-plugin" style="position: absolute; right: 16px; top: 16px; z-index: 20; background-color: rgba(0, 0, 0, 0.6); padding: 4px 12px; border-radius: 4px; font-size: 14px; color: white; pointer-events: none; display: none;"></div>`
  }

  updateInfo(urls: string[], currentIndex: number): void {
    // this.root 就是渲染的div元素
    if (!this.root) {
      console.warn('ChunkInfoPlugin: root element not available')
      return
    }

    if (!urls || urls.length <= 1) {
      this.root.style.display = 'none'
    }
    else {
      this.root.textContent = `${currentIndex + 1}/${urls.length}`
      this.root.style.display = 'block'
    }
  }
}
