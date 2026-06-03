import { ref, onMounted, onUnmounted, readonly } from 'vue'

export function useResponsive() {
  const isMobile = ref(false)
  const isTablet = ref(false)
  const isDesktop = ref(false)
  const windowWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1200)
  
  const updateWindowSize = () => {
    const width = window.innerWidth
    windowWidth.value = width
    isMobile.value = width < 768
    isTablet.value = width >= 768 && width < 1024
    isDesktop.value = width >= 1024
  }
  
  onMounted(() => {
    updateWindowSize()
    window.addEventListener('resize', updateWindowSize)
  })
  
  onUnmounted(() => {
    window.removeEventListener('resize', updateWindowSize)
  })
  
  return {
    isMobile: readonly(isMobile),
    isTablet: readonly(isTablet),
    isDesktop: readonly(isDesktop),
    windowWidth: readonly(windowWidth)
  }
}

export function useDeviceInfo() {
  const isWechat = ref(false)
  const isIOS = ref(false)
  const isAndroid = ref(false)
  
  onMounted(() => {
    const ua = navigator.userAgent.toLowerCase()
    isWechat.value = ua.includes('micromessenger')
    isIOS.value = /iphone|ipad|ipod/.test(ua)
    isAndroid.value = /android/.test(ua)
  })
  
  return {
    isWechat: readonly(isWechat),
    isIOS: readonly(isIOS),
    isAndroid: readonly(isAndroid)
  }
}
