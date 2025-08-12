// components/photo-picker/photo-picker.js
Component({
  options: {
    multipleSlots: true
  },

  properties: {
    // 最大选择数量
    maxCount: {
      type: Number,
      value: 9
    },
    // 是否显示删除按钮
    showDelete: {
      type: Boolean,
      value: true
    },
    // 已选择的图片列表
    imageList: {
      type: Array,
      value: []
    },
    // 是否禁用
    disabled: {
      type: Boolean,
      value: false
    }
  },

  data: {
    tempImageList: []
  },

  lifetimes: {
    attached() {
      this.setData({
        tempImageList: this.processImageList(this.properties.imageList)
      })
    }
  },

  observers: {
    'imageList': function(newVal) {
      this.setData({
        tempImageList: this.processImageList(newVal)
      })
    }
  },

  methods: {
    // 处理图片列表，添加格式化的大小信息
    processImageList(imageList) {
      return imageList.map(item => ({
        ...item,
        sizeText: item.size ? (item.size / 1024 / 1024).toFixed(1) + 'MB' : ''
      }))
    },
    // 选择图片
    chooseImage() {
      if (this.properties.disabled) return
      
      const remainCount = this.properties.maxCount - this.data.tempImageList.length
      if (remainCount <= 0) {
        wx.showToast({
          title: `最多只能选择${this.properties.maxCount}张图片`,
          icon: 'none'
        })
        return
      }

      wx.chooseMedia({
        count: remainCount,
        mediaType: ['image'],
        sourceType: ['album', 'camera'],
        maxDuration: 30,
        camera: 'back',
        success: (res) => {
          const tempFiles = res.tempFiles.map(file => ({
            url: file.tempFilePath,
            size: file.size,
            type: 'image',
            sizeText: file.size ? (file.size / 1024 / 1024).toFixed(1) + 'MB' : ''
          }))
          
          const newImageList = [...this.data.tempImageList, ...tempFiles]
          this.setData({
            tempImageList: newImageList
          })
          
          // 触发父组件事件
          this.triggerEvent('change', {
            imageList: newImageList
          })
        },
        fail: (err) => {
          console.error('选择图片失败:', err)
          wx.showToast({
            title: '选择图片失败',
            icon: 'none'
          })
        }
      })
    },

    // 预览图片
    previewImage(e) {
      const index = e.currentTarget.dataset.index
      const urls = this.data.tempImageList.map(item => item.url)
      
      wx.previewImage({
        current: urls[index],
        urls: urls
      })
    },

    // 删除图片
    deleteImage(e) {
      if (this.properties.disabled) return
      
      const index = e.currentTarget.dataset.index
      
      wx.showModal({
        title: '确认删除',
        content: '确定要删除这张图片吗？',
        success: (res) => {
          if (res.confirm) {
            const newImageList = [...this.data.tempImageList]
            newImageList.splice(index, 1)
            
            this.setData({
              tempImageList: newImageList
            })
            
            // 触发父组件事件
            this.triggerEvent('change', {
              imageList: newImageList
            })
          }
        }
      })
    },

    // 上传图片到服务器
    uploadImages() {
      return new Promise((resolve, reject) => {
        const uploadPromises = this.data.tempImageList.map(image => {
          return this.uploadSingleImage(image.url)
        })
        
        Promise.all(uploadPromises)
          .then(urls => {
            resolve(urls)
          })
          .catch(err => {
            reject(err)
          })
      })
    },

    // 上传单张图片
    uploadSingleImage(filePath) {
      return new Promise((resolve, reject) => {
        // 这里应该调用实际的上传API
        // 暂时返回本地路径
        setTimeout(() => {
          resolve(filePath)
        }, 100)
        
        // 实际上传代码示例：
        /*
        wx.uploadFile({
          url: 'https://your-api.com/upload',
          filePath: filePath,
          name: 'file',
          success: (res) => {
            const data = JSON.parse(res.data)
            resolve(data.url)
          },
          fail: (err) => {
            reject(err)
          }
        })
        */
      })
    }
  }
})