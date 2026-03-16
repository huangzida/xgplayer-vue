<script setup lang="ts">
import { XGPlayer } from 'xgplayer-vue3'

const testUrl = 'https://media.w3.org/2010/05/sintel/trailer.mp4'
const testPoster = 'https://media.w3.org/2010/05/sintel/poster.png'

const playerConfig = {
  // url: testUrl,
  title: '测试视频',
  urls: [testUrl, testUrl],
  poster: testPoster,
  autoplay: false,
  showChunkButtons: true,
  width: '100%',
  height: '100%',
}
</script>

<template>
  <div style="height: 100vh; width: 100%">
    <XGPlayer v-bind="playerConfig" />
  </div>
</template>
