// 数据库工具类
class Database {
  constructor() {
    this.dbName = 'memoir_db';
    this.version = 1;
  }

  // 初始化数据库
  init() {
    try {
      // 创建用户表
      const userTable = wx.getStorageSync('user_table') || [];
      if (userTable.length === 0) {
        wx.setStorageSync('user_table', []);
      }

      // 创建回忆录表
      const memoirTable = wx.getStorageSync('memoir_table') || [];
      if (memoirTable.length === 0) {
        wx.setStorageSync('memoir_table', []);
      }

      // 创建随记表
      const notesTable = wx.getStorageSync('notes_table') || [];
      if (notesTable.length === 0) {
        wx.setStorageSync('notes_table', []);
      }

      // 创建采访记录表
      const interviewTable = wx.getStorageSync('interview_table') || [];
      if (interviewTable.length === 0) {
        wx.setStorageSync('interview_table', []);
      }

      console.log('数据库初始化成功');
      return true;
    } catch (error) {
      console.error('数据库初始化失败:', error);
      return false;
    }
  }

  // 保存用户信息
  saveUser(userData) {
    try {
      const users = wx.getStorageSync('user_table') || [];
      const existingIndex = users.findIndex(user => user.id === userData.id);
      
      if (existingIndex >= 0) {
        users[existingIndex] = { ...users[existingIndex], ...userData, updatedAt: new Date().toISOString() };
      } else {
        userData.createdAt = new Date().toISOString();
        userData.updatedAt = new Date().toISOString();
        users.push(userData);
      }
      
      wx.setStorageSync('user_table', users);
      return true;
    } catch (error) {
      console.error('保存用户信息失败:', error);
      return false;
    }
  }

  // 获取用户信息
  getUser(userId) {
    try {
      const users = wx.getStorageSync('user_table') || [];
      return users.find(user => user.id === userId) || null;
    } catch (error) {
      console.error('获取用户信息失败:', error);
      return null;
    }
  }

  // 保存回忆录
  saveMemoir(memoirData) {
    try {
      const memoirs = wx.getStorageSync('memoir_table') || [];
      memoirData.id = memoirData.id || this.generateId();
      memoirData.createdAt = memoirData.createdAt || new Date().toISOString();
      memoirData.updatedAt = new Date().toISOString();
      
      const existingIndex = memoirs.findIndex(memoir => memoir.id === memoirData.id);
      if (existingIndex >= 0) {
        memoirs[existingIndex] = memoirData;
      } else {
        memoirs.push(memoirData);
      }
      
      wx.setStorageSync('memoir_table', memoirs);
      return memoirData.id;
    } catch (error) {
      console.error('保存回忆录失败:', error);
      return null;
    }
  }

  // 获取回忆录列表
  getMemoirs(userId) {
    try {
      const memoirs = wx.getStorageSync('memoir_table') || [];
      return memoirs.filter(memoir => memoir.userId === userId);
    } catch (error) {
      console.error('获取回忆录列表失败:', error);
      return [];
    }
  }

  // 保存随记
  saveNote(noteData) {
    try {
      const notes = wx.getStorageSync('notes_table') || [];
      noteData.id = noteData.id || this.generateId();
      noteData.createdAt = noteData.createdAt || new Date().toISOString();
      noteData.updatedAt = new Date().toISOString();
      
      const existingIndex = notes.findIndex(note => note.id === noteData.id);
      if (existingIndex >= 0) {
        notes[existingIndex] = noteData;
      } else {
        notes.push(noteData);
      }
      
      wx.setStorageSync('notes_table', notes);
      return noteData.id;
    } catch (error) {
      console.error('保存随记失败:', error);
      return null;
    }
  }

  // 获取随记列表
  getNotes(userId) {
    try {
      const notes = wx.getStorageSync('notes_table') || [];
      return notes.filter(note => note.userId === userId);
    } catch (error) {
      console.error('获取随记列表失败:', error);
      return [];
    }
  }

  // 保存采访记录
  saveInterview(interviewData) {
    try {
      const interviews = wx.getStorageSync('interview_table') || [];
      interviewData.id = interviewData.id || this.generateId();
      interviewData.createdAt = interviewData.createdAt || new Date().toISOString();
      interviewData.updatedAt = new Date().toISOString();
      
      const existingIndex = interviews.findIndex(interview => interview.id === interviewData.id);
      if (existingIndex >= 0) {
        interviews[existingIndex] = interviewData;
      } else {
        interviews.push(interviewData);
      }
      
      wx.setStorageSync('interview_table', interviews);
      return interviewData.id;
    } catch (error) {
      console.error('保存采访记录失败:', error);
      return null;
    }
  }

  // 生成唯一ID
  generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // 清空所有数据
  clearAll() {
    try {
      wx.removeStorageSync('user_table');
      wx.removeStorageSync('memoir_table');
      wx.removeStorageSync('notes_table');
      wx.removeStorageSync('interview_table');
      return true;
    } catch (error) {
      console.error('清空数据失败:', error);
      return false;
    }
  }
}

// 导出单例
const database = new Database();
module.exports = database;