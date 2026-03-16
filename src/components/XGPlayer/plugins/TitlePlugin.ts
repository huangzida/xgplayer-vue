import { Plugin } from 'xgplayer'

export default class TitlePlugin extends Plugin {
  static override get pluginName(): string {
    return 'titlePlugin'
  }

  private titleElement: HTMLElement | null = null

  override afterCreate(): void {
    this.initTitleElement()
  }

  override destroy(): void {
    if (this.titleElement) {
      this.titleElement.remove()
      this.titleElement = null
    }
    super.destroy()
  }

  override render(): string {
    const title = this.playerConfig.title || ''
    return `<div class="xgplayer-title xgplayer-title-plugin" style="position: absolute; left: 16px; top: 16px; z-index: 20; background-color: rgba(0, 0, 0, 0.6); padding: 4px 12px; border-radius: 4px; font-size: 16px; color: white; pointer-events: none; display: ${title ? 'block' : 'none'};">${title}</div>`
  }

  updateTitle(title: string): void {
    if (this.titleElement) {
      this.titleElement.textContent = title
      this.titleElement.style.display = title ? 'block' : 'none'
    }
  }

  private initTitleElement(): void {
    // 查找已渲染的元素
    this.titleElement = this.find('.xgplayer-title') as HTMLElement
    if (this.titleElement) {
      this.updateTitle(this.playerConfig.title || '')
    }
  }
}
