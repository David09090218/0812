// pages/interview-prepare/interview-prepare.js
const app = getApp()

Page({
  data: {
    isTyping: true,
    typingText: '',
    welcomeMessage: '欢迎使用美忆 让人生更美好！我是您的写作助手，在聊天开始前，美忆需要申请使用您的手机话筒，帮助您口述转文字。',
    loading: false,
    loadingText: '正在准备...',
    permissionGranted: false
  },

  onLoad(options) {
    console.log('采访准备页面加载', options)
    this.initPage()
    this.startTypingAnimation()
  },

  onShow() {
    console.log('采访准备页面显示')
    this.checkRecordPermission()
  },

  onReady() {
    console.log('采访准备页面渲染完成')
  },

  onHide() {
    console.log('采访准备页面隐藏')
  },

  onUnload() {
    console.log('采访准备页面卸载')
  },

  // 初始化页面
  initPage() {
    // 设置页面标题
    wx.setNavigationBarTitle({
      title: '准备开始'
    })

    // 统计页面访问
    app.trackPageView('interview-prepare')
  },

  // 开始打字动画
  startTypingAnimation() {
    const message = this.data.welcomeMessage
    let index = 0
    
    const typeWriter = () => {
      if (index < message.length) {
        this.setData({
          typingText: message.substring(0, index + 1)
        })
        index++
        setTimeout(typeWriter, 80) // 打字速度
      } else {
        // 打字完成，显示完整消息
        setTimeout(() => {
          this.setData({
            isTyping: false
          })
        }, 1000)
      }
    }

    // 延迟开始打字动画
    setTimeout(typeWriter, 500)
  },

  // 检查录音权限
  checkRecordPermission() {
    wx.getSetting({
      success: (res) => {
        const recordAuth = res.authSetting['scope.record']
        if (recordAuth === true) {
          this.setData({ permissionGranted: true })
          console.log('录音权限已授权')
        } else if (recordAuth === false) {
          this.setData({ permissionGranted: false })
          console.log('录音权限被拒绝')
        } else {
          console.log('录音权限未设置')
        }
      },
      fail: (error) => {
        console.error('获取权限设置失败:', error)
        // 如果是测试环境或appid问题，允许继续使用
        if (error.errMsg && error.errMsg.includes('appid missing')) {
          console.log('检测到测试环境，跳过权限检查')
          this.setData({ permissionGranted: true })
        }
      }
    })
  },

  // 请求录音权限
  requestPermission() {
    this.setData({ 
      loading: true, 
      loadingText: '正在申请录音权限...' 
    })

    // 统计事件
    this.trackEvent('request_record_permission')

    wx.authorize({
      scope: 'scope.record',
      success: () => {
        console.log('录音权限授权成功')
        this.setData({ 
          permissionGranted: true,
          loadingText: '权限获取成功，正在跳转...'
        })
        
        // 延迟跳转，给用户反馈时间
        setTimeout(() => {
          this.navigateToInterview()
        }, 1500)
      },
      fail: (error) => {
        console.error('录音权限授权失败:', error)
        // 如果是测试环境或appid问题，允许继续使用
        if (error.errMsg && error.errMsg.includes('appid missing')) {
          console.log('检测到测试环境，跳过权限申请')
          this.setData({ 
            permissionGranted: true,
            loadingText: '测试环境，正在跳转...'
          })
          setTimeout(() => {
            this.navigateToInterview()
          }, 1500)
        } else {
          this.setData({ loading: false })
          this.showPermissionDeniedDialog()
        }
      }
    })
  },

  // 拒绝权限
  rejectPermission() {
    this.trackEvent('reject_record_permission')
    
    wx.showModal({
      title: '确认跳过',
      content: '不使用录音功能将无法体验语音转文字功能，您确定要跳过吗？',
      confirmText: '确定跳过',
      cancelText: '重新考虑',
      success: (res) => {
        if (res.confirm) {
          // 用户确认跳过，直接进入采访页面
          this.navigateToInterview()
        }
      }
    })
  },

  // 显示权限被拒绝对话框
  showPermissionDeniedDialog() {
    wx.showModal({
      title: '权限申请失败',
      content: '为了更好地为您服务，建议您开启录音权限。您可以在设置中手动开启，或者选择跳过此步骤。',
      confirmText: '去设置',
      cancelText: '跳过',
      success: (res) => {
        if (res.confirm) {
          // 打开设置页面
          wx.openSetting({
            success: (settingRes) => {
              if (settingRes.authSetting['scope.record']) {
                this.setData({ permissionGranted: true })
                wx.showToast({
                  title: '权限设置成功',
                  icon: 'success'
                })
                setTimeout(() => {
                  this.navigateToInterview()
                }, 1500)
              }
            }
          })
        } else {
          // 用户选择跳过
          this.navigateToInterview()
        }
      }
    })
  },

  // 跳转到采访开始页面
  navigateToInterview() {
    this.setData({ 
      loading: true, 
      loadingText: '正在进入采访...' 
    })

    wx.navigateTo({
      url: '/pages/interview-start/interview-start',
      success: () => {
        console.log('跳转到采访开始页面成功')
      },
      fail: (error) => {
        console.error('跳转失败:', error)
        this.setData({ loading: false })
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        })
      }
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    console.log('下拉刷新')
    this.checkRecordPermission()
    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  },

  // 事件统计
  trackEvent(eventName, eventData = {}) {
    try {
      const eventLog = {
        event: eventName,
        data: eventData,
        timestamp: new Date().getTime(),
        page: 'interview-prepare'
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

  // 页面分享配置
  onShareAppMessage() {
    this.trackEvent('share_app_message')
    return {
      title: '美忆 - 开始记录您的人生故事',
      desc: '智能语音转文字，轻松创作回忆录',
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
  }
})