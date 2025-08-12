// pages/interview-start/interview-start.js
const app = getApp()

Page({
  data: {
    // 录音相关
    isRecording: false,
    recordTime: 0,
    recordTimeText: '00:00',
    recordText: '',
    hasRecordPermission: false,
    
    // AI助手对话
    isTyping: false,
    currentMessage: '',
    fullMessage: '太好了，接下来我们将开始采访，请放松心情，尽管畅所欲言，哪怕有时候您说的不清楚也没关系，我都会认真听，就算说着说着忘了也不用担心，我能明白您的意思。现在我想先了解一下回忆录是准备来写谁呢？是写您自己还是写家人或朋友？',
    showStartButton: false,
    
    // 采访状态
    interviewStarted: false,
    waitingForResponse: false,
    showRecordControls: false,
    
    // 对话历史
    conversationHistory: [],
    
    // 采访数据
    interviewData: [],
    currentContext: '', // 当前采访上下文
    
    // 照片相关
    showPhotoSection: false,
    selectedImages: [],
    maxImageCount: 6,
    
    // 智能问题库
    questionTemplates: {
      initial: [
        '现在我想先了解一下回忆录是准备来写谁呢？是写您自己还是写家人或朋友？',
        '请告诉我，这本回忆录主要是为了记录谁的故事呢？'
      ],
      personal: [
        '请先介绍一下您的姓名和出生年月好吗？',
        '您是在哪里出生的呢？',
        '您的童年是在哪里度过的？',
        '能跟我说说您最难忘的童年回忆吗？',
        '您的求学经历是怎样的？',
        '您的第一份工作是什么？当时是什么感受？',
        '您是如何遇到您的伴侣的？',
        '您有什么想对后代说的话吗？'
      ],
      family: [
        '请介绍一下您要记录的这位家人的基本信息',
        '您和他/她是什么关系？',
        '在您心中，他/她是一个什么样的人？',
        '有什么关于他/她的故事特别想要记录下来吗？',
        '他/她对您的人生有什么重要影响？'
      ],
      friend: [
        '请介绍一下您要记录的这位朋友',
        '您们是怎么认识的？',
        '在您心中，他/她是一个什么样的人？',
        '有什么关于你们友谊的故事想要分享吗？'
      ]
    }
  },

  onLoad(options) {
    console.log('采访开始页面加载')
    this.initPage()
  },

  onReady() {
    console.log('采访开始页面渲染完成')
    this.checkRecordPermission()
    // 延迟开始AI对话
    setTimeout(() => {
      this.startAIConversation()
    }, 1000)
  },

  onShow() {
    console.log('采访开始页面显示')
  },

  onHide() {
    console.log('采访开始页面隐藏')
    this.stopRecording()
    this.stopTyping()
  },

  onUnload() {
    console.log('采访开始页面卸载')
    this.stopRecording()
    this.stopTyping()
  },

  // 初始化页面
  initPage() {
    // 设置页面标题
    wx.setNavigationBarTitle({
      title: '开始采访'
    })
    
    // 初始化对话历史
    this.setData({
      conversationHistory: []
    })
  },

  // 开始AI对话
  startAIConversation() {
    const welcomeMessage = '太好了，接下来我们将开始采访，请放松心情，尽管畅所欲言，哪怕有时候您说的不清楚也没关系，我都会认真听，就算说着说着忘了也不用担心，我能明白您的意思。现在我想先了解一下回忆录是准备来写谁呢？是写您自己还是写家人或朋友？'
    
    this.typeMessage(welcomeMessage, () => {
      this.setData({
        showStartButton: true
      })
    })
  },

  // 打字机效果
  typeMessage(message, callback) {
    this.setData({
      isTyping: true,
      currentMessage: ''
    })

    let index = 0
    const typeWriter = () => {
      if (index < message.length) {
        this.setData({
          currentMessage: message.substring(0, index + 1)
        })
        index++
        this.typingTimer = setTimeout(typeWriter, 50) // 打字速度
      } else {
        this.setData({
          isTyping: false
        })
        if (callback) callback()
      }
    }

    typeWriter()
  },

  // 停止打字
  stopTyping() {
    if (this.typingTimer) {
      clearTimeout(this.typingTimer)
      this.typingTimer = null
    }
  },

  // 检查录音权限
  checkRecordPermission() {
    wx.getSetting({
      success: (res) => {
        const recordAuth = res.authSetting['scope.record']
        if (recordAuth === true) {
          this.setData({ hasRecordPermission: true })
          console.log('录音权限已授权')
        } else {
          this.setData({ hasRecordPermission: false })
          console.log('录音权限未授权')
          this.requestRecordPermission()
        }
      },
      fail: (error) => {
        console.error('获取权限设置失败:', error)
        // 如果是测试环境或appid问题，允许继续使用
        if (error.errMsg && error.errMsg.includes('appid missing')) {
          console.log('检测到测试环境，跳过权限检查')
          this.setData({ hasRecordPermission: true })
        }
      }
    })
  },

  // 请求录音权限
  requestRecordPermission() {
    wx.authorize({
      scope: 'scope.record',
      success: () => {
        this.setData({ hasRecordPermission: true })
        wx.showToast({
          title: '录音权限获取成功',
          icon: 'success'
        })
      },
      fail: (error) => {
        console.error('录音权限授权失败:', error)
        // 如果是测试环境或appid问题，允许继续使用
        if (error.errMsg && error.errMsg.includes('appid missing')) {
          console.log('检测到测试环境，跳过权限申请')
          this.setData({ hasRecordPermission: true })
          wx.showToast({
            title: '测试环境已启用',
            icon: 'success'
          })
        } else {
          wx.showModal({
            title: '需要录音权限',
            content: '为了使用语音转文字功能，需要您授权录音权限',
            confirmText: '去设置',
            success: (res) => {
              if (res.confirm) {
                wx.openSetting()
              }
            }
          })
        }
      }
    })
  },

  // 开始说话按钮
  startSpeaking() {
    if (!this.data.hasRecordPermission) {
      this.requestRecordPermission()
      return
    }

    this.setData({
      interviewStarted: true,
      showRecordControls: true,
      waitingForResponse: true
    })

    this.startRecording()
  },

  // 开始录音
  startRecording() {
    this.setData({ 
      isRecording: true,
      recordTime: 0,
      recordTimeText: '00:00',
      recordText: ''
    })

    // 开始录音
    wx.startRecord({
      success: (res) => {
        console.log('录音成功', res)
        // 这里可以调用语音转文字API
        this.processRecordResult(res.tempFilePath)
      },
      fail: (error) => {
        console.error('录音失败', error)
        this.setData({ 
          isRecording: false,
          showRecordControls: false 
        })
        wx.showToast({
          title: '录音失败',
          icon: 'none'
        })
      }
    })

    // 开始计时
    this.startTimer()
  },

  // 停止录音
  stopRecording() {
    if (!this.data.isRecording) return

    this.setData({ isRecording: false })
    
    wx.stopRecord({
      success: (res) => {
        console.log('停止录音成功', res)
      },
      fail: (error) => {
        console.error('停止录音失败', error)
      }
    })

    this.stopTimer()
  },

  // 取消录音
  cancelRecording() {
    if (this.data.isRecording) {
      this.stopRecording()
    }
    
    this.setData({
      showRecordControls: false,
      waitingForResponse: false,
      recordText: '',
      showStartButton: true
    })
  },

  // 结束录音
  finishRecording() {
    if (this.data.isRecording) {
      this.stopRecording()
    }
    
    // 处理录音结果
    if (this.data.recordText) {
      // 处理用户回答并生成下一个问题
      this.processUserResponse(this.data.recordText)
    }
    
    this.setData({
      showRecordControls: false,
      waitingForResponse: false,
      showStartButton: false
    })
  },

  // 继续录音
  continueRecording() {
    this.startRecording()
  },

  // 开始计时
  startTimer() {
    this.timer = setInterval(() => {
      const newTime = this.data.recordTime + 1
      this.setData({
        recordTime: newTime,
        recordTimeText: this.formatTime(newTime)
      })
    }, 1000)
  },

  // 停止计时
  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  },

  // 处理录音结果
  processRecordResult(filePath) {
    // 这里应该调用语音转文字API
    // 暂时使用模拟数据
    const mockText = '我想为我自己写一本回忆录'
    
    this.setData({
      recordText: mockText
    })
  },

  // 处理用户回答
  processUserResponse(userAnswer) {
    // 添加到对话历史
    const newHistory = [...this.data.conversationHistory]
    newHistory.push({
      type: 'user',
      content: userAnswer,
      timestamp: new Date().getTime()
    })

    // 保存采访数据
    const interviewItem = {
      question: this.data.currentMessage,
      answer: userAnswer,
      timestamp: new Date().getTime()
    }
    this.data.interviewData.push(interviewItem)

    // 分析回答并生成下一个问题
    const nextQuestion = this.generateNextQuestion(userAnswer)
    
    newHistory.push({
      type: 'ai',
      content: nextQuestion,
      timestamp: new Date().getTime()
    })

    this.setData({
      conversationHistory: newHistory,
      recordText: ''
    })

    // 显示AI的下一个问题
    setTimeout(() => {
      this.typeMessage(nextQuestion, () => {
        this.setData({
          showStartButton: true
        })
      })
    }, 1000)
  },

  // 智能生成下一个问题
  generateNextQuestion(userAnswer) {
    const answer = userAnswer.toLowerCase()
    
    // 分析用户回答，确定采访方向
    if (answer.includes('自己') || answer.includes('我')) {
      this.setData({ currentContext: 'personal' })
      return this.getRandomQuestion('personal')
    } else if (answer.includes('家人') || answer.includes('父亲') || answer.includes('母亲') || answer.includes('爷爷') || answer.includes('奶奶')) {
      this.setData({ currentContext: 'family' })
      return this.getRandomQuestion('family')
    } else if (answer.includes('朋友') || answer.includes('同事')) {
      this.setData({ currentContext: 'friend' })
      return this.getRandomQuestion('friend')
    } else {
      // 如果已经有上下文，继续该类型的问题
      if (this.data.currentContext) {
        return this.getRandomQuestion(this.data.currentContext)
      } else {
        // 默认个人采访
        this.setData({ currentContext: 'personal' })
        return this.getRandomQuestion('personal')
      }
    }
  },

  // 获取随机问题
  getRandomQuestion(category) {
    const questions = this.data.questionTemplates[category]
    if (!questions || questions.length === 0) {
      return '请继续分享您的故事...'
    }
    
    // 避免重复问题
    const usedQuestions = this.data.interviewData.map(item => item.question)
    const availableQuestions = questions.filter(q => !usedQuestions.includes(q))
    
    if (availableQuestions.length === 0) {
      return '还有什么想要分享的吗？'
    }
    
    const randomIndex = Math.floor(Math.random() * availableQuestions.length)
    return availableQuestions[randomIndex]
  },

  // 完成采访
  finishInterview() {
    wx.showModal({
      title: '采访完成',
      content: '恭喜您完成了采访！是否要保存并生成回忆录？',
      confirmText: '保存',
      success: (res) => {
        if (res.confirm) {
          this.saveInterview()
        }
      }
    })
  },

  // 保存采访
  saveInterview() {
    // 保存到本地存储或数据库
    wx.setStorageSync('interviewData', this.data.interviewData)
    wx.setStorageSync('conversationHistory', this.data.conversationHistory)
    
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    })

    // 跳转到回忆录页面
    setTimeout(() => {
      wx.navigateTo({
        url: '/pages/memoir/memoir'
      })
    }, 1500)
  },

  // 格式化时间
  formatTime(seconds) {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  },

  // 显示/隐藏照片选择区域
  togglePhotoSection() {
    this.setData({
      showPhotoSection: !this.data.showPhotoSection
    })
  },

  // 照片选择变化
  onImageChange(e) {
    const imageList = e.detail.imageList
    this.setData({
      selectedImages: imageList
    })
    
    // 如果有照片，可以询问相关问题
    if (imageList.length > 0) {
      this.generatePhotoRelatedQuestion(imageList)
    }
  },

  // 根据照片生成相关问题
  generatePhotoRelatedQuestion(imageList) {
    const photoQuestions = [
      '这张照片是在什么时候拍的？能跟我说说当时的情况吗？',
      '看到这张照片，您想起了什么特别的回忆？',
      '这张照片里的人对您来说有什么特殊的意义吗？',
      '能描述一下拍摄这张照片时的心情吗？',
      '这张照片背后有什么有趣的故事吗？'
    ]
    
    const randomQuestion = photoQuestions[Math.floor(Math.random() * photoQuestions.length)]
    
    // 延迟显示照片相关问题
    setTimeout(() => {
      this.typeMessage(randomQuestion, () => {
        this.setData({
          showStartButton: true
        })
      })
    }, 1000)
  },

  // 保存带照片的采访数据
  saveInterviewWithPhotos() {
    const interviewData = {
      ...this.data.interviewData,
      photos: this.data.selectedImages,
      timestamp: new Date().getTime()
    }
    
    // 保存到本地存储
    wx.setStorageSync('interviewData', interviewData)
    wx.setStorageSync('conversationHistory', this.data.conversationHistory)
    
    return interviewData
  }
})