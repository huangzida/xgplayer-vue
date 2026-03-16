import { Plugin } from 'xgplayer'

export interface PrevChunkPluginConfig {
  position?: any
  index?: number
}

export default class PrevChunkPlugin extends Plugin {
  static override get defaultConfig(): PrevChunkPluginConfig {
    return {
      position: Plugin.POSITIONS.CONTROLS_LEFT,
      index: -1,
    }
  }

  static override get pluginName(): string {
    return 'prevChunkPlugin'
  }

  override afterCreate(): void {
    this.bind('click', this.handleClick)
  }

  override destroy(): void {
    super.destroy && super.destroy()
  }

  handleClick = (e: any): void => {
    e.preventDefault()
    e.stopPropagation()

    // 触发自定义事件，让Vue组件处理状态更新
    this.emit('prevChunk')
  }

  override render(): string {
    return `<div class="flex items-center justify-center w-8 h-[40px] rounded cursor-pointer text-white transition-colors" title="Prev Chunk">
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-skip-back-icon lucide-skip-back"><path d="M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"/><path d="M3 20V4"/></svg>
    </div>`
  }
}
