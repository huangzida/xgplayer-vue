import type { App } from 'vue'
import XGPlayer from './components/XGPlayer/index.vue'
import './styles/index.css'

export { XGPlayer }

export default {
  install(app: App) {
    app.component('XGPlayer', XGPlayer)
  },
}
