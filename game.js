// 游戏配置
const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 800,
    height: 600,
    backgroundColor: '#87CEEB',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        min: {
            width: 400,
            height: 300
        },
        max: {
            width: 1600,
            height: 1200
        }
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scene: [BootScene, MenuScene, GameScene, GameOverScene]
};

// 初始化游戏
const game = new Phaser.Game(config);

// 微信JSSDK配置（如果需要在微信中运行）
if (typeof wx !== 'undefined') {
    wx.config({
        // 这里需要填写实际的微信配置
        // appId, timestamp, nonceStr, signature 等
        debug: false,
        jsApiList: ['updateAppMessageShareData', 'updateTimelineShareData']
    });
    
    wx.ready(() => {
        console.log('微信JSSDK已就绪');
    });
    
    wx.error((res) => {
        console.error('微信JSSDK配置失败:', res);
    });
}

// 防止页面滚动和缩放
document.addEventListener('touchmove', (e) => {
    e.preventDefault();
}, { passive: false });

document.addEventListener('gesturestart', (e) => {
    e.preventDefault();
});

document.addEventListener('gesturechange', (e) => {
    e.preventDefault();
});

document.addEventListener('gestureend', (e) => {
    e.preventDefault();
});

// 处理窗口大小变化
window.addEventListener('resize', () => {
    game.scale.refresh();
});

console.log('气球跑跑跑游戏已加载！');
