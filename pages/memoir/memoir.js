// pages/memoir/memoir.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    memoirs: [],
    hasInterviewData: false,
    interviewData: [],
    conversationHistory: [],
    selectedImages: [],
    showPhotoGallery: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.loadMemoirs()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.loadMemoirs()
  },

  // 加载回忆录列表
  loadMemoirs() {
    const app = getApp()
    const database = require('../../utils/database.js')
    
    if (app.globalData.userInfo && app.globalData.userInfo.id) {
      const memoirs = database.getMemoirs(app.globalData.userInfo.id)
      this.setData({
        memoirs: memoirs
      })
    }
    
    // 同时加载采访数据（包含照片）
    this.loadInterviewData()
  },

  // 加载采访数据
  loadInterviewData() {
    try {
      const interviewData = wx.getStorageSync('interviewData')
      const conversationHistory = wx.getStorageSync('conversationHistory')
      
      if (interviewData || conversationHistory) {
        this.setData({
          hasInterviewData: true,
          interviewData: interviewData || [],
          conversationHistory: conversationHistory || [],
          selectedImages: (interviewData && interviewData.photos) || []
        })
      }
    } catch (error) {
       console.error('加载采访数据失败:', error)
     }
   },

   // 切换照片画廊显示
   togglePhotoGallery() {
     this.setData({
       showPhotoGallery: !this.data.showPhotoGallery
     })
   },

   // 预览图片
   previewImage(e) {
     const current = e.currentTarget.dataset.src
     const urls = this.data.selectedImages.map(img => img.path || img.url)
     
     wx.previewImage({
       current: current,
       urls: urls
     })
   },

   // 生成带照片的回忆录
   generateMemoirWithPhotos() {
     const { conversationHistory, selectedImages } = this.data
     
     if (!conversationHistory || conversationHistory.length === 0) {
       wx.showToast({
         title: '暂无采访内容',
         icon: 'none'
       })
       return
     }

     // 这里可以调用AI服务生成包含照片描述的回忆录
     wx.showToast({
       title: '正在生成回忆录...',
       icon: 'loading'
     })

     // 模拟生成过程
     setTimeout(() => {
       wx.showToast({
         title: '回忆录生成完成',
         icon: 'success'
       })
       
       // 可以跳转到生成的回忆录页面
       // wx.navigateTo({
       //   url: '/pages/memoir-detail/memoir-detail'
       // })
     }, 2000)
   },

  // 返回上一页
  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        // 如果没有上一页，则跳转到首页
        wx.redirectTo({
          url: '/pages/welcome/welcome'
        })
      }
    })
  },

  // 开始采访
  startInterview() {
    const app = getApp()
    app.trackEvent('start_interview_from_memoir', {
      source: 'memoir_page'
    })
    
    wx.navigateTo({
      url: '/pages/interview-prepare/interview-prepare'
    })
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    this.loadMemoirs()
    wx.stopPullDownRefresh()
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '美忆 - 记录美好回忆',
      path: '/pages/welcome/welcome',
      imageUrl: '/images/logo.svg'
    }
  }
})