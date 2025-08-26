# 公共组件使用说明

## 组件目录结构

```
components/
├── custom-navbar/          # 自定义顶部导航栏
├── admin-tabbar/           # 管理员底部导航栏
├── search-bar/             # 搜索栏组件
├── pagination/             # 分页组件
└── pull-refresh/           # 下拉刷新组件
└── multi-level-selector/   # 多级联动选择器
```

## 主要组件使用方法

### 1. custom-navbar (自定义顶部导航栏)

**适用页面：** 所有管理员页面和公共页面

**配置方法：**
```json
// 在页面的 .json 文件中添加
{
  "navigationStyle": "custom",
  "usingComponents": {
    "custom-navbar": "/components/custom-navbar/custom-navbar"
  }
}
```

**使用方法：**
```xml
<custom-navbar title="页面标题" showBackButton="{{true}}" />
```

**属性说明：**
- `title`: 导航栏标题
- `showBackButton`: 是否显示返回按钮
- `showHomeButton`: 是否显示首页按钮

### 2. admin-tabbar (管理员底部导航栏)

**适用页面：** 管理员仪表盘类页面、个人资料页面

**配置方法：**
```json
// 在页面的 .json 文件中添加
{
  "usingComponents": {
    "admin-tabbar": "/components/admin-tabbar/admin-tabbar"
  }
}
```

**使用方法：**
```xml
<admin-tabbar active="dashboard" />
```

**属性说明：**
- `active`: 当前激活的标签页

### 3. search-bar (搜索栏组件)

**适用页面：** 各种管理页面（用户管理、车辆管理、酒店管理、会议管理、车辆分配等）

**配置方法：**
```json
{
  "usingComponents": {
    "search-bar": "/components/search-bar/search-bar"
  }
}
```

**使用方法：**
```xml
<search-bar 
  placeholder="搜索关键词"
  value="{{searchKeyword}}"
  real-time="{{true}}"
  debounce-time="{{300}}"
  bind:search="onSearch"
/>
```

**属性说明：**
- `placeholder`: 搜索框占位符文本
- `value`: 搜索框的值
- `real-time`: 是否启用实时搜索（防抖）
- `debounce-time`: 防抖延迟时间（毫秒）

**事件：**
- `search`: 搜索事件，包含 `{value, type}` 参数

### 4. pagination (分页组件)

**适用页面：** 各种列表管理页面

**配置方法：**
```json
{
  "usingComponents": {
    "pagination": "/components/pagination/pagination"
  }
}
```

**使用方法：**
```xml
<pagination 
  current-page="{{currentPage}}"
  total-pages="{{totalPages}}"
  total-count="{{totalCount}}"
  show-info="{{true}}"
  bind:change="onPageChange"
/>
```

**属性说明：**
- `current-page`: 当前页码
- `total-pages`: 总页数
- `total-count`: 总条数
- `show-info`: 是否显示分页信息

**事件：**
- `change`: 页码变化事件

### 5. pull-refresh (下拉刷新组件)

**适用页面：** 各种列表管理页面

**配置方法：**
```json
{
  "usingComponents": {
    "pull-refresh": "/components/pull-refresh/pull-refresh"
  }
}
```

**使用方法：**
```xml
<pull-refresh id="pullRefresh" bind:refresh="onPullDownRefresh">
  <scroll-view scroll-y="true" class="page-scroll-view">
    <!-- 页面内容 -->
  </scroll-view>
</pull-refresh>
```

**事件：**
- `refresh`: 下拉刷新事件

### 6. multi-level-selector (多级联动选择器)

**适用页面：** 需要进行二级联动筛选的页面，如通知管理。

**模式：** 目前为**单选模式**，每次选择都会替换之前的结果。

**配置方法：**
```json
// 在页面的 .json 文件中添加
{
  "usingComponents": {
    "multi-level-selector": "/components/multi-level-selector/multi-level-selector"
  }
}
```

**使用方法：**
```xml
<multi-level-selector 
  show="{{showSelector}}"
  selector-data="{{selectorData}}"
  bind:confirm="onSelectorConfirm"
  bind:cancel="onSelectorCancel"
/>
```

**属性说明：**
- `show`: 控制选择器的显示与隐藏
- `selector-data`: 选择器的数据源，格式为 `[{ conferenceId, conferenceName, participantTypes: [{ typeId, typeName }] }]`

**事件：**
- `confirm`: 用户点击确认后触发，返回 `{ conferences, types }`。在单选模式下，这两个数组都只包含一个或零个元素。
- `cancel`: 用户点击取消或遮罩层后触发。

## 页面布局标准

### 完整的管理员页面结构：

```xml
<custom-navbar title="页面标题" showBackButton="{{true}}" />
<pull-refresh id="pullRefresh" bind:refresh="onPullDownRefresh">
  <scroll-view scroll-y="true" class="page-scroll-view">
    <view class="container">
      <!-- 搜索栏 -->
      <search-bar 
        placeholder="搜索关键词"
        value="{{searchKeyword}}"
        bind:search="onSearch"
      />
      
      <!-- 页面内容 -->
      
      <!-- 分页组件 -->
      <pagination 
        current-page="{{currentPage}}"
        total-pages="{{totalPages}}"
        total-count="{{totalCount}}"
        bind:change="onPageChange"
      />
    </view>
  </scroll-view>
</pull-refresh>
<admin-tabbar active="dashboard" />
```

### 必要的样式类：

```css
.page-scroll-view {
  height: calc(100vh - 88rpx);
  background-color: #f6f7fb;
}

.container {
  padding: 30rpx;
  padding-bottom: 120rpx; /* 为底部导航条留出空间 */
  box-sizing: border-box;
}
```

## 注意事项

1. **导航栏配置：** 使用自定义导航栏时必须设置 `"navigationStyle": "custom"`
2. **组件引用：** 所有组件路径都相对于项目根目录
3. **下拉刷新：** 使用pull-refresh组件时，需要在页面JSON中设置 `"disableScroll": true`
4. **样式复用：** 建议使用统一的样式规范

## 页面配置模板

### 基础页面配置
```json
{
  "navigationBarTitleText": "页面标题",
  "navigationStyle": "custom",
  "usingComponents": {
    "custom-navbar": "/components/custom-navbar/custom-navbar"
  }
}
```

### 管理页面配置（包含搜索、分页、下拉刷新）
```json
{
  "navigationBarTitleText": "页面标题",
  "navigationStyle": "custom",
  "disableScroll": true,
  "usingComponents": {
    "custom-navbar": "/components/custom-navbar/custom-navbar",
    "search-bar": "/components/search-bar/search-bar",
    "pagination": "/components/pagination/pagination",
    "pull-refresh": "/components/pull-refresh/pull-refresh"
  }
}
```

### 管理员仪表盘页面配置
```json
{
  "navigationBarTitleText": "页面标题",
  "navigationStyle": "custom",
  "usingComponents": {
    "custom-navbar": "/components/custom-navbar/custom-navbar",
    "admin-tabbar": "/components/admin-tabbar/admin-tabbar"
  }
}
```

## 组件开发规范

1. 每个组件都应该有独立的文件夹
2. 组件文件夹内包含：`.wxml`、`.wxss`、`.js`、`.json` 四个文件
3. 组件应该具有良好的封装性和复用性
4. 组件的属性和事件应该有清晰的命名和文档说明
5. 组件应该支持自定义样式和主题
6. 组件应该处理好生命周期和内存清理

## 使用注意事项

1. 在使用组件前，需要在页面的 `.json` 文件中声明组件
2. 组件的属性传递使用双大括号语法：`{{value}}`
3. 组件的事件绑定使用 `bind:` 前缀
4. 组件的样式可以通过外部样式类进行自定义
5. 注意组件的生命周期，避免内存泄漏
6. 下拉刷新组件需要配合 `disableScroll: true` 使用 