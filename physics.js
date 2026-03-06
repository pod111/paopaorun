class BalloonPhysics {
    constructor(config) {
        this.config = config;
        this.reset();
    }
    
    reset() {
        this.radius = this.config.BALLOON.INITIAL_RADIUS;
        this.diameter = this.radius * 2;
        this.mass = this.diameter;
        this.x = this.config.BALLOON.INITIAL_X;
        this.y = this.config.GAME.GROUND_Y - this.radius;
        this.vx = 0;
        this.vy = 0;
        this.life = this.config.BALLOON.INITIAL_LIFE;
        this.coins = 0;
        this.isJumping = false;
        this.isDead = false;
        this.invulnerable = 0;
        this.lastJumpTime = 0;
        
        // 道具状态
        this.activeProp = null;
        this.propEndTime = 0;
        this.isFlying = false;
        this.isStable = false;
        this.isLocked = false;
        this.hasMagnet = false;
        this.hasShield = false;
        
        // 记录最大值
        this.maxDiameter = this.diameter;
        this.maxLife = this.life;
    }
    
    // 计算加速度
    getAcceleration() {
        if (this.isStable) {
            return this.config.PHYSICS.FORWARD_FORCE / (this.config.BALLOON.INITIAL_RADIUS * 2);
        }
        return this.config.PHYSICS.FORWARD_FORCE / this.mass;
    }
    
    // 更新水平速度
    updateHorizontalVelocity(dt) {
        if (!this.isJumping) {
            const a = this.getAcceleration();
            this.vx += a * dt * 60;
        }
    }
    
    // 跳跃
    jump(currentTime) {
        if (this.isDead || this.isFlying) return false;
        if (this.isJumping) return false;
        if (currentTime - this.lastJumpTime < this.config.PHYSICS.JUMP_COOLDOWN) return false;
        
        this.vy = this.config.PHYSICS.JUMP_SPEED;
        this.isJumping = true;
        this.lastJumpTime = currentTime;
        return true;
    }
    
    // 更新垂直位置（重力）
    updateVerticalPosition(dt) {
        if (this.isFlying) {
            this.vy = 0;
            return;
        }
        
        this.vy += this.config.PHYSICS.GRAVITY * dt;
        this.y += this.vy * dt;
        
        // 地面碰撞
        const groundY = this.config.GAME.GROUND_Y - this.radius;
        if (this.y >= groundY) {
            this.y = groundY;
            this.vy = 0;
            this.isJumping = false;
        }
    }
    
    // 应用数值泡泡
    applyBubble(type) {
        if (this.isLocked) return;
        
        const oldDiameter = this.diameter;
        
        switch(type) {
            case '+1':
                this.diameter += 1;
                break;
            case '-1':
                this.diameter = Math.max(this.config.PHYSICS.MIN_DIAMETER, this.diameter - 1);
                break;
            case '×2':
                this.diameter *= 2;
                break;
            case '÷2':
                this.diameter = Math.max(this.config.PHYSICS.MIN_DIAMETER, Math.floor(this.diameter / 2));
                break;
        }
        
        this.radius = (this.diameter / 2) * this.config.BALLOON.INITIAL_RADIUS;
        this.mass = this.diameter;
        
        if (this.diameter > this.maxDiameter) {
            this.maxDiameter = this.diameter;
        }
        
        return { oldDiameter, newDiameter: this.diameter };
    }
    
    // 添加生命值
    addLife() {
        this.life++;
        if (this.life > this.maxLife) {
            this.maxLife = this.life;
        }
    }
    
    // 添加金币
    addCoins(amount) {
        this.coins += amount;
    }
    
    // 检查是否可解锁道具
    checkUnlockProp() {
        for (let i = 0; i < this.config.COIN_THRESHOLDS.length; i++) {
            if (this.coins >= this.config.COIN_THRESHOLDS[i]) {
                const prop = this.config.PROPS[i];
                if (prop && !this.hasUnlockedProp(prop.id)) {
                    return prop;
                }
            }
        }
        return null;
    }
    
    hasUnlockedProp(propId) {
        // 检查是否已解锁过该道具
        return false;
    }
    
    // 激活道具
    activateProp(prop) {
        this.activeProp = prop;
        this.propEndTime = Date.now() + prop.duration;
        
        switch(prop.effect) {
            case 'fly':
                this.isFlying = true;
                this.vy = 0;
                break;
            case 'stable':
                this.isStable = true;
                break;
            case 'lock':
                this.isLocked = true;
                break;
            case 'magnet':
                this.hasMagnet = true;
                break;
            case 'shield':
                this.hasShield = true;
                break;
        }
    }
    
    // 更新道具状态
    updateProps() {
        if (this.activeProp && Date.now() >= this.propEndTime) {
            this.deactivateProp();
        }
    }
    
    // 停用道具
    deactivateProp() {
        if (!this.activeProp) return;
        
        switch(this.activeProp.effect) {
            case 'fly':
                this.isFlying = false;
                break;
            case 'stable':
                this.isStable = false;
                break;
            case 'lock':
                this.isLocked = false;
                break;
            case 'magnet':
                this.hasMagnet = false;
                break;
            case 'shield':
                this.hasShield = false;
                break;
        }
        
        this.activeProp = null;
    }
    
    // 爆炸（受到伤害）
    explode() {
        if (this.invulnerable > 0 || this.hasShield) {
            return false;
        }
        
        this.life--;
        
        if (this.life > 0) {
            // 复活
            this.invulnerable = this.config.PHYSICS.RESPAWN_INV_TIME;
            return true; // 复活成功
        } else {
            // 真正死亡
            this.isDead = true;
            return false; // 死亡
        }
    }
    
    // 更新无敌时间
    updateInvulnerable(dt) {
        if (this.invulnerable > 0) {
            this.invulnerable -= dt * 1000;
            if (this.invulnerable < 0) this.invulnerable = 0;
        }
    }
    
    // 复活后的位置重置
    respawn(safeX) {
        this.x = safeX;
        this.y = this.config.GAME.GROUND_Y - this.radius;
        this.vy = 0;
        this.isJumping = false;
    }
    
    // 获取当前难度阶段
    getDifficultyStage(survivalTime) {
        const stages = Object.values(this.config.DIFFICULTY);
        for (const stage of stages) {
            if (survivalTime >= stage.start && survivalTime < stage.end) {
                return stage;
            }
        }
        return stages[stages.length - 1];
    }
    
    // 获取当前背景
    getCurrentBackground(survivalTime) {
        const bgs = Object.values(this.config.BACKGROUNDS);
        for (const bg of bgs) {
            if (survivalTime >= bg.start && survivalTime < bg.end) {
                return bg;
            }
        }
        return bgs[bgs.length - 1];
    }
}
