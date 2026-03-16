import { Plugin } from 'xgplayer'

export interface NextChunkPluginConfig {
  position?: any
  index?: number
}

export default class NextChunkPlugin extends Plugin {
  static override get defaultConfig(): NextChunkPluginConfig {
    return {
      position: Plugin.POSITIONS.CONTROLS_LEFT,
      index: 1,
    }
  }

  static override get pluginName(): string {
    return 'nextChunkPlugin'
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
    this.emit('nextChunk')
  }

  override render(): string {
    return `<div class="flex items-center !ml-4 h-10 justify-center w-6 rounded cursor-pointer text-white transition-colors" title="Next Chunk">
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-skip-forward-icon lucide-skip-forward"><path d="M21 4v16"/><path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"/></svg>
    </div>`
  }
}
