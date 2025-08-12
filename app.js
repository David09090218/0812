// app.js
App({
  globalData: {
    userInfo: null,
    currentMemoir: null,
    interviewProgress: 0,
    systemInfo: null
  },

  onLaunch() {
    console.log('美忆小程序启动')
    this.initDatabase()
    this.getSystemInfo()
    this.checkFirstLaunch()
  },

  onShow() {
    console.log('美忆小程序显示')
  },

  onHide() {
    console.log('美忆小程序隐藏')
    this.saveUserData()
  },

  // 初始化本地数据库
  initDatabase() {
    try {
      // 初始化用户数据
      const userData = wx.getStorageSync('userData')
      if (!userData) {
        const defaultUserData = {
          userId: this.generateUserId(),
          createTime: new Date().getTime(),
          memoirs: [],
          notes: [],
          settings: {
            fontSize: 'large',
            voiceSpeed: 'normal',
            theme: 'warm'
          }
        }
        wx.setStorageSync('userData', defaultUserData)
        this.globalData.userInfo = defaultUserData
      } else {
        this.globalData.userInfo = userData
      }

      // 初始化应用统计数据
      const appStats = wx.getStorageSync('appStats')
      if (!appStats) {
        const defaultStats = {
          launchCount: 1,
          totalUsageTime: 0,
          lastLaunchTime: new Date().getTime()
        }
        wx.setStorageSync('appStats', defaultStats)
      } else {
        appStats.launchCount += 1
        appStats.lastLaunchTime = new Date().getTime()
        wx.setStorageSync('appStats', appStats)
      }

    } catch (error) {
      console.error('数据库初始化失败:', error)
      wx.showToast({
        title: '数据初始化失败',
        icon: 'none'
      })
    }
  },

  // 获取系统信息
  getSystemInfo() {
    // 使用新的API替代废弃的wx.getSystemInfo
    Promise.all([
      this.getSystemSetting(),
      this.getDeviceInfo(),
      this.getWindowInfo(),
      this.getAppBaseInfo()
    ]).then(([systemSetting, deviceInfo, windowInfo, appBaseInfo]) => {
      const systemInfo = {
        ...systemSetting,
        ...deviceInfo,
        ...windowInfo,
        ...appBaseInfo
      }
      this.globalData.systemInfo = systemInfo
      console.log('系统信息:', systemInfo)
    }).catch((error) => {
      console.error('获取系统信息失败:', error)
    })
  },

  // 获取系统设置
  getSystemSetting() {
    return new Promise((resolve, reject) => {
      wx.getSystemSetting({
        success: resolve,
        fail: reject
      })
    })
  },

  // 获取设备信息
  getDeviceInfo() {
    return new Promise((resolve, reject) => {
      wx.getDeviceInfo({
        success: resolve,
        fail: reject
      })
    })
  },

  // 获取窗口信息
  getWindowInfo() {
    return new Promise((resolve, reject) => {
      wx.getWindowInfo({
        success: resolve,
        fail: reject
      })
    })
  },

  // 获取应用基础信息
  getAppBaseInfo() {
    return new Promise((resolve, reject) => {
      wx.getAppBaseInfo({
        success: resolve,
        fail: reject
      })
    })
  },

  // 检查是否首次启动
  checkFirstLaunch() {
    const isFirstLaunch = wx.getStorageSync('isFirstLaunch')
    if (!isFirstLaunch) {
      wx.setStorageSync('isFirstLaunch', false)
      // 首次启动的欢迎逻辑 - 已禁用
      // this.showWelcomeGuide()
    }
  },

  // 显示欢迎引导 - 已禁用
  showWelcomeGuide() {
    // 欢迎弹窗已被禁用
    console.log('欢迎弹窗已被禁用')
  },

  // 生成用户ID
  generateUserId() {
    return 'user_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 9)
  },

  // 保存用户数据
  saveUserData() {
    try {
      if (this.globalData.userInfo) {
        wx.setStorageSync('userData', this.globalData.userInfo)
      }
    } catch (error) {
      console.error('保存用户数据失败:', error)
    }
  },

  // 获取用户数据
  getUserData() {
    return this.globalData.userInfo
  },

  // 更新用户数据
  updateUserData(newData) {
    this.globalData.userInfo = { ...this.globalData.userInfo, ...newData }
    this.saveUserData()
  },

  // 添加回忆录
  addMemoir(memoir) {
    if (!this.globalData.userInfo.memoirs) {
      this.globalData.userInfo.memoirs = []
    }
    memoir.id = 'memoir_' + new Date().getTime()
    memoir.createTime = new Date().getTime()
    this.globalData.userInfo.memoirs.push(memoir)
    this.saveUserData()
    return memoir.id
  },

  // 添加随记
  addNote(note) {
    if (!this.globalData.userInfo.notes) {
      this.globalData.userInfo.notes = []
    }
    note.id = 'note_' + new Date().getTime()
    note.createTime = new Date().getTime()
    this.globalData.userInfo.notes.push(note)
    this.saveUserData()
    return note.id
  },

  // 统计页面访问
  trackPageView(pageName) {
    try {
      const pageStats = wx.getStorageSync('pageStats') || {}
      if (!pageStats[pageName]) {
        pageStats[pageName] = { count: 0, lastVisit: 0 }
      }
      pageStats[pageName].count += 1
      pageStats[pageName].lastVisit = new Date().getTime()
      wx.setStorageSync('pageStats', pageStats)
    } catch (error) {
      console.error('页面统计失败:', error)
    }
  }
})
