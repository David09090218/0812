// 工具函数集合

// 格式化时间
const formatTime = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()

  return `${[year, month, day].map(formatNumber).join('/')} ${[hour, minute, second].map(formatNumber).join(':')}`
}

// 格式化日期
const formatDate = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()

  return `${[year, month, day].map(formatNumber).join('-')}`
}

// 补零
const formatNumber = n => {
  n = n.toString()
  return n[1] ? n : `0${n}`
}

// 生成唯一ID
const generateId = () => {
  return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
}

// 防抖函数
const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// 节流函数
const throttle = (func, limit) => {
  let inThrottle
  return function() {
    const args = arguments
    const context = this
    if (!inThrottle) {
      func.apply(context, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// 显示加载提示
const showLoading = (title = '加载中...') => {
  wx.showLoading({
    title: title,
    mask: true
  })
}

// 隐藏加载提示
const hideLoading = () => {
  wx.hideLoading()
}

// 显示成功提示
const showSuccess = (title = '操作成功') => {
  wx.showToast({
    title: title,
    icon: 'success',
    duration: 2000
  })
}

// 显示错误提示
const showError = (title = '操作失败') => {
  wx.showToast({
    title: title,
    icon: 'error',
    duration: 2000
  })
}

// 显示普通提示
const showToast = (title, duration = 2000) => {
  wx.showToast({
    title: title,
    icon: 'none',
    duration: duration
  })
}

// 确认对话框
const showConfirm = (content, title = '提示') => {
  return new Promise((resolve) => {
    wx.showModal({
      title: title,
      content: content,
      success: (res) => {
        resolve(res.confirm)
      },
      fail: () => {
        resolve(false)
      }
    })
  })
}

// 检查网络状态
const checkNetwork = () => {
  return new Promise((resolve) => {
    wx.getNetworkType({
      success: (res) => {
        resolve(res.networkType !== 'none')
      },
      fail: () => {
        resolve(false)
      }
    })
  })
}

// 获取系统信息
const getSystemInfo = () => {
  return new Promise((resolve) => {
    wx.getSystemInfo({
      success: (res) => {
        resolve(res)
      },
      fail: () => {
        resolve(null)
      }
    })
  })
}

// 检查录音权限
const checkRecordAuth = () => {
  return new Promise((resolve) => {
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.record'] === undefined) {
          // 未授权，需要申请
          resolve('not_determined')
        } else if (res.authSetting['scope.record']) {
          // 已授权
          resolve('authorized')
        } else {
          // 已拒绝
          resolve('denied')
        }
      },
      fail: () => {
        resolve('error')
      }
    })
  })
}

// 申请录音权限
const requestRecordAuth = () => {
  return new Promise((resolve) => {
    wx.authorize({
      scope: 'scope.record',
      success: () => {
        resolve(true)
      },
      fail: () => {
        resolve(false)
      }
    })
  })
}

// 打开设置页面
const openSetting = () => {
  return new Promise((resolve) => {
    wx.openSetting({
      success: (res) => {
        resolve(res.authSetting['scope.record'] || false)
      },
      fail: () => {
        resolve(false)
      }
    })
  })
}

// 存储数据
const setStorage = (key, data) => {
  try {
    wx.setStorageSync(key, data)
    return true
  } catch (error) {
    console.error('存储数据失败:', error)
    return false
  }
}

// 获取数据
const getStorage = (key, defaultValue = null) => {
  try {
    const data = wx.getStorageSync(key)
    return data || defaultValue
  } catch (error) {
    console.error('获取数据失败:', error)
    return defaultValue
  }
}

// 删除数据
const removeStorage = (key) => {
  try {
    wx.removeStorageSync(key)
    return true
  } catch (error) {
    console.error('删除数据失败:', error)
    return false
  }
}

// 页面跳转
const navigateTo = (url, params = {}) => {
  let fullUrl = url
  if (Object.keys(params).length > 0) {
    const queryString = Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&')
    fullUrl += `?${queryString}`
  }
  
  wx.navigateTo({
    url: fullUrl,
    fail: (error) => {
      console.error('页面跳转失败:', error)
    }
  })
}

// 页面重定向
const redirectTo = (url, params = {}) => {
  let fullUrl = url
  if (Object.keys(params).length > 0) {
    const queryString = Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&')
    fullUrl += `?${queryString}`
  }
  
  wx.redirectTo({
    url: fullUrl,
    fail: (error) => {
      console.error('页面重定向失败:', error)
    }
  })
}

// 切换Tab页面
const switchTab = (url) => {
  wx.switchTab({
    url: url,
    fail: (error) => {
      console.error('切换Tab失败:', error)
    }
  })
}

// 返回上一页
const navigateBack = (delta = 1) => {
  wx.navigateBack({
    delta: delta,
    fail: (error) => {
      console.error('返回失败:', error)
    }
  })
}

// 统计事件
const trackEvent = (eventName, params = {}) => {
  try {
    // 这里可以接入第三方统计SDK
    console.log('统计事件:', eventName, params)
    
    // 简单的本地统计
    const events = getStorage('app_events', [])
    events.push({
      name: eventName,
      params: params,
      timestamp: new Date().toISOString()
    })
    
    // 只保留最近1000条记录
    if (events.length > 1000) {
      events.splice(0, events.length - 1000)
    }
    
    setStorage('app_events', events)
  } catch (error) {
    console.error('统计事件失败:', error)
  }
}

module.exports = {
  formatTime,
  formatDate,
  formatNumber,
  generateId,
  debounce,
  throttle,
  showLoading,
  hideLoading,
  showSuccess,
  showError,
  showToast,
  showConfirm,
  checkNetwork,
  getSystemInfo,
  checkRecordAuth,
  requestRecordAuth,
  openSetting,
  setStorage,
  getStorage,
  removeStorage,
  navigateTo,
  redirectTo,
  switchTab,
  navigateBack,
  trackEvent
}