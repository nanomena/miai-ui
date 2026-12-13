import type { Catalog } from './i18n.js';

export const uiLabels = {
  'en': {
    language: 'Language',
    themeNight: 'Switch to night colours',
    themeDay: 'Switch to day colours',
    backToHome: 'Back to home',
    connected: 'Connected to server',
    reconnecting: 'Disconnected — reconnecting…',
  },
  'zh-Hans': {
    language: '语言',
    themeNight: '换成夜间配色',
    themeDay: '换成日间配色',
    backToHome: '返回首页',
    connected: '已连接服务器',
    reconnecting: '连接中断，正在重连…',
  },
  'zh-Hant': {
    language: '語言',
    themeNight: '換成夜間配色',
    themeDay: '換成日間配色',
    backToHome: '返回首頁',
    connected: '已連線至伺服器',
    reconnecting: '連線中斷，正在重新連線…',
  },
  'ja': {
    language: '言語',
    themeNight: '夜の配色に切り替える',
    themeDay: '昼の配色に切り替える',
    backToHome: 'ホームに戻る',
    connected: 'サーバーに接続中',
    reconnecting: '切断されました。再接続中…',
  },
} satisfies Catalog<Record<string, string>>;
