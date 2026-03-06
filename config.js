const GAME_CONFIG = {
    // 物理常量
    PHYSICS: {
        FORWARD_FORCE: 10,
        GRAVITY: 800,
        JUMP_SPEED: -400,
        JUMP_COOLDOWN: 500,
        MIN_DIAMETER: 1,
        RESPAWN_INV_TIME: 2000,
        DT: 0.016
    },
    
    // 气球初始属性
    BALLOON: {
        INITIAL_RADIUS: 25,
        INITIAL_LIFE: 1,
        INITIAL_X: 100,
        COLORS: [0xFF6B6B, 0xFFD93D, 0x4ECDC4, 0x95E1D3]
    },
    
    // 游戏尺寸
    GAME: {
        WIDTH: 800,
        HEIGHT: 600,
        GROUND_Y: 500
    },
    
    // 难度阶段（秒）
    DIFFICULTY: {
        NOVICE: { start: 0, end: 10, pitGap: 400, pitWidth: 80 },
        BEGINNER: { start: 10, end: 30, pitGap: 300, pitWidth: 100 },
        INTERMEDIATE: { start: 30, end: 60, pitGap: 250, pitWidth: 130 },
        EXPERT: { start: 60, end: 120, pitGap: 200, pitWidth: 160 },
        EXTREME: { start: 120, end: Infinity, pitGap: 150, pitWidth: 200 }
    },
    
    // 背景切换时间（秒）
    BACKGROUNDS: {
        GRASSLAND: { start: 0, end: 20, name: 'grassland' },
        DESERT: { start: 20, end: 50, name: 'desert' },
        CITY: { start: 50, end: 100, name: 'city' },
        SPACE: { start: 100, end: Infinity, name: 'space' }
    },
    
    // 道具配置
    PROPS: [
        { id: 1, name: '气球之翼', cost: 10, duration: 8000, effect: 'fly' },
        { id: 2, name: '稳态控制器', cost: 30, duration: 10000, effect: 'stable' },
        { id: 3, name: '大小锁定', cost: 60, duration: 7000, effect: 'lock' },
        { id: 4, name: '磁力吸附', cost: 100, duration: 12000, effect: 'magnet' },
        { id: 5, name: '反向护盾', cost: 150, duration: 5000, effect: 'shield' }
    ],
    
    // 金币升级阈值
    COIN_THRESHOLDS: [10, 30, 60, 100, 150],
    
    // 点评文案
    COMMENTS: [
        { min: 0, max: 5, text: '气球刚起飞就炸了，建议先看新手教程~' },
        { min: 5, max: 15, text: '小气球还没适应，下次一定更远！' },
        { min: 15, max: 30, text: '勉强及格，躲避手速还得练！' },
        { min: 30, max: 60, text: '不错不错，超过60%玩家啦！' },
        { min: 60, max: 120, text: '跑酷大神！征服大半赛道！' },
        { min: 120, max: Infinity, text: '天花板级玩家！申请世界纪录吧！' }
    ]
};
