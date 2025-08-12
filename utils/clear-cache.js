// 清除缓存工具
// 用于开发测试时重置应用状态

const clearAllCache = () => {
  try {
    // 清除所有本地存储
    wx.clearStorageSync()
    
    console.log('所有缓存已清除')
    
    wx.showToast({
      title: '缓存已清除',
      icon: 'success',
      duration: 2000
    })
    
    // 延迟重启应用
    setTimeout(() => {
      wx.reLaunch({
        url: '/pages/welcome/welcome'
      })
    }, 2000)
    
  } catch (error) {
    console.error('清除缓存失败:', error)
    wx.showToast({
      title: '清除缓存失败',
      icon: 'none'
    })
  }
}

const clearSpecificCache = (keys = []) => {
  try {
    keys.forEach(key => {
      wx.removeStorageSync(key)
    })
    
    console.log('指定缓存已清除:', keys)
    
    wx.showToast({
      title: '缓存已清除',
      icon: 'success'
    })
    
  } catch (error) {
    console.error('清除指定缓存失败:', error)
    wx.showToast({
      title: '清除缓存失败',
      icon: 'none'
    })
  }
}

// 重置首次启动状态
const resetFirstLaunch = () => {
  try {
    wx.removeStorageSync('isFirstLaunch')
    console.log('首次启动状态已重置')
    
    wx.showToast({
      title: '首次启动状态已重置',
      icon: 'success'
    })
    
  } catch (error) {
    console.error('重置首次启动状态失败:', error)
  }
}

module.exports = {
  clearAllCache,
  clearSpecificCache,
  resetFirstLaunch
}