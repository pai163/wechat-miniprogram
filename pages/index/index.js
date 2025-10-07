// pages/index/index.js

// 获取应用实例
const app = getApp();

Page({
  data: {
    // 任务列表
    tasks: [],
    // 当前任务
    currentTask: null,
    // 是否正在摇骰子
    isRolling: false,
    // 骰子旋转角度
    rotateX: 0,
    rotateY: 0,
    // 今日已摇骰子次数
    todayRolls: 0,
    // 每日最大摇骰子次数
    maxDailyRolls: 3,
    // 当前碎片数量
    currentFragments: 0,
    // 状态映射
    statusMap: {
      pending: '未开始',
      inProgress: '进行中',
      completed: '已完成'
    },
    // 添加/编辑任务弹窗
    showTaskDialog: false,
    // 是否为编辑任务
    editingTask: false,
    // 编辑的任务ID
    editingTaskId: null,
    // 任务名称
    taskName: '',
    // 任务分类
    taskCategory: ''
  },

  // 页面加载时执行
  onLoad: function() {
    // 初始化页面数据
    this.initPageData();
  },

  // 页面显示时执行
  onShow: function() {
    // 每次页面显示时更新数据
    this.updatePageData();
  },

  // 初始化页面数据
  initPageData: function() {
    // 从全局数据获取任务列表
    const tasks = app.globalData.userData.tasks;
    // 查找当前进行中的任务
    const currentTask = tasks.find(task => task.status === 'inProgress');
    // 获取今日摇骰子次数
    const todayRolls = app.globalData.userData.diceStats.todayRolls;
    // 获取当前碎片数量
    const currentFragments = app.getCurrentFragments();

    this.setData({
      tasks: tasks,
      currentTask: currentTask,
      todayRolls: todayRolls,
      currentFragments: currentFragments
    });
  },

  // 更新页面数据
  updatePageData: function() {
    // 从本地存储重新加载数据
    app.loadUserData();
    // 重新初始化页面数据
    this.initPageData();
  },

  // 摇骰子选择任务
  rollDice: function() {
    // 检查是否有进行中的任务
    if (this.data.currentTask) {
      wx.showToast({
        title: '请先完成当前任务',
        icon: 'none'
      });
      return;
    }

    // 检查今日摇骰子次数是否已用完
    if (this.data.todayRolls >= this.data.maxDailyRolls) {
      wx.showToast({
        title: '今日摇骰子次数已用完',
        icon: 'none'
      });
      return;
    }

    // 检查是否有足够的任务
    const pendingTasks = app.globalData.userData.tasks.filter(task => task.status === 'pending');
    if (pendingTasks.length === 0) {
      wx.showToast({
        title: '暂无待完成任务',
        icon: 'none'
      });
      return;
    }

    // 设置摇骰子状态
    this.setData({
      isRolling: true
    });

    // 骰子动画（3秒）
    const startTime = Date.now();
    const duration = 3000;
    
    const animateDice = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < duration) {
        // 随机旋转角度
        const rotateX = Math.floor(Math.random() * 360);
        const rotateY = Math.floor(Math.random() * 360);
        this.setData({
          rotateX: rotateX,
          rotateY: rotateY
        });
        // 继续动画
        requestAnimationFrame(animateDice);
      } else {
        // 动画结束，选择随机任务
        this.selectRandomTask();
        // 重置骰子旋转
        this.setData({
          isRolling: false,
          rotateX: 0,
          rotateY: 0
        });
      }
    };

    // 开始动画
    animateDice();
  },

  // 选择随机任务
  selectRandomTask: function() {
    // 获取待完成任务
    const pendingTasks = app.globalData.userData.tasks.filter(task => task.status === 'pending');
    // 使用Fisher-Yates洗牌算法打乱任务顺序
    const shuffledTasks = app.shuffleArray(pendingTasks);
    // 选择第一个任务
    const selectedTask = shuffledTasks[0];

    // 更新任务状态为进行中
    selectedTask.status = 'inProgress';

    // 更新今日摇骰子次数
    app.globalData.userData.diceStats.todayRolls++;
    // 保存数据
    app.saveUserData();

    // 更新页面数据
    this.setData({
      tasks: app.globalData.userData.tasks,
      currentTask: selectedTask,
      todayRolls: app.globalData.userData.diceStats.todayRolls
    });
  },

  // 重新生成任务
  regenerateTask: function() {
    // 检查今日摇骰子次数是否已用完
    if (this.data.todayRolls >= this.data.maxDailyRolls) {
      wx.showToast({
        title: '今日摇骰子次数已用完',
        icon: 'none'
      });
      return;
    }

    // 如果有当前任务，将其状态改回未开始
    if (this.data.currentTask) {
      const taskIndex = app.globalData.userData.tasks.findIndex(task => task.id === this.data.currentTask.id);
      if (taskIndex !== -1) {
        app.globalData.userData.tasks[taskIndex].status = 'pending';
      }
    }

    // 摇骰子选择新任务
    this.rollDice();
  },

  // 完成任务
  completeTask: function() {
    if (!this.data.currentTask) {
      return;
    }

    // 更新任务状态为已完成
    const taskIndex = app.globalData.userData.tasks.findIndex(task => task.id === this.data.currentTask.id);
    if (taskIndex !== -1) {
      app.globalData.userData.tasks[taskIndex].status = 'completed';
      app.globalData.userData.tasks[taskIndex].completeTime = new Date().toISOString().split('T')[0];
      
      // 更新完成任务统计
      app.globalData.userData.diceStats.completedTasks++;
      
      // 保存数据
      app.saveUserData();

      // 显示任务完成提示
      wx.showModal({
        title: '任务完成',
        content: '任务完成！快去奖励区领取奖励吧',
        showCancel: false,
        success: () => {
          // 更新页面数据
          this.updatePageData();
        }
      });
    }
  },

  // 显示添加任务弹窗
  showAddTaskDialog: function() {
    this.setData({
      showTaskDialog: true,
      editingTask: false,
      editingTaskId: null,
      taskName: '',
      taskCategory: ''
    });
  },

  // 编辑任务
  editTask: function(e) {
    const taskId = e.currentTarget.dataset.id;
    const task = app.globalData.userData.tasks.find(task => task.id === taskId);
    
    if (task) {
      this.setData({
        showTaskDialog: true,
        editingTask: true,
        editingTaskId: taskId,
        taskName: task.name,
        taskCategory: task.category || ''
      });
    }
  },

  // 隐藏任务弹窗
  hideTaskDialog: function() {
    this.setData({
      showTaskDialog: false
    });
  },

  // 阻止事件冒泡
  stopPropagation: function() {
    // 空函数，用于阻止事件冒泡
  },

  // 保存任务
  saveTask: function() {
    const { taskName, taskCategory, editingTask, editingTaskId } = this.data;
    
    // 验证任务名称
    if (!taskName.trim()) {
      wx.showToast({
        title: '任务名称不能为空',
        icon: 'none'
      });
      return;
    }

    if (editingTask) {
      // 编辑现有任务
      const taskIndex = app.globalData.userData.tasks.findIndex(task => task.id === editingTaskId);
      if (taskIndex !== -1) {
        app.globalData.userData.tasks[taskIndex].name = taskName.trim();
        app.globalData.userData.tasks[taskIndex].category = taskCategory.trim() || null;
      }
    } else {
      // 添加新任务
      const newTask = {
        id: Date.now(), // 使用时间戳作为唯一ID
        name: taskName.trim(),
        status: 'pending',
        createTime: new Date().toISOString().split('T')[0],
        completeTime: null,
        category: taskCategory.trim() || null
      };
      app.globalData.userData.tasks.push(newTask);
    }

    // 保存数据
    app.saveUserData();

    // 隐藏弹窗
    this.hideTaskDialog();

    // 更新页面数据
    this.updatePageData();
  },

  // 删除任务
  deleteTask: function(e) {
    const taskId = e.currentTarget.dataset.id;
    const task = app.globalData.userData.tasks.find(task => task.id === taskId);
    
    // 二次确认
    wx.showModal({
      title: '确认删除',
      content: `确定要删除任务「${task.name}」吗？`,
      success: (res) => {
        if (res.confirm) {
          // 从任务列表中删除
          app.globalData.userData.tasks = app.globalData.userData.tasks.filter(task => task.id !== taskId);
          
          // 如果删除的是当前任务，清除当前任务
          if (this.data.currentTask && this.data.currentTask.id === taskId) {
            this.setData({
              currentTask: null
            });
          }

          // 保存数据
          app.saveUserData();

          // 更新页面数据
          this.updatePageData();
        }
      }
    });
  }
});