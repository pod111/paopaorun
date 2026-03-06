class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }
    
    preload() {
        // 创建程序生成的图形资源
        this.createBalloonTexture();
        this.createBubbleTextures();
        this.createCoinTexture();
        this.createHeartTexture();
        this.createSpikeTexture();
        this.createPropTextures();
        this.createBackgrounds();
    }
    
    createBalloonTexture() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // 绘制气球主体
        graphics.fillStyle(0xFFFFFF);
        graphics.fillCircle(32, 32, 30);
        
        // 绘制高光
        graphics.fillStyle(0xFFFFFF, 0.5);
        graphics.fillCircle(22, 22, 10);
        
        graphics.generateTexture('balloon-base', 64, 64);
        graphics.destroy();
    }
    
    createBubbleTextures() {
        const types = ['+1', '-1', '×2', '÷2'];
        const colors = [0x4ECDC4, 0xFF6B6B, 0xFFD93D, 0x95E1D3];
        
        types.forEach((type, index) => {
            const graphics = this.make.graphics({ x: 0, y: 0, add: false });
            
            // 泡泡外圈
            graphics.lineStyle(3, 0xFFFFFF);
            graphics.fillStyle(colors[index], 0.8);
            graphics.fillCircle(25, 25, 22);
            graphics.strokeCircle(25, 25, 22);
            
            // 高光
            graphics.fillStyle(0xFFFFFF, 0.4);
            graphics.fillCircle(18, 18, 6);
            
            graphics.generateTexture(`bubble-${type}`, 50, 50);
            graphics.destroy();
        });
    }
    
    createCoinTexture() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        graphics.fillStyle(0xFFD700);
        graphics.fillCircle(15, 15, 12);
        graphics.lineStyle(2, 0xFFA500);
        graphics.strokeCircle(15, 15, 12);
        
        graphics.fillStyle(0xFFA500);
        graphics.fillCircle(15, 15, 6);
        
        graphics.generateTexture('coin', 30, 30);
        graphics.destroy();
    }
    
    createHeartTexture() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        graphics.fillStyle(0xFF6B6B);
        
        // 绘制心形
        const x = 15, y = 12, size = 12;
        graphics.beginPath();
        graphics.moveTo(x, y + size / 4);
        graphics.quadraticCurveTo(x, y, x + size / 4, y);
        graphics.quadraticCurveTo(x + size / 2, y, x + size / 2, y + size / 4);
        graphics.quadraticCurveTo(x + size / 2, y, x + size * 3/4, y);
        graphics.quadraticCurveTo(x + size, y, x + size, y + size / 4);
        graphics.quadraticCurveTo(x + size, y + size / 2, x + size * 1/2, y + size * 3/4);
        graphics.quadraticCurveTo(x, y + size / 2, x, y + size / 4);
        graphics.closePath();
        graphics.fillPath();
        
        graphics.generateTexture('heart', 30, 30);
        graphics.destroy();
    }
    
    createSpikeTexture() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // 绘制尖刺
        graphics.fillStyle(0x666666);
        graphics.beginPath();
        graphics.moveTo(0, 20);
        graphics.lineTo(10, 0);
        graphics.lineTo(20, 20);
        graphics.closePath();
        graphics.fillPath();
        
        graphics.generateTexture('spike', 20, 20);
        graphics.destroy();
    }
    
    createPropTextures() {
        const props = [
            { name: 'fly', color: 0x87CEEB, icon: '翼' },
            { name: 'stable', color: 0x90EE90, icon: '稳' },
            { name: 'lock', color: 0xDDA0DD, icon: '锁' },
            { name: 'magnet', color: 0xF0E68C, icon: '磁' },
            { name: 'shield', color: 0xFFB6C1, icon: '盾' }
        ];
        
        props.forEach(prop => {
            const graphics = this.make.graphics({ x: 0, y: 0, add: false });
            
            graphics.fillStyle(prop.color);
            graphics.fillCircle(20, 20, 18);
            graphics.lineStyle(2, 0xFFFFFF);
            graphics.strokeCircle(20, 20, 18);
            
            graphics.generateTexture(`prop-${prop.name}`, 40, 40);
            graphics.destroy();
        });
    }
    
    createBackgrounds() {
        // 草地背景
        this.createGrasslandBg();
        // 沙漠背景
        this.createDesertBg();
        // 城市背景
        this.createCityBg();
        // 太空背景
        this.createSpaceBg();
    }
    
    createGrasslandBg() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // 天空
        graphics.fillGradientStyle(0x87CEEB, 0x87CEEB, 0xE0F6FF, 0xE0F6FF, 1);
        graphics.fillRect(0, 0, 800, 500);
        
        // 草地
        graphics.fillStyle(0x7CFC00);
        graphics.fillRect(0, 500, 800, 100);
        
        // 草地纹理
        graphics.fillStyle(0x32CD32);
        for (let i = 0; i < 800; i += 40) {
            graphics.fillTriangle(i, 500, i + 20, 480, i + 40, 500);
        }
        
        graphics.generateTexture('bg-grassland', 800, 600);
        graphics.destroy();
    }
    
    createDesertBg() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // 夕阳天空
        graphics.fillGradientStyle(0xFF8C00, 0xFF8C00, 0xFFD700, 0xFFD700, 1);
        graphics.fillRect(0, 0, 800, 500);
        
        // 太阳
        graphics.fillStyle(0xFF4500);
        graphics.fillCircle(600, 150, 60);
        
        // 沙地
        graphics.fillStyle(0xF4A460);
        graphics.fillRect(0, 500, 800, 100);
        
        // 沙丘纹理
        graphics.fillStyle(0xD2691E);
        for (let i = 0; i < 800; i += 100) {
            graphics.fillCircle(i + 50, 520, 30);
        }
        
        graphics.generateTexture('bg-desert', 800, 600);
        graphics.destroy();
    }
    
    createCityBg() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // 夜空
        graphics.fillGradientStyle(0x191970, 0x191970, 0x483D8B, 0x483D8B, 1);
        graphics.fillRect(0, 0, 800, 500);
        
        // 月亮
        graphics.fillStyle(0xFFFACD);
        graphics.fillCircle(100, 100, 40);
        
        // 星星
        graphics.fillStyle(0xFFFFFF);
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * 800;
            const y = Math.random() * 400;
            graphics.fillCircle(x, y, 2);
        }
        
        // 城市剪影
        graphics.fillStyle(0x2F4F4F);
        for (let i = 0; i < 800; i += 60) {
            const height = 100 + Math.random() * 150;
            graphics.fillRect(i, 500 - height, 50, height);
        }
        
        // 石板路
        graphics.fillStyle(0x696969);
        graphics.fillRect(0, 500, 800, 100);
        
        graphics.generateTexture('bg-city', 800, 600);
        graphics.destroy();
    }
    
    createSpaceBg() {
        const graphics = this.make.graphics({ x: 0, y: 0, add: false });
        
        // 深空背景
        graphics.fillGradientStyle(0x000000, 0x000000, 0x000033, 0x000033, 1);
        graphics.fillRect(0, 0, 800, 500);
        
        // 星星
        graphics.fillStyle(0xFFFFFF);
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * 800;
            const y = Math.random() * 500;
            const size = Math.random() * 2 + 1;
            graphics.fillCircle(x, y, size);
        }
        
        // 霓虹光带
        graphics.lineStyle(3, 0xFF00FF, 0.6);
        graphics.beginPath();
        graphics.moveTo(0, 480);
        for (let i = 0; i <= 800; i += 50) {
            graphics.lineTo(i, 480 + Math.sin(i * 0.02) * 20);
        }
        graphics.strokePath();
        
        // 荧光跑道
        graphics.fillStyle(0x00FFFF, 0.3);
        graphics.fillRect(0, 500, 800, 100);
        
        graphics.lineStyle(2, 0x00FFFF, 0.8);
        graphics.beginPath();
        graphics.moveTo(0, 500);
        graphics.lineTo(800, 500);
        graphics.strokePath();
        
        graphics.generateTexture('bg-space', 800, 600);
        graphics.destroy();
    }
    
    create() {
        this.scene.start('MenuScene');
    }
}
