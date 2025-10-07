// app.js
App({
  // 全局数据对象，用于存储用户的所有数据
  globalData: {
    // 用户信息
    userInfo: null,
    // 用户数据模型
    userData: {
      // 任务列表
      tasks: [
        // 示例任务数据
        {
          id: 1,
          name: "数学作业",
          status: "pending", // pending: 未开始, inProgress: 进行中, completed: 已完成
          createTime: new Date().toISOString().split('T')[0],
          completeTime: null,
          category: "学习"
        },
        {
          id: 2,
          name: "英语单词背诵",
          status: "pending",
          createTime: new Date().toISOString().split('T')[0],
          completeTime: null,
          category: "学习"
        },
        {
          id: 3,
          name: "阅读课外书",
          status: "pending",
          createTime: new Date().toISOString().split('T')[0],
          completeTime: null,
          category: "阅读"
        },
        {
          id: 4,
          name: "复习笔记",
          status: "pending",
          createTime: new Date().toISOString().split('T')[0],
          completeTime: null,
          category: "学习"
        }
      ],
      // 奖励系统相关数据
      rewards: {
        totalFragments: 0, // 总获得的碎片数量
        usedFragments: 0, // 已使用的碎片数量
        rewardList: [
          // 示例奖励数据
          {
            id: 1,
            name: "看半小时动画片",
            fragments: 30
          },
          {
            id: 2,
            name: "玩一局游戏",
            fragments: 20
          }
        ],
        exchangeHistory: [] // 兑换记录
      },
      // 骰子统计数据
      diceStats: {
        completedTasks: 0, // 已完成的任务总数
        usedRolls: 0, // 已使用的投掷次数
        todayRolls: 0, // 今日已投掷次数
        lastRollDate: null // 上次投掷日期
      }
    }
  },

  // 小程序初始化时执行
  onLaunch: function() {
    // 从本地存储加载用户数据
    this.loadUserData();
  },

  // 从本地存储加载用户数据
  loadUserData: function() {
    try {
      const savedData = wx.getStorageSync('userData');
      if (savedData) {
        this.globalData.userData = JSON.parse(savedData);
      } else {
        // 首次使用，保存初始数据
        this.saveUserData();
      }
      // 检查日期，重置今日投掷次数
      this.checkAndResetTodayRolls();
    } catch (e) {
      console.error('加载用户数据失败:', e);
    }
  },

  // 保存用户数据到本地存储
  saveUserData: function() {
    try {
      wx.setStorageSync('userData', JSON.stringify(this.globalData.userData));
    } catch (e) {
      console.error('保存用户数据失败:', e);
    }
  },

  // 检查日期并重置今日投掷次数
  checkAndResetTodayRolls: function() {
    const today = new Date().toISOString().split('T')[0];
    const lastRollDate = this.globalData.userData.diceStats.lastRollDate;
    
    if (lastRollDate !== today) {
      this.globalData.userData.diceStats.todayRolls = 0;
      this.globalData.userData.diceStats.lastRollDate = today;
      this.saveUserData();
    }
  },

  // 获取当前可用的投掷次数
  getAvailableRolls: function() {
    const completedTasks = this.globalData.userData.diceStats.completedTasks;
    const usedRolls = this.globalData.userData.diceStats.usedRolls;
    return completedTasks - usedRolls;
  },

  // 获取当前碎片数量
  getCurrentFragments: function() {
    const total = this.globalData.userData.rewards.totalFragments;
    const used = this.globalData.userData.rewards.usedFragments;
    return total - used;
  },

  // Fisher-Yates 洗牌算法，用于随机任务选择
  shuffleArray: function(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  }
});