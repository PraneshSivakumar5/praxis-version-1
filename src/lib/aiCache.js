export const aiCache = {
    set: (key, value, ttlMs) => {
        try {
            const item = {
                value,
                expiry: new Date().getTime() + ttlMs,
            }
            localStorage.setItem(`praxis_ai_cache_${key}`, JSON.stringify(item))
        } catch (e) {
            console.error("Failed to write to AI cache", e)
        }
    },
    get: (key) => {
        try {
            const itemStr = localStorage.getItem(`praxis_ai_cache_${key}`)
            if (!itemStr) return null
            
            const item = JSON.parse(itemStr)
            if (new Date().getTime() > item.expiry) {
                localStorage.removeItem(`praxis_ai_cache_${key}`)
                return null
            }
            return item.value
        } catch (e) {
            console.error("Failed to read from AI cache", e)
            return null
        }
    },
    remove: (key) => {
        localStorage.removeItem(`praxis_ai_cache_${key}`)
    }
}
