# API 配置说明

## 配置文件 - config.js

为了统一管理后端服务器地址和其他API相关配置，避免每次修改都要在多个文件中进行更改，我们创建了 `config.js` 配置文件。

### 使用方法

#### 1. 修改服务器地址

当需要切换服务器地址时，只需修改 `config.js` 文件中的 `BASE_URL` 配置：

```javascript
// API配置
const API_CONFIG = {
  // 基础服务器地址 - 修改服务器地址时只需要改这里
  BASE_URL: 'http://xx:xx',
  // 其他配置...
};
```

### 配置项说明

| 配置项 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| BASE_URL | string | 'http://xx:xx' | 后端服务器基础地址 |
| TIMEOUT | number | 30000 | 请求超时时间（毫秒） |
| RETRY_COUNT | number | 3 | 请求重试次数 |
| ENABLE_LOG | boolean | true | 是否开启请求日志 |
| ENABLE_MOCK | boolean | false | 是否开启Mock数据（开发调试用） |

### 在其他文件中使用

```javascript
// 导入整个配置对象
import apiConfig from './config.js';

// 或者导入特定的配置项
import { BASE_URL, ENABLE_LOG } from './config.js';

// 使用配置
console.log('当前服务器地址:', BASE_URL);
```

### 注意事项

1. **统一修改**: 修改服务器地址时只需修改 `config.js` 文件，无需在多个文件中重复修改
2. **日志控制**: 通过 `ENABLE_LOG` 可以控制是否输出调试日志，正式发布时可以设置为 `false`
3. **版本控制**: 建议将 `config.js` 文件加入版本控制，团队成员共享配置

## API 文件结构

```
api/
├── config.js              # API配置文件
├── adminApi.js            # 管理员相关接口（包含登录、管理员管理等）
├── conferenceApi.js       # 会议管理相关接口
├── hotelApi.js            # 酒店管理相关接口
├── accommodationApi.js    # 住宿管理相关接口
├── notificationsApi.js    # 通知管理相关接口
├── userApi.js             # 用户管理相关接口
├── vehicleApi.js          # 车辆管理相关接口
├── vehicleAssignmentApi.js # 车辆分配管理相关接口
└── README.md              # 说明文档（本文件）
```

## API 文件详细说明

### adminApi.js - 管理员相关API

管理员登录、认证、权限管理、管理员管理相关的API接口。

**主要功能：**
- `adminLogin()` - 管理员登录
- `getCurrentUser()` - 获取当前登录管理员信息
- `getMenuByAdminType()` - 根据管理员类型获取菜单
- `adminLogout()` - 管理员登出
- `getAdminInfo()` - 获取管理员信息（优先从缓存获取）
- `getAdminList()` - 获取管理员列表（分页查询，对接 `/adminAccounts/pageSelect` 接口）

### conferenceApi.js - 会议管理API

会议信息管理相关的API接口，对接后端真实接口。

**主要功能：**
- `getConferenceList()` - 获取会议列表（对接 `/conferences/selectAll` 接口）
- `generateMockConferences()` - 生成模拟会议数据（备用数据）

**特点：**
- 优先使用真实后端接口
- 接口失败时自动降级到模拟数据
- 包含数据格式转换和时间格式化处理

### vehicleAssignmentApi.js - 车辆分配管理API

车辆分配管理相关的API接口，支持查询和数据展示功能。

**主要功能：**
- `getVehicleAssignmentList()` - 获取车辆分配记录列表（对接 `/vehicleAssignment/exportAssignmentInfor` 接口）
- 前端搜索和分页功能
- 模拟数据备用方案

**特点：**
- 对接真实后端接口
- 前端实现搜索筛选和分页
- 包含参会者信息、车辆信息、会议信息的关联展示

### notificationsApi.js - 通知管理API

通知管理相关的API接口，支持获取通知列表和筛选所需的会议/用户类型数据。

**主要功能：**
- `getNotificationsList()` - 获取通知列表
- `getConferencesWithTypes()` - 获取包含用户类型的会议列表，用于筛选器
- `generateMockNotifications()` - 生成模拟通知数据（备用数据）

**特点：**
- 对接真实后端接口
- 接口失败时自动降级到模拟数据
- 包含对富文本消息的HTML标签 stripping 处理

### 其他API文件

- **hotelApi.js**: 酒店管理相关接口
- **accommodationApi.js**: 住宿管理相关接口  
- **userApi.js**: 用户管理相关接口
- **vehicleApi.js**: 车辆管理相关接口

## 使用示例

```javascript
// 管理员登录
import { adminLogin } from '../api/adminApi.js';
const result = await adminLogin('username', 'password');

// 获取会议列表
import { getConferenceList } from '../api/conferenceApi.js';
const conferences = await getConferenceList();

// 获取车辆分配列表
import { getVehicleAssignmentList } from '../api/vehicleAssignmentApi.js';
const assignments = await getVehicleAssignmentList({
  page: 1,
  pageSize: 10,
  keyword: '张三'
});
``` 