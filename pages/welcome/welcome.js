// pages/welcome/welcome.js
const app = getApp()
const clearCache = require('../../utils/clear-cache.js')

Page({
  data: {
    showShare: false,
    loading: false,
    userStats: null,
    systemInfo: null,
    animationDelay: 0
  },

  onLoad(options) {
    console.log('欢迎页面加载', options)
    this.initPage()
    this.loadUserStats()
    this.trackPageView()
  },

  onShow() {
    console.log('欢迎页面显示')
    this.refreshUserStats()
    this.checkSystemInfo()
  },

  onReady() {
    console.log('欢迎页面渲染完成')
    this.startAnimations()
  },

  onHide() {
    console.log('欢迎页面隐藏')
    this.hideShareMenu()
  },

  onUnload() {
    console.log('欢迎页面卸载')
  },

  // 初始化页面
  initPage() {
    try {
      // 获取系统信息
      const systemInfo = app.globalData.systemInfo
      if (systemInfo) {
        this.setData({ systemInfo })
        this.adaptToSystem(systemInfo)
      }

      // 设置页面标题
      wx.setNavigationBarTitle({
        title: '美忆 - 让回忆成为传家宝'
      })

    } catch (error) {
      console.error('页面初始化失败:', error)
      this.showError('页面初始化失败')
    }
  },

  // 加载用户统计数据
  loadUserStats() {
    try {
      const userData = app.getUserData()
      const appStats = wx.getStorageSync('appStats')
      
      if (userData && appStats) {
        const userStats = {
          launchCount: appStats.launchCount || 0,
          memoirCount: userData.memoirs ? userData.memoirs.length : 0,
          noteCount: userData.notes ? userData.notes.length : 0,
          totalUsageTime: this.formatUsageTime(appStats.totalUsageTime || 0)
        }
        
        this.setData({ userStats })
        console.log('用户统计数据:', userStats)
      }
    } catch (error) {
      console.error('加载用户统计失败:', error)
    }
  },

  // 刷新用户统计
  refreshUserStats() {
    this.loadUserStats()
  },

  // 检查系统信息
  checkSystemInfo() {
    if (!this.data.systemInfo) {
      wx.getSystemInfo({
        success: (res) => {
          this.setData({ systemInfo: res })
          this.adaptToSystem(res)
        }
      })
    }
  },

  // 适配系统
  adaptToSystem(systemInfo) {
    // 根据系统信息调整界面
    if (systemInfo.platform === 'ios') {
      // iOS特殊处理
      console.log('iOS系统适配')
    } else if (systemInfo.platform === 'android') {
      // Android特殊处理
      console.log('Android系统适配')
    }

    // 适配屏幕尺寸
    if (systemInfo.screenWidth < 375) {
      // 小屏幕适配
      console.log('小屏幕适配')
    }
  },

  // 开始动画
  startAnimations() {
    // 延迟显示动画，创造更好的用户体验
    setTimeout(() => {
      this.setData({
        animationDelay: 100
      })
    }, 300)
  },

  // 显示分享菜单
  showShareMenu() {
    this.setData({ showShare: true })
    this.trackEvent('show_share_menu')
  },

  // 隐藏分享菜单
  hideShareMenu() {
    this.setData({ showShare: false })
  },

  // 退出应用
  exitApp() {
    wx.showModal({
      title: '确认退出',
      content: '您确定要退出美忆吗？',
      confirmText: '退出',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.trackEvent('exit_app')
          // 保存数据
          app.saveUserData()
          // 退出小程序
          wx.exitMiniProgram()
        }
      }
    })
  },

  // 添加到我的小程序
  addToMiniProgram() {
    wx.showToast({
      title: '请在右上角菜单中添加',
      icon: 'none',
      duration: 2000
    })
    this.hideShareMenu()
    this.trackEvent('add_to_miniprogram')
  },

  // 添加到桌面
  addToDesktop() {
    wx.showToast({
      title: '请在浏览器中添加到桌面',
      icon: 'none',
      duration: 2000
    })
    this.hideShareMenu()
    this.trackEvent('add_to_desktop')
  },

  // 转发给朋友
  shareToFriend() {
    wx.showShareMenu({
      withShareTicket: true,
      success: () => {
        wx.showToast({
          title: '请点击右上角分享',
          icon: 'none'
        })
      }
    })
    this.hideShareMenu()
    this.trackEvent('share_to_friend')
  },

  // 分享到朋友圈
  shareToMoments() {
    wx.showToast({
      title: '请使用右上角分享功能',
      icon: 'none',
      duration: 2000
    })
    this.hideShareMenu()
    this.trackEvent('share_to_moments')
  },

  // 开启回忆之旅
  startJourney() {
    this.setData({ loading: true })
    this.trackEvent('start_journey')

    // 检查录音权限
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.record'] === false) {
          // 用户之前拒绝了录音权限
          this.showRecordPermissionGuide()
        } else {
          // 直接跳转到采访准备页面
          this.navigateToInterview()
        }
      },
      fail: () => {
        this.navigateToInterview()
      },
      complete: () => {
        this.setData({ loading: false })
      }
    })
  },

  // 显示录音权限引导
  showRecordPermissionGuide() {
    wx.showModal({
      title: '需要录音权限',
      content: '为了更好地为您服务，美忆需要使用录音功能来帮助您口述转文字。请在设置中开启录音权限。',
      confirmText: '去设置',
      cancelText: '稍后',
      success: (res) => {
        if (res.confirm) {
          wx.openSetting({
            success: (settingRes) => {
              if (settingRes.authSetting['scope.record']) {
                this.navigateToInterview()
              }
            }
          })
        }
      }
    })
  },

  // 跳转到采访准备页面
  navigateToInterview() {
    wx.navigateTo({
      url: '/pages/interview-prepare/interview-prepare',
      success: () => {
        console.log('跳转到采访准备页面成功')
      },
      fail: (error) => {
        console.error('跳转失败:', error)
        this.showError('页面跳转失败')
      }
    })
  },

  // 赠送家人
  giftToFamily() {
    this.trackEvent('gift_to_family')
    
    wx.showModal({
      title: '赠送家人',
      content: '您可以通过分享功能将美忆推荐给家人，一起创建美好的回忆录！',
      confirmText: '立即分享',
      cancelText: '稍后',
      success: (res) => {
        if (res.confirm) {
          this.shareToFriend()
        }
      }
    })
  },

  // 导航到回忆录页面
  goToMemoir() {
    const app = getApp()
    app.trackEvent('navigate_to_memoir', {
      source: 'welcome_page'
    })
    
    wx.navigateTo({
      url: '/pages/memoir/memoir'
    })
  },

  // 导航到随记页面
  goToNotes() {
    const app = getApp()
    app.trackEvent('navigate_to_notes', {
      source: 'welcome_page'
    })
    
    wx.navigateTo({
      url: '/pages/notes/notes'
    })
  },

  // 导航到个人中心
  goToProfile() {
    const app = getApp()
    app.trackEvent('navigate_to_profile', {
      source: 'welcome_page'
    })
    
    wx.navigateTo({
      url: '/pages/profile/profile'
    })
  },

  // 页面分享配置
  onShareAppMessage() {
    this.trackEvent('share_app_message')
    return {
      title: '美忆 - 让您的经历成为传家宝',
      desc: '您说我写，每天30分钟，30天成书！',
      path: '/pages/welcome/welcome',
      imageUrl: '/images/share-cover.jpg'
    }
  },

  // 分享到朋友圈
  onShareTimeline() {
    this.trackEvent('share_timeline')
    return {
      title: '美忆 - 让回忆成为传家宝',
      imageUrl: '/images/share-cover.jpg'
    }
  },

  // 格式化使用时间
  formatUsageTime(milliseconds) {
    const hours = Math.floor(milliseconds / (1000 * 60 * 60))
    const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60))
    
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`
    } else if (minutes > 0) {
      return `${minutes}分钟`
    } else {
      return '不到1分钟'
    }
  },

  // 显示错误信息
  showError(message) {
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    })
  },

  // 页面访问统计
  trackPageView() {
    app.trackPageView('welcome')
  },

  // 事件统计
  trackEvent(eventName, eventData = {}) {
    try {
      const eventLog = {
        event: eventName,
        data: eventData,
        timestamp: new Date().getTime(),
        page: 'welcome'
      }
      
      // 保存到本地统计
      const events = wx.getStorageSync('events') || []
      events.push(eventLog)
      
      // 只保留最近1000条记录
      if (events.length > 1000) {
        events.splice(0, events.length - 1000)
      }
      
      wx.setStorageSync('events', events)
      console.log('事件统计:', eventLog)
    } catch (error) {
      console.error('事件统计失败:', error)
    }
  },

  // 处理页面错误
  onError(error) {
    console.error('页面错误:', error)
    this.trackEvent('page_error', { error: error.message })
  },

  // 清除缓存（开发测试用）
  clearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '确定要清除所有缓存数据吗？这将重置应用到初始状态。',
      confirmText: '确定',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          clearCache.clearAllCache()
        }
      }
    })
  },

  // 长按Logo触发清除缓存
  onLogoLongPress() {
    this.clearCache()
  }
})