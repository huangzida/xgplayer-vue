/**
 * 协议转换函数，支持将URL中的协议从一种转换为另一种
 * @param url 需要转换的URL字符串
 * @param sourceProtocol 源协议（如 'ws:', 'wss:'），默认为 'ws:'
 * @param targetProtocol 目标协议（如 'http:', 'https:'），默认为 'http:'
 * @param autoDetectSecure 是否自动检测安全协议，默认为 true
 * @returns 转换后的URL字符串
 */
export function convertProtocol(
  url: string,
  sourceProtocol: string = 'ws:',
  targetProtocol: string = 'http:',
  autoDetectSecure: boolean = true,
): string {
  if (!url || typeof url !== 'string') {
    return url
  }

  // 如果开启自动检测安全协议
  if (autoDetectSecure) {
    const isSecure = location.protocol === 'https:'

    // 自动处理 ws/wss 到 http/https 的转换
    if (sourceProtocol === 'ws:' && targetProtocol === 'http:') {
      if (url.startsWith('ws:')) {
        return url.replace('ws:', isSecure ? 'https:' : 'http:')
      }
      if (url.startsWith('wss:')) {
        return url.replace('wss:', 'https:')
      }
    }

    // 自动处理 http/https 到 ws/wss 的转换
    if (sourceProtocol === 'http:' && targetProtocol === 'ws:') {
      if (url.startsWith('http:')) {
        return url.replace('http:', isSecure ? 'wss:' : 'ws:')
      }
      if (url.startsWith('https:')) {
        return url.replace('https:', 'wss:')
      }
    }
  }

  // 通用协议替换
  if (url.startsWith(sourceProtocol)) {
    return url.replace(sourceProtocol, targetProtocol)
  }

  // 处理安全版本的协议（如 wss: -> ws:, https: -> http:）
  const secureSourceProtocol = sourceProtocol.replace(':', 's:')
  if (url.startsWith(secureSourceProtocol)) {
    const secureTargetProtocol = targetProtocol.replace(':', 's:')
    return url.replace(secureSourceProtocol, secureTargetProtocol)
  }

  return url
}

/**
 * WebSocket 协议转换为 HTTP 协议的便捷函数
 * @param wsUrl WebSocket URL
 * @returns HTTP URL
 */
export function wsToHttp(
  wsUrl: Array<{ src: string, type: string }> | string,
): Array<{ src: string, type: string }> | string {
  // 如果是数组，转换每个元素的 src
  if (Array.isArray(wsUrl)) {
    return wsUrl.map(item => ({
      ...item,
      src: convertProtocol(item.src, 'ws:', 'http:', true),
    }))
  }
  // 如果是字符串，直接转换
  return convertProtocol(wsUrl, 'ws:', 'http:', true)
}

/**
 * HTTP 协议转换为 WebSocket 协议的便捷函数
 * @param httpUrl HTTP URL
 * @returns WebSocket URL
 */
export function httpToWs(httpUrl: string): string {
  return convertProtocol(httpUrl, 'http:', 'ws:', true)
}
