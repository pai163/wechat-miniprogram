// pages/reward/reward.js

// 获取应用实例
const app = getApp();

Page({
  data: {
    // 当前碎片数量
    currentFragments: 0,
    // 可投掷次数
    availableRolls: 0,
    // 是否正在摇骰子
    isRolling: false,
    // 骰子旋转角度
    rotateX: 0,
    rotateY: 0,
    // 奖励清单
    rewardList: [],
    // 上次奖励结果
    lastRewardResult: null,
    // 添加/编辑奖励弹窗
    showRewardDialog: false,
    // 是否为编辑奖励
    editingReward: false,
    // 编辑的奖励ID
    editingRewardId: null,
    // 奖励名称
    rewardName: '',
    // 奖励所需碎片数
    rewardFragments: '',
    // 兑换成功弹窗
    showExchangeSuccess: false,
    // 兑换的奖励名称
    exchangedRewardName: ''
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
    // 获取当前碎片数量
    const currentFragments = app.getCurrentFragments();
    // 获取可投掷次数
    const availableRolls = app.getAvailableRolls();
    // 获取奖励清单
    const rewardList = app.globalData.userData.rewards.rewardList;

    this.setData({
      currentFragments: currentFragments,
      availableRolls: availableRolls,
      rewardList: rewardList
    });
  },

  // 更新页面数据
  updatePageData: function() {
    // 从本地存储重新加载数据
    app.loadUserData();
    // 重新初始化页面数据
    this.initPageData();
  },

  // 摇奖励骰子
  rollRewardDice: function() {
    // 检查是否有可用的投掷次数
    if (this.data.availableRolls <= 0) {
      wx.showToast({
        title: '没有可用的投掷次数',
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
        // 动画结束，计算奖励结果
        this.calculateRewardResult();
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

  // 计算奖励结果
  calculateRewardResult: function() {
    // 加权随机分配奖励
    // 定义奖励选项和对应的权重
    const rewardOptions = [
      { fragments: 0, text: '下次一定有奖励', icon: '🎈', weight: 20 },
      { fragments: 1, text: '获得1个奖励碎片', icon: '🎁', weight: 30 },
      { fragments: 2, text: '获得2个奖励碎片', icon: '🎉', weight: 20 },
      { fragments: 3, text: '获得3个奖励碎片', icon: '🎊', weight: 15 },
      { fragments: 4, text: '获得4个奖励碎片', icon: '🎯', weight: 10 },
      { fragments: 5, text: '获得5个奖励碎片', icon: '🎀', weight: 5 }
    ];

    // 计算总权重
    const totalWeight = rewardOptions.reduce((sum, option) => sum + option.weight, 0);
    // 生成随机数
    const random = Math.random() * totalWeight;
    
    // 根据随机数选择奖励选项
    let cumulativeWeight = 0;
    let selectedOption = null;
    
    for (const option of rewardOptions) {
      cumulativeWeight += option.weight;
      if (random < cumulativeWeight) {
        selectedOption = option;
        break;
      }
    }

    // 更新使用的投掷次数
    app.globalData.userData.diceStats.usedRolls++;
    
    // 如果获得了碎片，更新总碎片数量
    if (selectedOption.fragments > 0) {
      app.globalData.userData.rewards.totalFragments += selectedOption.fragments;
    }

    // 保存数据
    app.saveUserData();

    // 更新页面数据
    this.setData({
      currentFragments: app.getCurrentFragments(),
      availableRolls: app.getAvailableRolls(),
      lastRewardResult: selectedOption
    });
  },

  // 显示添加奖励弹窗
  showAddRewardDialog: function() {
    this.setData({
      showRewardDialog: true,
      editingReward: false,
      editingRewardId: null,
      rewardName: '',
      rewardFragments: ''
    });
  },

  // 编辑奖励
  editReward: function(e) {
    const rewardId = e.currentTarget.dataset.id;
    const reward = app.globalData.userData.rewards.rewardList.find(reward => reward.id === rewardId);
    
    if (reward) {
      this.setData({
        showRewardDialog: true,
        editingReward: true,
        editingRewardId: rewardId,
        rewardName: reward.name,
        rewardFragments: reward.fragments.toString()
      });
    }
  },

  // 隐藏奖励弹窗
  hideRewardDialog: function() {
    this.setData({
      showRewardDialog: false
    });
  },

  // 阻止事件冒泡
  stopPropagation: function() {
    // 空函数，用于阻止事件冒泡
  },

  // 保存奖励
  saveReward: function() {
    const { rewardName, rewardFragments, editingReward, editingRewardId } = this.data;
    
    // 验证奖励名称
    if (!rewardName.trim()) {
      wx.showToast({
        title: '奖励名称不能为空',
        icon: 'none'
      });
      return;
    }

    // 验证碎片数量
    const fragments = parseInt(rewardFragments);
    if (isNaN(fragments) || fragments <= 0) {
      wx.showToast({
        title: '请输入有效的碎片数量',
        icon: 'none'
      });
      return;
    }

    if (editingReward) {
      // 编辑现有奖励
      const rewardIndex = app.globalData.userData.rewards.rewardList.findIndex(reward => reward.id === editingRewardId);
      if (rewardIndex !== -1) {
        app.globalData.userData.rewards.rewardList[rewardIndex].name = rewardName.trim();
        app.globalData.userData.rewards.rewardList[rewardIndex].fragments = fragments;
      }
    } else {
      // 添加新奖励
      const newReward = {
        id: Date.now(), // 使用时间戳作为唯一ID
        name: rewardName.trim(),
        fragments: fragments
      };
      app.globalData.userData.rewards.rewardList.push(newReward);
    }

    // 保存数据
    app.saveUserData();

    // 隐藏弹窗
    this.hideRewardDialog();

    // 更新页面数据
    this.updatePageData();
  },

  // 删除奖励
  deleteReward: function(e) {
    const rewardId = e.currentTarget.dataset.id;
    const reward = app.globalData.userData.rewards.rewardList.find(reward => reward.id === rewardId);
    
    // 二次确认
    wx.showModal({
      title: '确认删除',
      content: `确定要删除奖励「${reward.name}」吗？`,
      success: (res) => {
        if (res.confirm) {
          // 从奖励列表中删除
          app.globalData.userData.rewards.rewardList = app.globalData.userData.rewards.rewardList.filter(reward => reward.id !== rewardId);
          
          // 保存数据
          app.saveUserData();

          // 更新页面数据
          this.updatePageData();
        }
      }
    });
  },

  // 兑换奖励
  exchangeReward: function(e) {
    const rewardId = e.currentTarget.dataset.id;
    const reward = app.globalData.userData.rewards.rewardList.find(reward => reward.id === rewardId);
    
    if (!reward) {
      return;
    }

    // 检查是否有足够的碎片
    if (this.data.currentFragments < reward.fragments) {
      wx.showToast({
        title: '碎片数量不足',
        icon: 'none'
      });
      return;
    }

    // 二次确认
    wx.showModal({
      title: '确认兑换',
      content: `确定要花费 ${reward.fragments} 碎片兑换「${reward.name}」吗？`,
      success: (res) => {
        if (res.confirm) {
          // 扣除碎片
          app.globalData.userData.rewards.usedFragments += reward.fragments;
          
          // 记录兑换历史
          const exchangeRecord = {
            id: Date.now(),
            rewardId: reward.id,
            rewardName: reward.name,
            fragments: reward.fragments,
            exchangeTime: new Date().toISOString()
          };
          app.globalData.userData.rewards.exchangeHistory.push(exchangeRecord);
          
          // 保存数据
          app.saveUserData();

          // 显示兑换成功弹窗
          this.setData({
            showExchangeSuccess: true,
            exchangedRewardName: reward.name
          });

          // 更新页面数据
          this.updatePageData();
        }
      }
    });
  },

  // 隐藏兑换成功弹窗
  hideExchangeSuccess: function() {
    this.setData({
      showExchangeSuccess: false
    });
  }
});