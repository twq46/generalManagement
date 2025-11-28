<template>
  <div class="ticket-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="statistics-row">
      <el-col :span="6">
        <el-card class="stat-card stat-total">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.total }}</div>
              <div class="stat-label">全部工单</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card stat-pending">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pending }}</div>
              <div class="stat-label">待处理</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card stat-processing">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Loading /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.processing }}</div>
              <div class="stat-label">处理中</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card stat-completed">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon><Check /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.completed }}</div>
              <div class="stat-label">已完成</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 搜索和筛选区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="关键字">
          <el-input 
            v-model="searchForm.keyword" 
            placeholder="工单编号/标题/提交人"
            clearable
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已关闭" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="searchForm.priority" placeholder="全部优先级" clearable style="width: 120px">
            <el-option label="紧急" value="urgent" />
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="searchForm.type" placeholder="全部类型" clearable style="width: 120px">
            <el-option label="故障报修" value="bug" />
            <el-option label="功能需求" value="feature" />
            <el-option label="技术支持" value="support" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="success" @click="handleCreate" :icon="Plus">新建工单</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 工单列表 -->
    <el-card class="table-card">
      <el-table 
        :data="tableData" 
        style="width: 100%" 
        height="500px"
        v-loading="loading"
      >
        <el-table-column prop="ticketNo" label="工单编号" width="180" fixed/>
        <el-table-column prop="title" label="标题" width="200" show-overflow-tooltip/>
        <el-table-column prop="typeLabel" label="类型" width="110">
          <template #default="scope">
            <el-tag :type="getTypeTagType(scope.row.type)">{{ scope.row.typeLabel }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="statusLabel" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">{{ scope.row.statusLabel }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priorityLabel" label="优先级" width="100">
          <template #default="scope">
            <el-tag :type="getPriorityTagType(scope.row.priority)">{{ scope.row.priorityLabel }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="submitter" label="提交人" width="100"/>
        <el-table-column prop="handler" label="处理人" width="100"/>
        <el-table-column prop="department" label="部门" width="100"/>
        <el-table-column prop="createTime" label="创建时间" width="160"/>
        <el-table-column prop="updateTime" label="更新时间" width="160"/>
        <el-table-column fixed="right" label="操作" width="240">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleView(scope.row)">
              <el-icon><View /></el-icon> 查看
            </el-button>
            <el-button link type="warning" size="small" @click="handleEdit(scope.row)">
              <el-icon><Edit /></el-icon> 编辑
            </el-button>
            <el-button 
              link 
              type="success" 
              size="small" 
              @click="handleAssign(scope.row)"
              v-if="scope.row.status === 'pending'"
            >
              <el-icon><User /></el-icon> 分配
            </el-button>
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">
              <el-icon><Delete /></el-icon> 删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination 
        @current-change="changePage" 
        background 
        layout="total, prev, pager, next, jumper" 
        :total="config.total"
        :page-size="config.limit"
        :current-page="config.page"
        class="pagination"
      />
    </el-card>

    <!-- 新建/编辑工单对话框 -->
    <el-dialog 
      v-model="dialogVisible" 
      :title="dialogTitle"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form 
        :model="ticketForm" 
        :rules="ticketRules" 
        ref="ticketFormRef" 
        label-width="100px"
      >
        <el-form-item label="工单标题" prop="title">
          <el-input v-model="ticketForm.title" placeholder="请输入工单标题" />
        </el-form-item>
        <el-form-item label="工单描述" prop="description">
          <el-input 
            v-model="ticketForm.description" 
            type="textarea" 
            :rows="4"
            placeholder="请详细描述问题或需求"
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工单类型" prop="type">
              <el-select v-model="ticketForm.type" placeholder="请选择类型" style="width: 100%">
                <el-option label="故障报修" value="bug" />
                <el-option label="功能需求" value="feature" />
                <el-option label="技术支持" value="support" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="ticketForm.priority" placeholder="请选择优先级" style="width: 100%">
                <el-option label="低" value="low" />
                <el-option label="中" value="medium" />
                <el-option label="高" value="high" />
                <el-option label="紧急" value="urgent" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="提交人" prop="submitter">
          <el-input v-model="ticketForm.submitter" placeholder="请输入提交人姓名" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系电话" prop="submitterPhone">
              <el-input v-model="ticketForm.submitterPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="submitterEmail">
              <el-input v-model="ticketForm.submitterEmail" placeholder="请输入邮箱地址" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="所属部门" prop="department">
          <el-select v-model="ticketForm.department" placeholder="请选择部门" style="width: 100%">
            <el-option label="技术部" value="技术部" />
            <el-option label="运维部" value="运维部" />
            <el-option label="客服部" value="客服部" />
            <el-option label="产品部" value="产品部" />
            <el-option label="市场部" value="市场部" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status" v-if="isEdit">
          <el-select v-model="ticketForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已关闭" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理人" prop="handler" v-if="isEdit">
          <el-input v-model="ticketForm.handler" placeholder="请输入处理人姓名" />
        </el-form-item>
        <el-form-item label="备注" prop="remark" v-if="isEdit">
          <el-input 
            v-model="ticketForm.remark" 
            type="textarea" 
            :rows="3"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
            确定
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 工单详情对话框 -->
    <el-dialog 
      v-model="detailVisible" 
      title="工单详情"
      width="700px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="工单编号">{{ currentTicket.ticketNo }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentTicket.status)">{{ currentTicket.statusLabel }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="工单标题" :span="2">{{ currentTicket.title }}</el-descriptions-item>
        <el-descriptions-item label="工单描述" :span="2">{{ currentTicket.description }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          <el-tag :type="getTypeTagType(currentTicket.type)">{{ currentTicket.typeLabel }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="优先级">
          <el-tag :type="getPriorityTagType(currentTicket.priority)">{{ currentTicket.priorityLabel }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="提交人">{{ currentTicket.submitter }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentTicket.submitterPhone }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ currentTicket.submitterEmail }}</el-descriptions-item>
        <el-descriptions-item label="所属部门">{{ currentTicket.department }}</el-descriptions-item>
        <el-descriptions-item label="处理人">{{ currentTicket.handler || '未分配' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentTicket.createTime }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ currentTicket.updateTime }}</el-descriptions-item>
        <el-descriptions-item label="解决时间">{{ currentTicket.resolveTime || '未解决' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentTicket.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
          <el-button type="primary" @click="handleEditFromDetail">编辑</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 分配工单对话框 -->
    <el-dialog 
      v-model="assignVisible" 
      title="分配工单"
      width="400px"
    >
      <el-form :model="assignForm" label-width="80px">
        <el-form-item label="工单编号">
          <el-input v-model="currentTicket.ticketNo" disabled />
        </el-form-item>
        <el-form-item label="处理人">
          <el-input v-model="assignForm.handler" placeholder="请输入处理人姓名" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="assignVisible = false">取消</el-button>
          <el-button type="primary" @click="handleAssignSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Document, Clock, Loading, Check, Search, Plus, View, Edit, Delete, User 
} from '@element-plus/icons-vue'
import { 
  getTicketData, 
  createTicket, 
  updateTicket, 
  deleteTicket,
  assignTicket,
  getTicketStatistics 
} from '@/api/mockData/ticket'

// 统计数据
const statistics = ref({
  total: 0,
  pending: 0,
  processing: 0,
  completed: 0,
  closed: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  priority: '',
  type: ''
})

// 分页配置
const config = ref({
  total: 0,
  page: 1,
  limit: 20
})

// 表格数据
const tableData = ref([])
const loading = ref(false)

// 对话框状态
const dialogVisible = ref(false)
const detailVisible = ref(false)
const assignVisible = ref(false)
const dialogTitle = ref('新建工单')
const isEdit = ref(false)
const submitLoading = ref(false)

// 工单表单
const ticketForm = reactive({
  id: '',
  title: '',
  description: '',
  type: '',
  priority: '',
  submitter: '',
  submitterPhone: '',
  submitterEmail: '',
  department: '',
  status: 'pending',
  handler: '',
  remark: ''
})

// 当前工单
const currentTicket = ref({})

// 分配表单
const assignForm = reactive({
  handler: ''
})

// 表单引用
const ticketFormRef = ref(null)

// 表单验证规则
const ticketRules = {
  title: [{ required: true, message: '请输入工单标题', trigger: 'blur' }],
  description: [{ required: true, message: '请输入工单描述', trigger: 'blur' }],
  type: [{ required: true, message: '请选择工单类型', trigger: 'change' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  submitter: [{ required: true, message: '请输入提交人', trigger: 'blur' }],
  submitterPhone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  submitterEmail: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  department: [{ required: true, message: '请选择所属部门', trigger: 'change' }]
}

// 初始化
onMounted(() => {
  loadTicketData()
  loadStatistics()
})

// 加载工单数据
const loadTicketData = () => {
  loading.value = true
  const params = {
    ...searchForm,
    page: config.value.page,
    limit: config.value.limit
  }
  
  getTicketData(params).then(res => {
    config.value.total = res.count
    tableData.value = res.list
    loading.value = false
  }).catch(() => {
    loading.value = false
  })
}

// 加载统计数据
const loadStatistics = () => {
  getTicketStatistics().then(res => {
    statistics.value = res
  })
}

// 搜索
const handleSearch = () => {
  config.value.page = 1
  loadTicketData()
}

// 重置
const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.priority = ''
  searchForm.type = ''
  config.value.page = 1
  loadTicketData()
}

// 分页
const changePage = (page) => {
  config.value.page = page
  loadTicketData()
}

// 新建工单
const handleCreate = () => {
  isEdit.value = false
  dialogTitle.value = '新建工单'
  resetForm()
  dialogVisible.value = true
}

// 编辑工单
const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑工单'
  Object.assign(ticketForm, row)
  dialogVisible.value = true
}

// 查看详情
const handleView = (row) => {
  currentTicket.value = row
  detailVisible.value = true
}

// 从详情进入编辑
const handleEditFromDetail = () => {
  detailVisible.value = false
  handleEdit(currentTicket.value)
}

// 删除工单
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除这个工单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    deleteTicket(row.id).then(res => {
      ElMessage.success(res.message)
      loadTicketData()
      loadStatistics()
    })
  }).catch(() => {})
}

// 分配工单
const handleAssign = (row) => {
  currentTicket.value = row
  assignForm.handler = ''
  assignVisible.value = true
}

// 提交分配
const handleAssignSubmit = () => {
  if (!assignForm.handler) {
    ElMessage.warning('请输入处理人')
    return
  }
  
  assignTicket({
    id: currentTicket.value.id,
    handler: assignForm.handler
  }).then(res => {
    ElMessage.success(res.message)
    assignVisible.value = false
    loadTicketData()
    loadStatistics()
  })
}

// 提交表单
const handleSubmit = () => {
  ticketFormRef.value.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      
      const submitFunc = isEdit.value ? updateTicket : createTicket
      
      submitFunc(ticketForm).then(res => {
        ElMessage.success(res.message)
        dialogVisible.value = false
        submitLoading.value = false
        loadTicketData()
        loadStatistics()
      }).catch(() => {
        submitLoading.value = false
      })
    }
  })
}

// 重置表单
const resetForm = () => {
  Object.assign(ticketForm, {
    id: '',
    title: '',
    description: '',
    type: '',
    priority: '',
    submitter: '',
    submitterPhone: '',
    submitterEmail: '',
    department: '',
    status: 'pending',
    handler: '',
    remark: ''
  })
  ticketFormRef.value?.resetFields()
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  const typeMap = {
    'pending': 'warning',
    'processing': 'primary',
    'completed': 'success',
    'closed': 'info'
  }
  return typeMap[status] || ''
}

// 获取优先级标签类型
const getPriorityTagType = (priority) => {
  const typeMap = {
    'low': 'info',
    'medium': '',
    'high': 'warning',
    'urgent': 'danger'
  }
  return typeMap[priority] || ''
}

// 获取类型标签类型
const getTypeTagType = (type) => {
  const typeMap = {
    'bug': 'danger',
    'feature': 'success',
    'support': 'primary',
    'other': 'info'
  }
  return typeMap[type] || ''
}
</script>

<style scoped lang="scss">
.ticket-container {
  padding: 20px;
  background-color: #f0f2f5;
  min-height: calc(100vh - 60px);
}

.statistics-row {
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
  transition: all 0.3s;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  
  .stat-content {
    display: flex;
    align-items: center;
    padding: 10px 0;
    
    .stat-icon {
      font-size: 40px;
      margin-right: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 60px;
      height: 60px;
      border-radius: 50%;
    }
    
    .stat-info {
      flex: 1;
      
      .stat-value {
        font-size: 28px;
        font-weight: bold;
        margin-bottom: 5px;
      }
      
      .stat-label {
        font-size: 14px;
        color: #666;
      }
    }
  }
  
  &.stat-total {
    .stat-icon {
      background-color: #ecf5ff;
      color: #409eff;
    }
    .stat-value {
      color: #409eff;
    }
  }
  
  &.stat-pending {
    .stat-icon {
      background-color: #fdf6ec;
      color: #e6a23c;
    }
    .stat-value {
      color: #e6a23c;
    }
  }
  
  &.stat-processing {
    .stat-icon {
      background-color: #f4f4f5;
      color: #909399;
    }
    .stat-value {
      color: #909399;
    }
  }
  
  &.stat-completed {
    .stat-icon {
      background-color: #f0f9ff;
      color: #67c23a;
    }
    .stat-value {
      color: #67c23a;
    }
  }
}

.search-card {
  margin-bottom: 20px;
  
  .search-form {
    .el-form-item {
      margin-bottom: 0;
    }
  }
}

.table-card {
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

:deep(.el-descriptions__label) {
  font-weight: bold;
}
</style>
