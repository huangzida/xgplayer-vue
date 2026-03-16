import { createApp } from 'vue'
import XGPlayerVue from 'xgplayer-vue3'
import App from './App.vue'
// import './style.css'

createApp(App)
  .use(XGPlayerVue)
  .mount('#app')
