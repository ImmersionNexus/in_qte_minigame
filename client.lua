local isMinigameActive = false
local currentCallback = nil

-- ========================================
-- EXPORTS / メイン関数
-- ========================================

---@param difficulty number 難易度レベル (1-5)
---@param cb function コールバック関数 (success: boolean)
local function StartQTE(difficulty, cb)
    if isMinigameActive then
        if cb then cb(false) end
        return
    end
    
    difficulty = difficulty or Config.DefaultDifficulty
    
    if not Config.Difficulties[difficulty] then
        print('^1[in_qte_minigame] Invalid difficulty level: ' .. tostring(difficulty) .. '^0')
        if cb then cb(false) end
        return
    end
    
    isMinigameActive = true
    currentCallback = cb
    
    -- 使用するキーを難易度に応じて制限
    local keyCount = Config.Difficulties[difficulty].keyCount or #Config.Keys
    local availableKeys = {}
    for i = 1, math.min(keyCount, #Config.Keys) do
        table.insert(availableKeys, Config.Keys[i])
    end
    
    -- フォーカスをNUIに移す
    SetNuiFocus(true, true)
    SetNuiFocusKeepInput(false)
    
    -- NUIにゲーム開始を通知
    SendNUIMessage({
        action = 'startGame',
        difficulty = difficulty,
        config = Config.Difficulties[difficulty],
        keys = availableKeys,
        uiConfig = Config.UI
    })
end

-- Export登録
exports('Start', StartQTE)

-- Promise版
exports('StartAsync', function(difficulty)
    local p = promise.new()
    StartQTE(difficulty, function(success)
        p:resolve(success)
    end)
    return Citizen.Await(p)
end)

-- ========================================
-- NUI CALLBACKS
-- ========================================

RegisterNUICallback('gameResult', function(data, cb)
    cb('ok')
    
    SetNuiFocus(false, false)
    isMinigameActive = false
    
    if currentCallback then
        currentCallback(data.success == true)
        currentCallback = nil
    end
end)

RegisterNUICallback('closeGame', function(data, cb)
    cb('ok')
    
    SetNuiFocus(false, false)
    isMinigameActive = false
    
    if currentCallback then
        currentCallback(false)
        currentCallback = nil
    end
end)

-- ========================================
-- COMMANDS (テスト用)
-- ========================================

RegisterCommand('qte', function(source, args)
    local difficulty = tonumber(args[1]) or Config.DefaultDifficulty
    
    StartQTE(difficulty, function(success)
        if success then
            print('^2[in_qte_minigame] SUCCESS! ^0')
        else
            print('^1[in_qte_minigame] FAILED! ^0')
        end
    end)
end, false)

-- ========================================
-- CLEANUP
-- ========================================

AddEventHandler('onResourceStop', function(resourceName)
    if GetCurrentResourceName() == resourceName then
        SetNuiFocus(false, false)
    end
end)
