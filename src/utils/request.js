import axios from 'axios'
import { ElMessage } from 'element-plus'

const request = axios.create({
  //baseURL: 'http://localhost:5001/api',
  baseURL: process.env.VUE_APP_API_BASE_URL, 
  timeout: 10000
})

// 请求拦截器
request.interceptors.request.use(
  config => {
    // 优先从 URL 获取 token (实现免登)，其次从 localStorage 拿
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1] || window.location.search);
    const token = urlParams.get('token') || localStorage.getItem('rc_token');
    const uname = urlParams.get('uname') || localStorage.getItem('rc_uname');
    const uid = urlParams.get('uid') || localStorage.getItem('rc_uid');

    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('rc_token', token);
    }
    if (uname) {
      localStorage.setItem('rc_uname', decodeURIComponent(uname));
    }
    if (uid) {
      localStorage.setItem('rc_uid', uid);
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
)

// 响应拦截器
request.interceptors.response.use(
  response => {
    const res = response.data;
    if (res.code !== 0 && res.msg) {
      ElMessage.error(res.msg || 'Error');
    }
    return res;
  },
  error => {
    ElMessage.error(error.message || '网络连接失败');
    return Promise.reject(error);
  }
)

export default request
