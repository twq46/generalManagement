<template>
  <div class="ticket-container">
    <div class="ticket-header">
      <el-button type="primary" @click="handleCreate" :icon="Plus">新建工单</el-button>
      <div class="search-bar">
        <el-input
          v-model="searchQuery"
          placeholder="搜索工单标题或编号"
          :prefix-icon="Search"
          clearable
          @clear="handleSearch"
          @keyup.enter="handleSearch"
          style="width: 300px; margin-right: 10px;"
        />
        <el-select v-model="statusFilter" placeholder="选择状态" clearable @change="handleSearch" style="width: 150px; margin-right: 10px;">
          <el-option label="全部" value="" />
          <el-option label="待处理" value="pending" />
          <el-option label="处理中" value="processing" />
          <el-option label="已完成" value="completed" />
          <el-option label="已关闭" value="closed" />
        </el-select>
        <el-select v-model="priorityFilter" placeholder="选择优先级" clearable @change="handleSearch" style="width: 150px; margin-right: 10px;">
          <el-option label="全部" value="" />
          <el-option label="低" value="low" />
          <el-option label="中" value="medium" />
          <el-option label="高" value="high" />
          <el-option label="紧急" value="urgent" />
        </el-select>
        <el-button type="primary" @click="handleSearch" :icon="Search">搜索</el-button>
      </div>
    </div>

    <el-table :data="tableData" style="width: 100%" v-loading="loading">
      <el-table-column prop="ticketNo" label="工单编号" width="140" />
      <el-table-column prop="title" label="标题" min-width="200" />
      <el-table-column prop="type" label="类型" width="120">
        <template #default="scope">
          <el-tag :type="getTypeColor(scope.row.type)" size="small">
            {{ getTypeText(scope.row.type) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="priority" label="优先级" width="100">
        <template #default="scope">
          <el-tag :type="getPriorityColor(scope.row.priority)" size="small">
            {{ getPriorityText(scope.row.priority) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="getStatusColor(scope.row.status)" size="small">
            {{ getStatusText(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="creator" label="创建人" width="100" />
      <el-table-column prop="assignee" label="处理人" width="100" />
      <el-table-column prop="createTime" label="创建时间" width="180" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="scope">
          <el-button type="primary" size="small" link @click="handleView(scope.row)">查看</el-button>
          <el-button type="warning" size="small" link @click="handleEdit(scope.row)">编辑</el-button>
          <el-popconfirm
            title="确定删除这个工单吗？"
            @confirm="handleDelete(scope.row)"
          >
            <template #reference>
              <el-button type="danger" size="small" link>删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 创建/编辑工单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="formData" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="工单标题" prop="title">
          <el-input v-model="formData.title" placeholder="请输入工单标题" />
        </el-form-item>
        <el-form-item label="工单类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择工单类型" style="width: 100%">
            <el-option label="技术支持" value="technical" />
            <el-option label="故障报修" value="bug" />
            <el-option label="需求咨询" value="inquiry" />
            <el-option label="投诉建议" value="complaint" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="formData.priority" placeholder="请选择优先级" style="width: 100%">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="紧急" value="urgent" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理人" prop="assignee">
          <el-select v-model="formData.assignee" placeholder="请选择处理人" style="width: 100%">
            <el-option label="张三" value="张三" />
            <el-option label="李四" value="李四" />
            <el-option label="王五" value="王五" />
            <el-option label="赵六" value="赵六" />
          </el-select>
        </el-form-item>
        <el-form-item label="工单描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="5"
            placeholder="请输入工单描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看工单详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="工单详情"
      width="700px"
    >
      <div class="ticket-detail" v-if="currentTicket">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="工单编号">{{ currentTicket.ticketNo }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusColor(currentTicket.status)" size="small">
              {{ getStatusText(currentTicket.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="工单标题" :span="2">{{ currentTicket.title }}</el-descriptions-item>
          <el-descriptions-item label="工单类型">
            <el-tag :type="getTypeColor(currentTicket.type)" size="small">
              {{ getTypeText(currentTicket.type) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="优先级">
            <el-tag :type="getPriorityColor(currentTicket.priority)" size="small">
              {{ getPriorityText(currentTicket.priority) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="创建人">{{ currentTicket.creator }}</el-descriptions-item>
          <el-descriptions-item label="处理人">{{ currentTicket.assignee }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ currentTicket.createTime }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ currentTicket.updateTime }}</el-descriptions-item>
          <el-descriptions-item label="工单描述" :span="2">
            <div class="description-content">{{ currentTicket.description }}</div>
          </el-descriptions-item>
        </el-descriptions>

        <div class="status-update" style="margin-top: 20px;">
          <el-divider content-position="left">更新工单状态</el-divider>
          <el-radio-group v-model="updateStatus" @change="handleStatusChange">
            <el-radio label="pending">待处理</el-radio>
            <el-radio label="processing">处理中</el-radio>
            <el-radio label="completed">已完成</el-radio>
            <el-radio label="closed">已关闭</el-radio>
          </el-radio-group>
        </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { getTicketList, createTicket, updateTicket, deleteTicket, updateTicketStatus } from '@/api/ticket.js'

const loading = ref(false)
const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const searchQuery = ref('')
const statusFilter = ref('')
const priorityFilter = ref('')

const dialogVisible = ref(false)
const dialogTitle = ref('新建工单')
const formRef = ref(null)
const formData = reactive({
  id: null,
  title: '',
  type: '',
  priority: '',
  assignee: '',
  description: ''
})

const rules = {
  title: [{ required: true, message: '请输入工单标题', trigger: 'blur' }],
  type: [{ required: true, message: '请选择工单类型', trigger: 'change' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  assignee: [{ required: true, message: '请选择处理人', trigger: 'change' }],
  description: [{ required: true, message: '请输入工单描述', trigger: 'blur' }]
}

const detailDialogVisible = ref(false)
const currentTicket = ref(null)
const updateStatus = ref('')

// 获取工单列表
const getTicketData = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      search: searchQuery.value,
      status: statusFilter.value,
      priority: priorityFilter.value
    }
    const res = await getTicketList(params)
    tableData.value = res.data.list
    total.value = res.data.total
  } catch (error) {
    ElMessage.error('获取工单列表失败')
  } finally {
    loading.value = false
  }
}

// 新建工单
const handleCreate = () => {
  dialogTitle.value = '新建工单'
  Object.assign(formData, {
    id: null,
    title: '',
    type: '',
    priority: '',
    assignee: '',
    description: ''
  })
  dialogVisible.value = true
}

// 编辑工单
const handleEdit = (row) => {
  dialogTitle.value = '编辑工单'
  Object.assign(formData, {
    id: row.id,
    title: row.title,
    type: row.type,
    priority: row.priority,
    assignee: row.assignee,
    description: row.description
  })
  dialogVisible.value = true
}

// 查看详情
const handleView = (row) => {
  currentTicket.value = row
  updateStatus.value = row.status
  detailDialogVisible.value = true
}

// 删除工单
const handleDelete = async (row) => {
  try {
    await deleteTicket(row.id)
    ElMessage.success('删除成功')
    getTicketData()
  } catch (error) {
    ElMessage.error('删除失败')
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (formData.id) {
          await updateTicket(formData)
          ElMessage.success('更新成功')
        } else {
          await createTicket(formData)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        getTicketData()
      } catch (error) {
        ElMessage.error('操作失败')
      }
    }
  })
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  getTicketData()
}

// 分页
const handleSizeChange = (val) => {
  pageSize.value = val
  getTicketData()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  getTicketData()
}

// 更新状态
const handleStatusChange = async (status) => {
  try {
    await updateTicketStatus({
      id: currentTicket.value.id,
      status: status
    })
    ElMessage.success('状态更新成功')
    currentTicket.value.status = status
    getTicketData()
  } catch (error) {
    ElMessage.error('状态更新失败')
  }
}

// 工具函数
const getStatusText = (status) => {
  const map = {
    pending: '待处理',
    processing: '处理中',
    completed: '已完成',
    closed: '已关闭'
  }
  return map[status] || status
}

const getStatusColor = (status) => {
  const map = {
    pending: 'info',
    processing: 'warning',
    completed: 'success',
    closed: 'info'
  }
  return map[status] || ''
}

const getPriorityText = (priority) => {
  const map = {
    low: '低',
    medium: '中',
    high: '高',
    urgent: '紧急'
  }
  return map[priority] || priority
}

const getPriorityColor = (priority) => {
  const map = {
    low: 'info',
    medium: '',
    high: 'warning',
    urgent: 'danger'
  }
  return map[priority] || ''
}

const getTypeText = (type) => {
  const map = {
    technical: '技术支持',
    bug: '故障报修',
    inquiry: '需求咨询',
    complaint: '投诉建议',
    other: '其他'
  }
  return map[type] || type
}

const getTypeColor = (type) => {
  const map = {
    technical: 'primary',
    bug: 'danger',
    inquiry: 'success',
    complaint: 'warning',
    other: 'info'
  }
  return map[type] || ''
}

onMounted(() => {
  getTicketData()
})
</script>

<style scoped lang="scss">
.ticket-container {
  padding: 20px;
  background: #fff;
  
  .ticket-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    .search-bar {
      display: flex;
      align-items: center;
    }
  }
  
  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
  
  .description-content {
    white-space: pre-wrap;
    word-break: break-all;
  }
}
</style>
