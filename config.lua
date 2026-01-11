Config = {}

-- ========================================
-- QTE MINIGAME CONFIGURATION
-- ========================================

-- 使用するキー
Config.Keys = { 'E', 'Q', 'R', 'F', 'G', 'H' }

-- 難易度プリセット
Config.Difficulties = {
    [1] = { -- Easy
        name = "EASY",
        requiredSuccess = 4,      -- 成功必要回数
        timePerKey = 2000,        -- キーあたりの制限時間(ms)
        shrinkSpeed = 1.0,        -- 円の縮小速度
        keyCount = 4,             -- 使用キー数（E,Q,R,Fのみ）
    },
    
    [2] = { -- Normal
        name = "NORMAL",
        requiredSuccess = 6,
        timePerKey = 1500,
        shrinkSpeed = 1.3,
        keyCount = 5,
    },
    
    [3] = { -- Hard
        name = "HARD",
        requiredSuccess = 8,
        timePerKey = 1200,
        shrinkSpeed = 1.6,
        keyCount = 6,
    },
    
    [4] = { -- Nightmare
        name = "NIGHTMARE",
        requiredSuccess = 10,
        timePerKey = 1000,
        shrinkSpeed = 2.0,
        keyCount = 6,
    },
    
    [5] = { -- CIEL
        name = "CIEL",
        requiredSuccess = 12,
        timePerKey = 800,
        shrinkSpeed = 2.5,
        keyCount = 6,
    },
}

-- デフォルト難易度
Config.DefaultDifficulty = 2

-- UI設定
Config.UI = {
    fadeInDuration = 300,
    fadeOutDuration = 200,
}
