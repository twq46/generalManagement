# 工单系统快速开始指南

## 🎉 系统已完成

您的工单管理系统已经完全集成到项目中！

## 📦 已完成的功能

### ✅ 1. Mock API数据层
文件：`src/api/mockData/ticket.js`
- 150条模拟工单数据
- 完整的CRUD API
- 工单统计API
- 工单分配API

### ✅ 2. 前端页面
文件：`src/views/ticket/Ticket.vue`
- 统计面板（4个统计卡片）
- 搜索筛选功能
- 工单列表表格
- 新建工单对话框
- 编辑工单对话框
- 查看详情对话框
- 分配工单对话框

### ✅ 3. 路由配置
文件：`src/router/index.js`
- 添加了 `/ticket` 路由

### ✅ 4. 侧边栏菜单
文件：`src/components/Aside.vue`
- 添加了"工单管理"菜单项

### ✅ 5. API注册
文件：`src/api/mock.js`
- 注册了所有工单相关的Mock API

## 🚀 快速启动

```bash
# 进入项目目录
cd /workspace/generalManageSystem

# 安装依赖（已完成）
npm install

# 启动开发服务器
npm run dev
```

## 📱 访问方式

启动后访问：`http://localhost:5173/#/ticket`

或者在系统中点击侧边栏的"工单管理"菜单。

## 🎨 界面预览

### 主要界面包含：

1. **统计面板**
   - 全部工单数量
   - 待处理工单
   - 处理中工单
   - 已完成工单

2. **搜索区域**
   - 关键字搜索框
   - 状态下拉选择
   - 优先级下拉选择
   - 类型下拉选择
   - 搜索/重置按钮
   - 新建工单按钮

3. **工单列表**
   - 完整的工单信息展示
   - 操作按钮：查看、编辑、分配、删除
   - 分页导航

4. **对话框**
   - 新建/编辑工单表单
   - 查看工单详情
   - 分配工单处理人

## 🎯 核心功能

### 工单状态流转
```
待处理 (pending) 
    ↓ [分配处理人]
处理中 (processing)
    ↓ [完成处理]
已完成 (completed) / 已关闭 (closed)
```

### 工单优先级
- 🔴 紧急 (urgent)
- 🟠 高 (high)
- 🟡 中 (medium)
- ⚪ 低 (low)

### 工单类型
- 🔴 故障报修 (bug)
- 🟢 功能需求 (feature)
- 🔵 技术支持 (support)
- ⚪ 其他 (other)

## 📝 使用示例

### 创建新工单
1. 点击"新建工单"按钮
2. 填写表单：
   - 标题：描述问题简要
   - 描述：详细说明
   - 类型：选择工单类型
   - 优先级：评估紧急程度
   - 提交人信息
   - 所属部门
3. 点击"确定"创建

### 处理工单
1. 找到待处理工单
2. 点击"分配"按钮
3. 输入处理人姓名
4. 工单自动进入"处理中"状态
5. 处理完成后，点击"编辑"更新状态为"已完成"

### 搜索工单
1. 输入关键字（工单号、标题、提交人）
2. 选择筛选条件（状态、优先级、类型）
3. 点击"搜索"
4. 点击"重置"清空条件

## 🔧 自定义配置

### 修改部门列表
编辑 `src/views/ticket/Ticket.vue`，找到部门选择部分：
```vue
<el-select v-model="ticketForm.department">
  <el-option label="技术部" value="技术部" />
  <el-option label="运维部" value="运维部" />
  <!-- 添加更多部门 -->
</el-select>
```

### 修改每页显示数量
编辑 `src/views/ticket/Ticket.vue`，修改 `config.limit` 的值：
```javascript
const config = ref({
  total: 0,
  page: 1,
  limit: 20  // 修改这里
})
```

### 连接真实后端
替换 `src/api/mockData/ticket.js` 中的 API 函数，改为调用真实的后端接口。

## 📊 数据统计

系统自动统计：
- 总工单数
- 各状态工单数
- 各优先级工单数
- 各类型工单数

统计数据实时更新，在创建、编辑、删除工单后自动刷新。

## 🎨 样式定制

所有样式都在组件内的 `<style>` 标签中，使用 SCSS 编写。

主要样式类：
- `.ticket-container` - 主容器
- `.stat-card` - 统计卡片
- `.search-card` - 搜索卡片
- `.table-card` - 表格卡片

## 🐛 常见问题

**Q: 页面空白或报错？**
A: 确保运行了 `npm install` 安装依赖。

**Q: 工单数据没有显示？**
A: 检查 `src/api/mock.js` 是否正确导入了 ticket.js。

**Q: 侧边栏没有工单管理菜单？**
A: 检查 `src/components/Aside.vue` 是否正确添加了菜单项。

**Q: 路由跳转失败？**
A: 检查 `src/router/index.js` 是否添加了 `/ticket` 路由。

## 📚 相关文件

- 详细功能说明：`TICKET_SYSTEM_README.md`
- 工单页面：`src/views/ticket/Ticket.vue`
- 工单API：`src/api/mockData/ticket.js`
- Mock配置：`src/api/mock.js`
- 路由配置：`src/router/index.js`
- 侧边栏：`src/components/Aside.vue`

## 🎊 开始使用

现在您可以启动项目，开始使用工单管理系统了！

```bash
npm run dev
```

祝使用愉快！🎉
