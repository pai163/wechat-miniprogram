// pages/report/report.js

// 获取应用实例
const app = getApp();

Page({
  data: {
    // 总完成任务数
    totalCompletedTasks: 0,
    // 当前碎片数量
    currentFragments: 0,
    // 今日统计数据
    todayStats: {
      completedTasks: 0,
      fragments: 0
    },
    // 本周统计数据
    weekStats: {
      completedTasks: 0,
      fragments: 0
    },
    // 本周任务完成数据（用于柱状图）
    weekTaskData: [],
    // 本周碎片获取数据（用于折线图）
    weekFragmentData: [],
    // 任务分类统计
    categoryStats: [],
    // 最近完成的任务
    recentCompletedTasks: [],
    // 兑换记录
    exchangeHistory: []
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
    // 获取用户数据
    const userData = app.globalData.userData;
    
    // 计算总完成任务数
    const totalCompletedTasks = userData.diceStats.completedTasks;
    
    // 获取当前碎片数量
    const currentFragments = app.getCurrentFragments();
    
    // 计算今日统计数据
    const todayStats = this.calculateTodayStats();
    
    // 计算本周统计数据
    const weekStats = this.calculateWeekStats();
    
    // 生成本周任务完成数据（柱状图）
    const weekTaskData = this.generateWeekTaskData();
    
    // 生成本周碎片获取数据（折线图）
    const weekFragmentData = this.generateWeekFragmentData();
    
    // 计算任务分类统计
    const categoryStats = this.calculateCategoryStats();
    
    // 获取最近完成的任务
    const recentCompletedTasks = this.getRecentCompletedTasks();
    
    // 获取兑换记录
    const exchangeHistory = userData.rewards.exchangeHistory;
    
    // 更新页面数据
    this.setData({
      totalCompletedTasks: totalCompletedTasks,
      currentFragments: currentFragments,
      todayStats: todayStats,
      weekStats: weekStats,
      weekTaskData: weekTaskData,
      weekFragmentData: weekFragmentData,
      categoryStats: categoryStats,
      recentCompletedTasks: recentCompletedTasks,
      exchangeHistory: exchangeHistory
    });
    
    // 绘制碎片获取折线图
    this.drawFragmentChart();
  },

  // 更新页面数据
  updatePageData: function() {
    // 从本地存储重新加载数据
    app.loadUserData();
    // 重新初始化页面数据
    this.initPageData();
  },

  // 计算今日统计数据
  calculateTodayStats: function() {
    const today = new Date().toISOString().split('T')[0];
    const tasks = app.globalData.userData.tasks;
    
    // 计算今日完成的任务数
    const completedTasks = tasks.filter(task => 
      task.status === 'completed' && task.completeTime === today
    ).length;
    
    // 这里简化处理，假设每个完成的任务获得2个碎片（实际应该根据奖励历史计算）
    const fragments = completedTasks * 2;
    
    return {
      completedTasks: completedTasks,
      fragments: fragments
    };
  },

  // 计算本周统计数据
  calculateWeekStats: function() {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay()); // 设置为本周第一天（周日）
    
    const tasks = app.globalData.userData.tasks;
    
    // 计算本周完成的任务数
    const completedTasks = tasks.filter(task => {
      if (task.status !== 'completed' || !task.completeTime) {
        return false;
      }
      const taskDate = new Date(task.completeTime);
      return taskDate >= weekStart && taskDate <= today;
    }).length;
    
    // 这里简化处理，假设每个完成的任务获得2个碎片
    const fragments = completedTasks * 2;
    
    return {
      completedTasks: completedTasks,
      fragments: fragments
    };
  },

  // 生成本周任务完成数据（柱状图）
  generateWeekTaskData: function() {
    const today = new Date();
    const weekDays = [];
    const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#F44336', '#00BCD4', '#FFEB3B'];
    
    // 生成本周7天的日期和数据
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = this.getDayName(date.getDay());
      
      // 计算当天完成的任务数
      const tasks = app.globalData.userData.tasks;
      const completedTasks = tasks.filter(task => 
        task.status === 'completed' && task.completeTime === dateStr
      ).length;
      
      weekDays.push({
        day: dayName,
        value: completedTasks,
        date: dateStr,
        color: colors[i]
      });
    }
    
    // 计算最大值，用于设置柱状图高度
    const maxValue = Math.max(...weekDays.map(day => day.value), 1); // 至少为1，避免高度为0
    
    // 设置柱状图高度（百分比）
    return weekDays.map(day => ({
      ...day,
      height: (day.value / maxValue) * 100
    }));
  },

  // 生成本周碎片获取数据（折线图）
  generateWeekFragmentData: function() {
    const today = new Date();
    const weekDays = [];
    
    // 生成本周7天的日期和数据
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = this.getDayName(date.getDay());
      
      // 这里简化处理，假设每天获得的碎片数等于完成的任务数*2
      const tasks = app.globalData.userData.tasks;
      const completedTasks = tasks.filter(task => 
        task.status === 'completed' && task.completeTime === dateStr
      ).length;
      const fragments = completedTasks * 2;
      
      weekDays.push({
        day: dayName,
        value: fragments,
        date: dateStr
      });
    }
    
    return weekDays;
  },

  // 计算任务分类统计
  calculateCategoryStats: function() {
    const tasks = app.globalData.userData.tasks.filter(task => task.status === 'completed');
    const categoryCount = {};
    
    // 统计每个分类的任务数量
    tasks.forEach(task => {
      const category = task.category || '未分类';
      categoryCount[category] = (categoryCount[category] || 0) + 1;
    });
    
    // 转换为数组格式
    const categoryStats = Object.keys(categoryCount).map(category => ({
      category: category,
      count: categoryCount[category]
    }));
    
    // 计算总数
    const totalCount = tasks.length;
    
    // 计算每个分类的百分比
    categoryStats.forEach(stat => {
      stat.percentage = totalCount > 0 ? Math.round((stat.count / totalCount) * 100) : 0;
    });
    
    // 按任务数量排序
    categoryStats.sort((a, b) => b.count - a.count);
    
    // 为每个分类分配颜色
    const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#F44336', '#00BCD4', '#FFEB3B'];
    categoryStats.forEach((stat, index) => {
      stat.color = colors[index % colors.length];
    });
    
    return categoryStats;
  },

  // 获取最近完成的任务
  getRecentCompletedTasks: function() {
    const tasks = app.globalData.userData.tasks.filter(task => 
      task.status === 'completed' && task.completeTime
    );
    
    // 按完成时间排序（最新的在前）
    tasks.sort((a, b) => new Date(b.completeTime) - new Date(a.completeTime));
    
    // 返回最近5个任务
    return tasks.slice(0, 5);
  },

  // 绘制碎片获取折线图
  drawFragmentChart: function() {
    const ctx = wx.createCanvasContext('fragmentChart');
    const fragmentData = this.data.weekFragmentData;
    const canvasWidth = 300; // 画布宽度（大致值，实际应该获取画布宽高）
    const canvasHeight = 200; // 画布高度
    const padding = 20; // 内边距
    
    // 计算图表区域的宽高
    const chartWidth = canvasWidth - 2 * padding;
    const chartHeight = canvasHeight - 2 * padding;
    
    // 找到最大值
    const maxValue = Math.max(...fragmentData.map(item => item.value), 1);
    
    // 绘制坐标轴
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvasHeight - padding);
    ctx.lineTo(canvasWidth - padding, canvasHeight - padding);
    ctx.setStrokeStyle('#999999');
    ctx.stroke();
    
    // 绘制折线
    ctx.beginPath();
    fragmentData.forEach((item, index) => {
      const x = padding + (index / (fragmentData.length - 1)) * chartWidth;
      const y = canvasHeight - padding - (item.value / maxValue) * chartHeight;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      
      // 绘制数据点
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.setFillStyle('#4CAF50');
      ctx.fill();
    });
    ctx.setStrokeStyle('#4CAF50');
    ctx.setLineWidth(2);
    ctx.stroke();
    
    // 绘制标签
    fragmentData.forEach((item, index) => {
      const x = padding + (index / (fragmentData.length - 1)) * chartWidth;
      const y = canvasHeight - padding + 15;
      
      ctx.setFontSize(12);
      ctx.setFillStyle('#666666');
      ctx.setTextAlign('center');
      ctx.fillText(item.day, x, y);
    });
    
    // 绘制最大值标签
    ctx.setFontSize(12);
    ctx.setFillStyle('#666666');
    ctx.setTextAlign('right');
    ctx.fillText(maxValue.toString(), padding - 5, padding + 15);
    
    // 绘制图表
    ctx.draw();
  },

  // 获取星期几的中文名称
  getDayName: function(day) {
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return days[day];
  },

  // 格式化日期时间
  formatDate: function(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = date.getHours();
    const minutes = date.getMinutes();
    
    return `${year}-${this.padZero(month)}-${this.padZero(day)} ${this.padZero(hours)}:${this.padZero(minutes)}`;
  },

  // 数字补零
  padZero: function(num) {
    return num < 10 ? '0' + num : num;
  }
});