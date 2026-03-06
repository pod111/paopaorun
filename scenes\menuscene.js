class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }
    
    create() {
        const width = this.scale.width;
        const height = this.scale.height;
        
        // 背景
        this.add.image(width / 2, height / 2, 'bg-grassland');
        
        // 标题
        const title = this.add.text(width / 2, height * 0.25, '气球跑跑跑', {
            fontSize: '64px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FF6B6B',
            stroke: '#FFFFFF',
            strokeThickness: 6
        });
        title.setOrigin(0.5);
        
        // 副标题
        const subtitle = this.add.text(width / 2, height * 0.35, '轻量物理跑酷游戏', {
            fontSize: '24px',
            fontFamily: 'Arial, sans-serif',
            color: '#666666'
        });
        subtitle.setOrigin(0.5);
        
        // 示例气球
        const demoBalloon = this.add.image(width / 2, height * 0.5, 'balloon-base');
        demoBalloon.setTint(0xFF6B6B);
        demoBalloon.setScale(2);
        
        // 气球动画
        this.tweens.add({
            targets: demoBalloon,
            y: height * 0.5 + 20,
            duration: 1000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        // 开始按钮
        this.createStartButton(width / 2, height * 0.7);
        
        // 操作说明
        const instructions = this.add.text(width / 2, height * 0.85, '点击屏幕任意位置跳跃', {
            fontSize: '18px',
            fontFamily: 'Arial, sans-serif',
            color: '#999999'
        });
        instructions.setOrigin(0.5);
        
        // 玩法提示
        const tips = this.add.text(width / 2, height * 0.9, '躲避坑洞钉子 | 收集金币 | 变大变小策略选择', {
            fontSize: '14px',
            fontFamily: 'Arial, sans-serif',
            color: '#AAAAAA'
        });
        tips.setOrigin(0.5);
    }
    
    createStartButton(x, y) {
        const buttonBg = this.add.rectangle(x, y, 200, 60, 0x4ECDC4);
        buttonBg.setInteractive({ useHandCursor: true });
        
        const buttonText = this.add.text(x, y, '开始游戏', {
            fontSize: '28px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: '#FFFFFF'
        });
        buttonText.setOrigin(0.5);
        
        // 按钮交互
        buttonBg.on('pointerover', () => {
            buttonBg.setFillStyle(0x3DBCB0);
            this.tweens.add({
                targets: [buttonBg, buttonText],
                scaleX: 1.05,
                scaleY: 1.05,
                duration: 100
            });
        });
        
        buttonBg.on('pointerout', () => {
            buttonBg.setFillStyle(0x4ECDC4);
            this.tweens.add({
                targets: [buttonBg, buttonText],
                scaleX: 1,
                scaleY: 1,
                duration: 100
            });
        });
        
        buttonBg.on('pointerdown', () => {
            this.scene.start('GameScene');
        });
    }
}
