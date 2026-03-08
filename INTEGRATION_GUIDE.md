# ShopSaaS 共用模块集成指南

## 概述

本指南说明如何在 shopsaas 中使用新创建的共用模块（session、i18n、navigation），以及如何逐步迁移现有页面。

## 新创建的文件

```
public/
├── js/
│   ├── session.js          # 会话管理（294 行）
│   ├── i18n.js             # 国际化管理（105 行）
│   ├── navigation.js       # 导航管理（89 行）
│
├── layout.html             # 共用布局参考模板
├── REFACTORING_SUMMARY.md  # 重构总结文档
```

## 已重构的页面

### 1. dashboard.html ✓
- 移除了重复的 sidebar 代码
- 使用 `session.init()` 替代本地 `ensureAuth()`
- 使用全局 `i18n` 对象
- 使用 `navigation.render('dashboard')`

### 2. billing.html ✓
- 移除了重复的 sidebar 代码
- 使用 `session.init()`
- 使用全局 `i18n` 对象
- 使用 `navigation.render('billing')`

### 3. ai-assistant.html ✓
- 移除了重复的 sidebar 代码
- 使用 `session.init()`
- 使用全局 `i18n` 对象
- 使用 `navigation.render('ai-assistant')`

### 4. shops.html ✓
- 移除了重复的 sidebar 代码
- 使用 `session.init()`
- 使用全局 `i18n` 对象
- 使用 `navigation.render('shops')`

### 5. create-shop.html ✓
- 移除了重复的 sidebar 代码
- 使用 `session.init()`
- 使用全局 `i18n` 对象
- 注意：此页面没有导航菜单

## 快速开始

### 步骤 1：验证模块加载

在浏览器控制台中检查全局对象是否已加载：
```javascript
console.log(session);        // SessionManager 实例
console.log(i18n);           // I18nManager 实例
console.log(navigation);     // NavigationManager 实例
```

### 步骤 2：测试会话管理
```javascript
// 检查当前用户
console.log(session.getUser());

// 检查登录状态
console.log(session.isLoggedIn());

// 切换语言
i18n.toggleLanguage('zh');

// 获取翻译
console.log(_t('nav_dashboard'));
```

### 步骤 3：在新页面中使用

**3a. 导入模块**
```html
<script src="/js/session.js"></script>
<script src="/js/i18n.js"></script>
<script src="/js/navigation.js"></script>
```

**3b. 添加导航菜单容器**
```html
<nav class="flex flex-col gap-4 flex-1">
    <div class="flex flex-col gap-2" id="nav-menu"></div>
</nav>
```

**3c. 注册翻译**
```javascript
const myPageTranslations = {
    en: {
        nav_dashboard: "Dashboard",
        nav_shops: "Shops",
        nav_billing: "Billing",
        nav_ai_assistant: "AI Assistant",
        logout_title: "Logout",
        page_title: "My Page Title",
        // ...
    },
    zh: {
        nav_dashboard: "仪表盘",
        nav_shops: "店铺管理",
        nav_billing: "计费中心",
        nav_ai_assistant: "AI 助手",
        logout_title: "登出",
        page_title: "我的页面标题",
        // ...
    }
};

i18n.registerTranslations(myPageTranslations);
```

**3d. 初始化页面**
```javascript
async function initPage() {
    // 初始化会话
    const isLoggedIn = await session.init();
    if (!isLoggedIn) return;

    // 渲染导航（可选）
    navigation.render('my-page');

    // 更新所有 i18n 内容
    i18n.updateContent();

    // 加载页面数据
    await loadPageData();
}

// 页面启动时调用
initPage();
```

## 模块 API 参考

### SessionManager (session.js)

```javascript
// 初始化会话，返回是否登录成功
await session.init() → boolean

// 获取当前用户对象
session.getUser() → { id, email, name, ... }

// 检查是否已登录
session.isLoggedIn() → boolean

// 更新 UI 用户信息
session.updateUserProfile()

// 使用模拟用户（开发环境）
session.useMockUser()

// 执行登出
await session.logout()

// 全局登出函数
logout() // 可直接在 onclick 中使用
```

### I18nManager (i18n.js)

```javascript
// 注册翻译（可多次调用，内容会合并）
i18n.registerTranslations({
    en: { key1: "...", key2: "..." },
    zh: { key1: "...", key2: "..." }
})

// 翻译单个键
i18n.t('key', 'default_value') → string

// 获取当前语言代码
i18n.getCurrentLang() → 'en' | 'zh'

// 切换语言（不传参则 en/zh 互换）
i18n.toggleLanguage(lang?: 'en' | 'zh')

// 更新页面所有 i18n 内容
i18n.updateContent()

// 获取当前语言的所有翻译
i18n.getAllTranslations() → object

// 全局翻译函数
_t('key', 'default') → string

// 全局语言切换函数
toggleLanguage() // 可直接在 onclick 中使用
```

### NavigationManager (navigation.js)

```javascript
// 渲染导航菜单（自动高亮指定页面）
navigation.render(activePage?: string)

// 手动设置活跃页面
navigation.setActive('page-id')

// 获取所有导航项
navigation.getItems() → array
```

## 常见集成场景

### 场景 1：添加新的后台页面

```html
<!DOCTYPE html>
<html>
<head>
    <title>New Page</title>
    <!-- ... 样式 ... -->
</head>
<body>
<div class="flex min-h-screen">
    <!-- Sidebar -->
    <aside class="w-64 ...">
        <div id="nav-menu"></div>
        <!-- 用户信息部分 -->
    </aside>

    <!-- Main Content -->
    <main class="flex-1">
        <div id="page-content"></div>
    </main>
</div>

<!-- 模块导入 -->
<script src="/js/session.js"></script>
<script src="/js/i18n.js"></script>
<script src="/js/navigation.js"></script>

<!-- 页面脚本 -->
<script>
const translations = {
    en: { /* ... */ },
    zh: { /* ... */ }
};
i18n.registerTranslations(translations);

async function initPage() {
    const isLoggedIn = await session.init();
    if (!isLoggedIn) return;

    navigation.render('my-page');
    i18n.updateContent();

    // 加载数据...
}

initPage();
</script>
</body>
</html>
```

### 场景 2：从本地 i18n 迁移到全局 i18n

**之前：**
```javascript
const translations = { /* ... */ };
let currentLang = localStorage.getItem('preferredLang') || 'en';

function toggleLanguage() {
    currentLang = currentLang === 'en' ? 'zh' : 'en';
    updateContent();
}

function _t(key) {
    return translations[currentLang][key] || key;
}

function updateContent() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = _t(el.getAttribute('data-i18n'));
    });
}
```

**之后：**
```javascript
i18n.registerTranslations(translations);
// 使用全局 i18n 对象和函数
```

### 场景 3：处理语言切换时的数据重新加载

```javascript
// 定义语言变化时的处理
window.onLanguageChange = function() {
    // 重新加载页面特定的数据
    loadPageData();
};

// 当用户切换语言时，此函数会被自动调用
```

### 场景 4：在开发环境中测试

```javascript
// 如果认证失败，会自动启用测试模式
// 您会看到一个黄色的 "TEST MODE" 指示器

// 手动启用测试模式
session.useMockUser();

// 现在可以测试整个页面功能，无需真实的后端
```

## 故障排查

### 问题 1：菜单没有显示

**检查清单：**
1. 确保导入了 `navigation.js`
2. 确保 HTML 中有 `<div id="nav-menu"></div>`
3. 确保调用了 `navigation.render()`
4. 打开浏览器控制台检查错误

```javascript
// 调试代码
console.log('Navigation items:', navigation.getItems());
console.log('Nav menu element:', document.getElementById('nav-menu'));
```

### 问题 2：翻译不显示

**检查清单：**
1. 确保注册了翻译：`i18n.registerTranslations(...)`
2. 确保调用了 `i18n.updateContent()`
3. 确保 HTML 元素有正确的 `data-i18n` 属性
4. 检查翻译键名是否匹配

```javascript
// 调试代码
console.log('Current language:', i18n.getCurrentLang());
console.log('All translations:', i18n.getAllTranslations());
console.log('Translated text:', _t('some_key'));
```

### 问题 3：用户信息不显示

**检查清单：**
1. 确保调用了 `session.init()`
2. 检查 `/api/user` 端点是否返回有效数据
3. 检查是否有 `id="user-name-display"` 和 `id="user-email-display"` 元素
4. 检查开发模式是否启用

```javascript
// 调试代码
console.log('User data:', session.getUser());
console.log('Is logged in:', session.isLoggedIn());
```

## 性能优化

### 1. 脚本加载顺序很重要

```html
<!-- 正确顺序 -->
<script src="/js/session.js"></script>
<script src="/js/i18n.js"></script>
<script src="/js/navigation.js"></script>
<!-- 现在可以使用这些模块 -->
<script>
    i18n.registerTranslations(...);
</script>
```

### 2. 避免重复翻译注册

```javascript
// 不好：每次都注册
function updatePage() {
    i18n.registerTranslations(translations);
    // ...
}

// 好：只在初始化时注册一次
async function initPage() {
    i18n.registerTranslations(translations);
    // ...
}
```

### 3. 使用 `onLanguageChange` 钩子避免不必要的重新加载

```javascript
// 对于不需要重新加载数据的页面
window.onLanguageChange = function() {
    // 可以为空或处理特定逻辑
};
```

## 最佳实践

1. **总是在初始化时调用 `session.init()`**
   - 确保检查返回值
   - 如果未登录则尽早返回

2. **使用 `data-i18n` 属性进行所有文本翻译**
   - 易于维护
   - 与 `i18n.updateContent()` 自动配合

3. **在 `initPage()` 函数中统一初始化逻辑**
   - 清晰的启动流程
   - 易于调试

4. **为每个页面单独维护翻译**
   - 便于拆分功能
   - 翻译键可以简化（无需加前缀）

5. **使用全局函数在 HTML onclick 中**
   ```html
   <button onclick="logout()">Logout</button>
   <button onclick="toggleLanguage()">Toggle Language</button>
   ```

## 迁移检查清单

当迁移现有页面时：

- [ ] 导入三个模块脚本
- [ ] 移除本地的 `ensureAuth()` 函数
- [ ] 移除本地的 `toggleLanguage()` 和 `updateContent()` 函数
- [ ] 移除本地的 `_t()` 函数
- [ ] 移除硬编码的 sidebar 导航菜单
- [ ] 添加 `<div id="nav-menu"></div>`
- [ ] 注册页面翻译：`i18n.registerTranslations(translations)`
- [ ] 创建 `initPage()` 函数
- [ ] 调用 `initPage()`
- [ ] 在浏览器中测试：菜单、翻译、用户信息
- [ ] 测试语言切换
- [ ] 测试退出登录

## 下一步

- 考虑迁移其他页面（如 login.html, pricing.html 等）
- 提取通用的 CSS 类到共用样式表
- 创建通用组件库（modal、form、table 等）
- 考虑使用 TypeScript 增强类型安全

---

**最后修改时间：** 2024-11-29
**版本：** 1.0
**维护者：** Claude Code
