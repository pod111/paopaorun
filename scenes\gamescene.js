class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.physicsEngine = new BalloonPhysics(GAME_CONFIG);
    }
    
    create() {
        this.width = this.scale.width;
        this.height = this.scale.height;
        this.groundY = GAME_CONFIG.GAME.GROUND_Y;
        
        // 游戏状态
        this.startTime = Date.now();
        this.survivalTime = 0;
        this.gameSpeed = 0;
        this.distance = 0;
        
        // 创建背景
        this.createBackground();
        
        // 创建地面
        this.createGround();
        
        // 创建气球
        this.createBalloon();
        
        // 创建障碍物组
        this.pits = this.add.group();
        this.spikes = this.add.group();
        
        // 创建收集物组
        this.bubbles = this.add.group();
        this.coins = this.add.group();
        this.hearts = this.add.group();
        this.props = this.add.group();
        
        // 创建顶部限高层
        this.createCeiling();
        
        // 创建UI
        this.createHUD();
        
        // 输入处理
        this.input.on('pointerdown', () => this.jump());
        
        // 生成定时器
        this.spawnTimer = 0;
        this.lastSpawnX = this.width;
        
        // 粒子效果
        this.createParticles();
        
        // 更新最高分
        this.highScore = localStorage.getItem('balloonHighScore') || 0;
    }
    
    createBackground() {
        this.bgImage = this.add.image(this.width / 2, this.height / 2, 'bg-grassland');
        this.bgImage.setDisplaySize(this.width, this.height);
    }
    
    createGround() {
        this.groundGraphics = this.add.graphics();
        this.drawGround();
    }
    
    drawGround() {
        this.groundGraphics.clear();
        
        // 根据当前背景选择地面颜色
        const bg = this.physicsEngine.getCurrentBackground(this.survivalTime);
        let groundColor = 0x7CFC00;
        
        switch(bg.name) {
            case 'grassland': groundColor = 0x7CFC00; break;
            case 'desert': groundColor = 0xF4A460; break;
            case 'city': groundColor = 0x696969; break;
            case 'space': groundColor = 0x00FFFF; break;
        }
        
        this.groundGraphics.fillStyle(groundColor);
        this.groundGraphics.fillRect(0, this.groundY, this.width, this.height - this.groundY);
    }
    
    createBalloon() {
        const color = Phaser.Utils.Array.GetRandom(GAME_CONFIG.BALLOON.COLORS);
        
        this.balloon = this.add.image(
            this.physicsEngine.x,
            this.physicsEngine.y,
            'balloon-base'
        );
        this.balloon.setTint(color);
        this.updateBalloonScale();
        
        // 气球发光效果
        this.balloonGlow = this.add.image(this.balloon.x, this.balloon.y, 'balloon-base');
        this.balloonGlow.setTint(color);
        this.balloonGlow.setAlpha(0.3);
        this.balloonGlow.setScale(this.balloon.scaleX * 1.2);
    }
    
    updateBalloonScale() {
        const scale = this.physicsEngine.diameter / 2;
        this.balloon.setScale(scale);
        if (this.balloonGlow) {
            this.balloonGlow.setScale(scale * 1.2);
        }
    }
    
    createCeiling() {
        this.ceilingY = 80;
        this.ceilingGraphics = this.add.graphics();
        this.drawCeiling();
    }
    
    drawCeiling() {
        this.ceilingGraphics.clear();
        
        // 绘制顶部钉子
        this.ceilingGraphics.fillStyle(0x666666);
        for (let x = 0; x < this.width; x += 30) {
            this.ceilingGraphics.beginPath();
            this.ceilingGraphics.moveTo(x, this.ceilingY);
            this.ceilingGraphics.lineTo(x + 15, this.ceilingY + 25);
            this.ceilingGraphics.lineTo(x + 30, this.ceilingY);
            this.ceilingGraphics.closePath();
            this.ceilingGraphics.fillPath();
        }
    }
    
    createHUD() {
        const padding = 20;
        const top = 10;
        
        // 时间
        this.timeText = this.add.text(padding, top, '时间: 0.0s', {
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            color: '#333333',
            backgroundColor: '#FFFFFFAA',
            padding: { x: 8, y: 4 }
        });
        
        // 生命值
        this.lifeText = this.add.text(padding + 150, top, '❤️ × 1', {
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            color: '#FF6B6B',
            backgroundColor: '#FFFFFFAA',
            padding: { x: 8, y: 4 }
        });
        
        // 直径
        this.diameterText = this.add.text(padding + 280, top, '直径: 2', {
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            color: '#4ECDC4',
            backgroundColor: '#FFFFFFAA',
            padding: { x: 8, y: 4 }
        });
        
        // 金币
        this.coinText = this.add.text(padding + 420, top, '🪙 × 0', {
            fontSize: '20px',
            fontFamily: 'Arial, sans-serif',
            color: '#FFD700',
            backgroundColor: '#FFFFFFAA',
            padding: { x: 8, y: 4 }
        });
        
        // 道具倒计时
        this.propText = this.add.text(this.width / 2, 50, '', {
            fontSize: '18px',
            fontFamily: 'Arial, sans-serif',
            color: '#FFFFFF',
            backgroundColor: '#4ECDC4AA',
            padding: { x: 12, y: 6 }
        });
        this.propText.setOrigin(0.5);
        this.propText.setVisible(false);
    }
    
    createParticles() {
        // 爆炸粒子
        this.explodeParticles = this.add.particles(0, 0, 'balloon-base', {
            speed: { min: 100, max: 300 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.5, end: 0 },
            alpha: { start: 1, end: 0 },
            lifespan: 500,
            gravityY: 200,
            quantity: 20,
            emitting: false
        });
        
        // 收集粒子
        this.collectParticles = this.add.particles(0, 0, 'coin', {
            speed: { min: 50, max: 150 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.5, end: 0 },
            alpha: { start: 1, end: 0 },
            lifespan: 300,
            quantity: 8,
            emitting: false
        });
    }
    
    jump() {
        if (this.physicsEngine.jump(Date.now())) {
            // 跳跃动画
            this.tweens.add({
                targets: this.balloon,
                scaleX: this.balloon.scaleX * 0.9,
                scaleY: this.balloon.scaleY * 1.1,
                duration: 100,
                yoyo: true
            });
        }
    }
    
    update(time, delta) {
        const dt = delta / 1000;
        
        // 更新生存时间
        this.survivalTime = (Date.now() - this.startTime) / 1000;
        
        // 更新物理
        this.physicsEngine.updateHorizontalVelocity(dt);
        this.physicsEngine.updateVerticalPosition(dt);
        this.physicsEngine.updateInvulnerable(dt);
        this.physicsEngine.updateProps();
        
        // 更新气球位置
        this.balloon.x = this.physicsEngine.x;
        this.balloon.y = this.physicsEngine.y;
        
        // 更新发光效果
        if (this.balloonGlow) {
            this.balloonGlow.x = this.balloon.x;
            this.balloonGlow.y = this.balloon.y;
            
            // 无敌闪烁
            if (this.physicsEngine.invulnerable > 0) {
                const alpha = Math.sin(time * 0.02) * 0.3 + 0.3;
                this.balloonGlow.setAlpha(alpha);
                this.balloon.setAlpha(0.7);
            } else {
                this.balloonGlow.setAlpha(0.3);
                this.balloon.setAlpha(1);
            }
        }
        
        // 移动游戏世界
        this.gameSpeed = this.physicsEngine.vx;
        this.distance += this.gameSpeed * dt;
        
        // 更新背景
        this.updateBackground();
        
        // 生成障碍物和收集物
        this.spawnObjects(dt);
        
        // 更新所有对象位置
        this.updateWorldObjects(dt);
        
        // 碰撞检测
        this.checkCollisions();
        
        // 更新UI
        this.updateHUD();
        
        // 检查游戏结束
        if (this.physicsEngine.isDead) {
            this.gameOver();
        }
    }
    
    updateBackground() {
        const bg = this.physicsEngine.getCurrentBackground(this.survivalTime);
        const textureKey = `bg-${bg.name}`;
        
        if (this.bgImage.texture.key !== textureKey) {
            this.bgImage.setTexture(textureKey);
            this.drawGround();
            this.drawCeiling();
        }
    }
    
    spawnObjects(dt) {
        this.spawnTimer += dt;
        
        const stage = this.physicsEngine.getDifficultyStage(this.survivalTime);
        const spawnInterval = stage.pitGap / (this.gameSpeed + 100);
        
        if (this.spawnTimer >= spawnInterval) {
            this.spawnTimer = 0;
            this.spawnPitAndItems(stage);
        }
    }
    
    spawnPitAndItems(stage) {
        const spawnX = this.width + 100;
        const pitWidth = stage.pitWidth + Math.random() * 50;
        
        // 创建坑洞
        const pit = this.add.rectangle(spawnX + pitWidth / 2, this.groundY + 50, pitWidth, 150, 0x000000);
        this.pits.add(pit);
        
        // 坑洞内的钉子
        for (let x = spawnX; x < spawnX + pitWidth; x += 25) {
            const spike = this.add.image(x, this.groundY + 20, 'spike');
            spike.setTint(0x444444);
            this.spikes.add(spike);
        }
        
        // 在坑洞前生成收集物
        this.spawnCollectibles(spawnX - 100, pitWidth);
    }
    
    spawnCollectibles(x, pitWidth) {
        const stage = this.physicsEngine.getDifficultyStage(this.survivalTime);
        
        // 决定是否生成数值泡泡（难度越高概率越高）
        const bubbleChance = Math.min(0.3 + this.survivalTime / 100, 0.7);
        
        if (Math.random() < bubbleChance) {
            // 选择泡泡类型
            let bubbleType;
            if (this.survivalTime > 30 && Math.random() < 0.4) {
                // 高难度时更多×2/÷2
                bubbleType = Math.random() < 0.5 ? '×2' : '÷2';
            } else {
                bubbleType = Math.random() < 0.5 ? '+1' : '-1';
            }
            
            // 根据类型决定位置
            const isAir = (bubbleType === '×2' || bubbleType === '÷2');
            const y = isAir 
                ? this.groundY - this.physicsEngine.radius * 2 - 50 - Math.random() * 50
                : this.groundY - this.physicsEngine.radius - 10;
            
            const bubble = this.add.image(x, y, `bubble-${bubbleType}`);
            bubble.bubbleType = bubbleType;
            bubble.isAir = isAir;
            this.bubbles.add(bubble);
        }
        
        // 生成金币
        const coinCount = Math.floor(Math.random() * 3) + 1;
        for (let i = 0; i < coinCount; i++) {
            const coinY = Math.random() < 0.5 
                ? this.groundY - this.physicsEngine.radius - 20
                : this.groundY - this.physicsEngine.radius * 2 - 80;
            const coin = this.add.image(x + i * 40, coinY, 'coin');
            this.coins.add(coin);
        }
        
        // 随机生成红心（概率较低）
        if (Math.random() < 0.1) {
            const heartY = this.groundY - this.physicsEngine.radius * 2 - 60;
            const heart = this.add.image(x + 50, heartY, 'heart');
            this.hearts.add(heart);
        }
        
        // 随机生成道具（如果有解锁）
        const unlockedProp = this.physicsEngine.checkUnlockProp();
        if (unlockedProp && Math.random() < 0.05) {
            const propY = this.groundY - this.physicsEngine.radius * 2 - 100;
            const prop = this.add.image(x + pitWidth / 2, propY, `prop-${unlockedProp.effect}`);
            prop.propData = unlockedProp;
            this.props.add(prop);
        }
    }
    
    updateWorldObjects(dt) {
        const moveDistance = this.gameSpeed * dt;
        
        // 移动坑洞
        this.pits.children.entries.forEach(pit => {
            pit.x -= moveDistance;
        });
        
        // 移动钉子
        this.spikes.children.entries.forEach(spike => {
            spike.x -= moveDistance;
        });
        
        // 移动泡泡
        this.bubbles.children.entries.forEach(bubble => {
            bubble.x -= moveDistance;
        });
        
        // 移动金币
        this.coins.children.entries.forEach(coin => {
            coin.x -= moveDistance;
        });
        
        // 移动红心
        this.hearts.children.entries.forEach(heart => {
            heart.x -= moveDistance;
        });
        
        // 移动道具
        this.props.children.entries.forEach(prop => {
            prop.x -= moveDistance;
        });
        
        // 清理超出屏幕的对象
        this.cleanupObjects();
    }
    
    cleanupObjects() {
        const cleanup = (group) => {
            group.children.entries.forEach(obj => {
                if (obj.x < -100) {
                    group.remove(obj, true, true);
                }
            });
        };
        
        cleanup(this.pits);
        cleanup(this.spikes);
        cleanup(this.bubbles);
        cleanup(this.coins);
        cleanup(this.hearts);
        cleanup(this.props);
    }
    
    checkCollisions() {
        const balloonRadius = this.physicsEngine.radius;
        const balloonBounds = {
            x: this.balloon.x,
            y: this.balloon.y,
            radius: balloonRadius
        };
        
        // 检查坑洞碰撞
        this.pits.children.entries.forEach(pit => {
            if (this.checkRectCollision(balloonBounds, pit)) {
                this.handleExplosion();
            }
        });
        
        // 检查顶部钉子碰撞
        if (this.balloon.y - balloonRadius <= this.ceilingY + 25) {
            this.handleExplosion();
        }
        
        // 检查泡泡收集
        this.bubbles.children.entries.forEach(bubble => {
            if (this.checkCircleCollision(balloonBounds, { x: bubble.x, y: bubble.y, radius: 25 })) {
                this.collectBubble(bubble);
            }
        });
        
        // 检查金币收集
        this.coins.children.entries.forEach(coin => {
            if (this.checkCircleCollision(balloonBounds, { x: coin.x, y: coin.y, radius: 15 })) {
                this.collectCoin(coin);
            }
        });
        
        // 检查红心收集
        this.hearts.children.entries.forEach(heart => {
            if (this.checkCircleCollision(balloonBounds, { x: heart.x, y: heart.y, radius: 15 })) {
                this.collectHeart(heart);
            }
        });
        
        // 检查道具收集
        this.props.children.entries.forEach(prop => {
            if (this.checkCircleCollision(balloonBounds, { x: prop.x, y: prop.y, radius: 20 })) {
                this.collectProp(prop);
            }
        });
    }
    
    checkRectCollision(circle, rect) {
        const closestX = Math.max(rect.x - rect.width / 2, Math.min(circle.x, rect.x + rect.width / 2));
        const closestY = Math.max(rect.y - rect.height / 2, Math.min(circle.y, rect.y + rect.height / 2));
        
        const distanceX = circle.x - closestX;
        const distanceY = circle.y - closestY;
        
        return (distanceX * distanceX + distanceY * distanceY) < (circle.radius * circle.radius);
    }
    
    checkCircleCollision(c1, c2) {
        const dx = c1.x - c2.x;
        const dy = c1.y - c2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < (c1.radius + c2.radius);
    }
    
    handleExplosion() {
        const respawned = this.physicsEngine.explode();
        
        if (respawned) {
            // 播放爆炸效果
            this.explodeParticles.emitParticleAt(this.balloon.x, this.balloon.y);
            
            // 屏幕闪红
            this.cameras.main.flash(300, 255, 0, 0);
            
            // 复活位置
            this.physicsEngine.respawn(100);
        }
    }
    
    collectBubble(bubble) {
        const result = this.physicsEngine.applyBubble(bubble.bubbleType);
        if (result) {
            this.updateBalloonScale();
            this.showFloatingText(bubble.x, bubble.y, bubble.bubbleType, '#4ECDC4');
            
            // 缩放动画
            this.tweens.add({
                targets: this.balloon,
                scaleX: this.balloon.scaleX * 1.1,
                scaleY: this.balloon.scaleY * 1.1,
                duration: 100,
                yoyo: true
            });
        }
        
        this.bubbles.remove(bubble, true, true);
    }
    
    collectCoin(coin) {
        this.physicsEngine.addCoins(1);
        this.collectParticles.emitParticleAt(coin.x, coin.y);
        this.coins.remove(coin, true, true);
    }
    
    collectHeart(heart) {
        this.physicsEngine.addLife();
        this.showFloatingText(heart.x, heart.y, '+1 ❤️', '#FF6B6B');
        this.hearts.remove(heart, true, true);
    }
    
    collectProp(prop) {
        this.physicsEngine.activateProp(prop.propData);
        this.showFloatingText(prop.x, prop.y, prop.propData.name, '#FFD93D');
        this.props.remove(prop, true, true);
    }
    
    showFloatingText(x, y, text, color) {
        const floatingText = this.add.text(x, y, text, {
            fontSize: '24px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: color
        });
        floatingText.setOrigin(0.5);
        
        this.tweens.add({
            targets: floatingText,
            y: y - 50,
            alpha: 0,
            duration: 800,
            onComplete: () => floatingText.destroy()
        });
    }
    
    updateHUD() {
        this.timeText.setText(`时间: ${this.survivalTime.toFixed(1)}s`);
        this.lifeText.setText(`❤️ × ${this.physicsEngine.life}`);
        this.diameterText.setText(`直径: ${this.physicsEngine.diameter}`);
        this.coinText.setText(`🪙 × ${this.physicsEngine.coins}`);
        
        // 更新道具倒计时
        if (this.physicsEngine.activeProp) {
            const remaining = Math.ceil((this.physicsEngine.propEndTime - Date.now()) / 1000);
            this.propText.setText(`${this.physicsEngine.activeProp.name}: ${remaining}s`);
            this.propText.setVisible(true);
        } else {
            this.propText.setVisible(false);
        }
    }
    
    gameOver() {
        // 保存最高分
        if (this.survivalTime > this.highScore) {
            localStorage.setItem('balloonHighScore', this.survivalTime);
        }
        
        // 跳转到结算场景
        this.scene.start('GameOverScene', {
            survivalTime: this.survivalTime,
            coins: this.physicsEngine.coins,
            maxDiameter: this.physicsEngine.maxDiameter,
            maxLife: this.physicsEngine.maxLife,
            highScore: Math.max(this.highScore, this.survivalTime)
        });
    }
}
