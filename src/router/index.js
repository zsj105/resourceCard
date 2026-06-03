import { createRouter, createWebHashHistory } from 'vue-router'
import axios from 'axios'
import request from '../utils/request'
import { ElMessage, ElLoading } from 'element-plus'

const routes = [
  {
    path: '/',
    component: () => import('../layout/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'QualityCardHome',
        component: () => import('../views/qualitycard_index.vue'),
        meta: { title: '品控卡', icon: 'Collection' }
      },
      {
        path: 'initiate',
        name: 'Initiate',
        component: () => import('../views/index.vue'),
        meta: { title: '发起招聘', icon: 'Histogram' }
      },
      {
        path: 'allocate',
        name: 'Allocate',
        component: () => import('../views/allocate_view.vue'),
        meta: { title: '分配', icon: 'Promotion' }
      },
      {
        path: 'apply',
        name: 'Apply',
        component: () => import('../views/apply.vue'),
        meta: { title: '发起招聘表单', hidden: true }
      },
      {
        path: 'newcomer',
        name: 'Newcomer',
        component: () => import('../views/newcomer.vue'),
        meta: { title: '新人跟踪', icon: 'User' }
      },
      {
        path: 'queue',
        name: 'Queue',
        component: () => import('../views/queue.vue'),
        meta: { title: '招聘队列', icon: 'List' }
      },
      // 品控卡路由
      {
        path: 'qualitycard',
        name: 'QualityCardHome',
        component: () => import('../views/qualitycard_index.vue'),
        meta: { title: '品控卡', icon: 'Badge' }
      },
      {
        path: 'qualitycard/allocate',
        name: 'QualityCardAllocate',
        component: () => import('../views/qualitycard_allocate.vue'),
        meta: { title: '品控卡分配', icon: 'Promotion' }
      },
      {
        path: 'qualitycard/apply',
        name: 'QualityCardApply',
        component: () => import('../views/qualitycard_apply.vue'),
        meta: { title: '发起申请', hidden: true }
      },
      {
        path: 'qualitycard/records',
        name: 'QualityCardRecords',
        component: () => import('../views/qualitycard_records.vue'),
        meta: { title: '申请处理', icon: 'Document' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const urlParams = new URLSearchParams(window.location.hash.includes('?') ? window.location.hash.split('?')[1] : window.location.search)
  const code = urlParams.get('code')
  const state = urlParams.get('state')
  const token = urlParams.get('token')
  const uid = urlParams.get('uid')
  const uname = urlParams.get('uname')
  const did = urlParams.get('did')
  
  let test_user = null
  // 仅在本地开发环境下允许使用 test_user 进行调试登录
  if (process.env.NODE_ENV === 'development') {
    test_user = urlParams.get('test_user')
  }

  // 如果 URL 中有 token（从后端重定向过来的），直接存储并跳转
  if (token) {
    localStorage.setItem('rc_token', token)
    if (uid) localStorage.setItem('rc_uid', uid)
    if (uname) localStorage.setItem('rc_uname', decodeURIComponent(uname))
    if (did) localStorage.setItem('rc_did', did)
    
    // 将 state 映射到实际的路由路径
    const stateToPath = {
      'recruitment': '/apply',
      'detail': '/queue',
      'newcomer': '/newcomer',
      'allocate': '/allocate',
      'qualitycard': '/qualitycard'
    }
    // 优先从 URL hash 中提取路径（后端正向跳转时 path 已在 hash 中）
    const hashPath = window.location.hash.split('?')[0].replace('#', '') || ''
    const target = (state ? stateToPath[state] : null) || hashPath || '/'
    
    const cleanUrl = window.location.origin + window.location.pathname + window.location.hash.split('?')[0]
    window.history.replaceState({}, '', cleanUrl)
    next({ path: target, replace: true })
    return
  }

  // 如果 URL 强制带了身份验证参数（code），走登录流程并覆盖旧缓存
  if (code || test_user) {
    const loading = ElLoading.service({ lock: true, text: '正在验证身份...' })
    try {
      const params = new URLSearchParams()
      if (code) params.set('code', code)
      if (state) params.set('state', state)
      if (test_user) params.set('test_user', test_user)

      const response = await axios.get('/api/Auth/LoginByCode', {
        params,
        maxRedirects: 0,
        validateStatus: s => s >= 200 && s < 400
      })

      if (response.status === 302) {
        // 302：让浏览器原生跳转处理重定向
        window.location.href = `/api/Auth/LoginByCode?${params.toString()}`
        return
      }

      const res = response.data
      if (res.code === 0 && res.data) {
        localStorage.setItem('rc_token', res.data.token)
        localStorage.setItem('rc_uid', res.data.uid)
        localStorage.setItem('rc_uname', decodeURIComponent(res.data.uname))
        if (res.data.did) {
          localStorage.setItem('rc_did', res.data.did)
        }
        
        const target = res.data.targetPath ? `/${res.data.targetPath}` : '/'
        
        const url = new URL(window.location.href)
        url.searchParams.delete('code')
        url.searchParams.delete('state')
        url.searchParams.delete('test_user')
        if (window.location.hash.includes('?')) {
           window.location.hash = window.location.hash.split('?')[0]
        }
        
        const cleanUrl = window.location.origin + window.location.pathname + window.location.hash.split('?')[0];
        window.history.replaceState({}, '', cleanUrl);

        next({ path: target, replace: true });
      } else {
        ElMessage.error(res.msg || '身份验证失败')
        next(false)
      }
    } catch (err) {
      console.error(err)
      ElMessage.error('身份验证服务异常')
      next(false)
    } finally {
      loading.close()
    }
  } else {
    const cachedToken = localStorage.getItem('rc_token')
    if (cachedToken) {
      next()
    } else {
      ElMessage.error('缺少身份认证信息，请在企业微信工作台中打开该应用')
      next(false)
    }
  }
})

export default router
