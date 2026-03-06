class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }
    
    init(data) {
        this.gameData = data;
    }
    
    create() {
        const width = this.scale.width;
        const height = this.scale.height;
        
        // 背景
        this.add.image(width / 2, height / 2, 'bg-grassland');
        
        // 半透明遮罩
        const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.6);
        
        // 标题
        const title = this.add.text(width / 2, height * 0.12, '游戏结束', {
            fontSize: '48px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FFFFFF'
        });
        title.setOrigin(0.5);
        
        // 获取点评
        const comment = this.getComment(this.gameData.survivalTime);
        
        // 点评文本
        const commentText = this.add.text(width / 2, height * 0.2, `"${comment}"`, {
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            color: '#FFD93D',
            fontStyle: 'italic'
        });
        commentText.setOrigin(0.5);
        
        // 创建统计卡片
        this.createStatsCard(width / 2, height * 0.45);
        
        // 按钮
        this.createButtons(width / 2, height * 0.75);
        
        // 微信分享提示
        const shareTip = this.add.text(width / 2, height * 0.88, '首次分享可获得5金币奖励！', {
            fontSize: '14px',
            fontFamily: 'Arial, sans-serif',
            color: '#AAAAAA'
        });
        shareTip.setOrigin(0.5);
    }
    
    createStatsCard(x, y) {
        const cardWidth = 350;
        const cardHeight = 220;
        
        // 卡片背景
        const card = this.add.rectangle(x, y, cardWidth, cardHeight, 0xFFFFFF, 0.95);
        card.setStrokeStyle(2, 0x4ECDC4);
        
        // 统计数据
        const stats = [
            { label: '生存时间', value: `${this.gameData.survivalTime.toFixed(1)}秒`, color: '#4ECDC4' },
            { label: '收集金币', value: `${this.gameData.coins}枚`, color: '#FFD700' },
            { label: '最大直径', value: `${this.gameData.maxDiameter}`, color: '#FF6B6B' },
            { label: '最高生命', value: `${this.gameData.maxLife}颗`, color: '#FF6B6B' },
            { label: '历史最高', value: `${this.gameData.highScore.toFixed(1)}秒`, color: '#95E1D3' }
        ];
        
        const startY = y - cardHeight / 2 + 40;
        const lineHeight = 35;
        
        stats.forEach((stat, index) => {
            const rowY = startY + index * lineHeight;
            
            // 标签
            this.add.text(x - cardWidth / 2 + 30, rowY, stat.label, {
                fontSize: '18px',
                fontFamily: 'Arial, sans-serif',
                color: '#666666'
            }).setOrigin(0, 0.5);
            
            // 数值
            this.add.text(x + cardWidth / 2 - 30, rowY, stat.value, {
                fontSize: '20px',
                fontFamily: 'Arial, sans-serif',
                fontStyle: 'bold',
                color: stat.color
            }).setOrigin(1, 0.5);
            
            // 分隔线
            if (index < stats.length - 1) {
                const line = this.add.rectangle(x, rowY + lineHeight / 2, cardWidth - 40, 1, 0xEEEEEE);
            }
        });
    }
    
    createButtons(x, y) {
        const buttonWidth = 140;
        const buttonHeight = 50;
        const spacing = 30;
        
        // 重新开始按钮
        this.createButton(
            x - buttonWidth - spacing,
            y,
            buttonWidth,
            buttonHeight,
            '重新开始',
            0x4ECDC4,
            () => this.scene.start('GameScene')
        );
        
        // 分享按钮
        this.createButton(
            x,
            y,
            buttonWidth,
            buttonHeight,
            '分享成绩',
            0xFFD93D,
            () => this.shareGame()
        );
        
        // 返回菜单按钮
        this.createButton(
            x + buttonWidth + spacing,
            y,
            buttonWidth,
            buttonHeight,
            '返回菜单',
            0x95E1D3,
            () => this.scene.start('MenuScene')
        );
    }
    
    createButton(x, y, width, height, text, color, callback) {
        const button = this.add.rectangle(x, y, width, height, color);
        button.setInteractive({ useHandCursor: true });
        
        const buttonText = this.add.text(x, y, text, {
            fontSize: '18px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FFFFFF'
        });
        buttonText.setOrigin(0.5);
        
        // 交互效果
        button.on('pointerover', () => {
            button.setFillStyle(this.darkenColor(color, 20));
            this.tweens.add({
                targets: [button, buttonText],
                scaleX: 1.05,
                scaleY: 1.05,
                duration: 100
            });
        });
        
        button.on('pointerout', () => {
            button.setFillStyle(color);
            this.tweens.add({
                targets: [button, buttonText],
                scaleX: 1,
                scaleY: 1,
                duration: 100
            });
        });
        
        button.on('pointerdown', callback);
    }
    
    darkenColor(color, percent) {
        const r = (color >> 16) & 0xFF;
        const g = (color >> 8) & 0xFF;
        const b = color & 0xFF;
        
        return (
            (Math.max(0, r - percent) << 16) |
            (Math.max(0, g - percent) << 8) |
            Math.max(0, b - percent)
        );
    }
    
    getComment(time) {
        for (const comment of GAME_CONFIG.COMMENTS) {
            if (time >= comment.min && time < comment.max) {
                return comment.text;
            }
        }
        return GAME_CONFIG.COMMENTS[GAME_CONFIG.COMMENTS.length - 1].text;
    }
    
    shareGame() {
        const shareText = `我在气球跑跑跑坚持了${this.gameData.survivalTime.toFixed(1)}秒，快来挑战！`;
        
        // 检查是否支持微信分享
        if (typeof wx !== 'undefined' && wx.updateAppMessageShareData) {
            wx.updateAppMessageShareData({
                title: '气球跑跑跑',
                desc: shareText,
                link: window.location.href,
                imgUrl: 'logo.png',
                success: () => {
                    // 首次分享奖励
                    this.showShareReward();
                }
            });
            
            wx.updateTimelineShareData({
                title: shareText,
                link: window.location.href,
                imgUrl: 'logo.png'
            });
        } else {
            // 非微信环境，使用原生分享或复制链接
            if (navigator.share) {
                navigator.share({
                    title: '气球跑跑跑',
                    text: shareText,
                    url: window.location.href
                });
            } else {
                // 复制到剪贴板
                navigator.clipboard.writeText(shareText + ' ' + window.location.href).then(() => {
                    this.showToast('分享内容已复制到剪贴板');
                });
            }
        }
    }
    
    showShareReward() {
        // 检查是否已经获得过首次分享奖励
        const hasShared = localStorage.getItem('balloonHasShared');
        if (!hasShared) {
            localStorage.setItem('balloonHasShared', 'true');
            this.showToast('首次分享成功！获得5金币奖励！');
        } else {
            this.showToast('分享成功！');
        }
    }
    
    showToast(message) {
        const width = this.scale.width;
        const height = this.scale.height;
        
        const toast = this.add.text(width / 2, height * 0.95, message, {
            fontSize: '16px',
            fontFamily: 'Arial, sans-serif',
            color: '#FFFFFF',
            backgroundColor: '#000000AA',
            padding: { x: 16, y: 8 }
        });
        toast.setOrigin(0.5);
        
        this.tweens.add({
            targets: toast,
            alpha: 0,
            duration: 2000,
            delay: 1000,
            onComplete: () => toast.destroy()
        });
    }
}
