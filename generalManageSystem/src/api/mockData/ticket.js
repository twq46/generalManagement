import Mock from 'mockjs'

// get请求从config.url获取参数，post从config.body中获取参数
function param2Obj (url) {
  const search = url.split('?')[1]
  if (!search) {
    return {}
  }
  return JSON.parse(
      '{"' +
      decodeURIComponent(search)
          .replace(/"/g, '\\"')
          .replace(/&/g, '","')
          .replace(/=/g, '":"') +
      '"}'
  )
}

let TicketList = []
const count = 150

// 工单状态：待处理、处理中、已完成、已关闭
const statusList = ['pending', 'processing', 'completed', 'closed']
const statusLabel = {
  'pending': '待处理',
  'processing': '处理中',
  'completed': '已完成',
  'closed': '已关闭'
}

// 工单优先级
const priorityList = ['low', 'medium', 'high', 'urgent']
const priorityLabel = {
  'low': '低',
  'medium': '中',
  'high': '高',
  'urgent': '紧急'
}

// 工单类型
const typeList = ['bug', 'feature', 'support', 'other']
const typeLabel = {
  'bug': '故障报修',
  'feature': '功能需求',
  'support': '技术支持',
  'other': '其他'
}

// 初始化工单数据
for (let i = 0; i < count; i++) {
  const status = statusList[Math.floor(Math.random() * statusList.length)]
  const priority = priorityList[Math.floor(Math.random() * priorityList.length)]
  const type = typeList[Math.floor(Math.random() * typeList.length)]
  
  TicketList.push(
      Mock.mock({
        id: Mock.Random.guid(),
        ticketNo: `T${Mock.Random.date('yyyyMMdd')}-${String(i + 1).padStart(4, '0')}`,
        title: Mock.Random.ctitle(10, 30),
        description: Mock.Random.cparagraph(2, 5),
        type: type,
        typeLabel: typeLabel[type],
        status: status,
        statusLabel: statusLabel[status],
        priority: priority,
        priorityLabel: priorityLabel[priority],
        submitter: Mock.Random.cname(),
        submitterPhone: /^1[3-9]\d{9}$/,
        submitterEmail: Mock.Random.email(),
        handler: status !== 'pending' ? Mock.Random.cname() : '',
        department: Mock.Random.pick(['技术部', '运维部', '客服部', '产品部', '市场部']),
        createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
        updateTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
        resolveTime: status === 'completed' || status === 'closed' ? Mock.Random.datetime('yyyy-MM-dd HH:mm:ss') : '',
        remark: Mock.Random.csentence(5, 15)
      })
  )
}

// 按创建时间倒序排列
TicketList.sort((a, b) => new Date(b.createTime) - new Date(a.createTime))

export default {
  /**
   * 获取工单列表
   * @param keyword, status, priority, type, page, limit
   * @return {{code: number, count: number, list: *[]}}
   */
  getTicketList: config => {
    const { keyword, status, priority, type, page = 1, limit = 20 } = param2Obj(config.url)
    
    let mockList = TicketList.filter(ticket => {
      // 关键字搜索
      if (keyword) {
        const keywordMatch = 
          ticket.title.indexOf(keyword) !== -1 || 
          ticket.ticketNo.indexOf(keyword) !== -1 ||
          ticket.submitter.indexOf(keyword) !== -1 ||
          ticket.description.indexOf(keyword) !== -1
        if (!keywordMatch) return false
      }
      
      // 状态筛选
      if (status && ticket.status !== status) return false
      
      // 优先级筛选
      if (priority && ticket.priority !== priority) return false
      
      // 类型筛选
      if (type && ticket.type !== type) return false
      
      return true
    })
    
    const pageList = mockList.filter((item, index) => index < limit * page && index >= limit * (page - 1))
    
    return {
      code: 20000,
      count: mockList.length,
      list: pageList
    }
  },
  
  /**
   * 获取工单详情
   * @param id
   * @return {{code: number, data: *}}
   */
  getTicketDetail: config => {
    const { id } = param2Obj(config.url)
    const ticket = TicketList.find(t => t.id === id)
    
    if (ticket) {
      return {
        code: 20000,
        data: ticket
      }
    } else {
      return {
        code: -999,
        message: '工单不存在'
      }
    }
  },
  
  /**
   * 创建工单
   * @param title, description, type, priority, submitter, submitterPhone, submitterEmail, department
   * @return {{code: number, data: {message: string}}}
   */
  createTicket: config => {
    const { title, description, type, priority, submitter, submitterPhone, submitterEmail, department } = JSON.parse(config.body)
    
    const newTicket = {
      id: Mock.Random.guid(),
      ticketNo: `T${Mock.Random.date('yyyyMMdd')}-${String(TicketList.length + 1).padStart(4, '0')}`,
      title,
      description,
      type,
      typeLabel: typeLabel[type],
      status: 'pending',
      statusLabel: '待处理',
      priority,
      priorityLabel: priorityLabel[priority],
      submitter,
      submitterPhone,
      submitterEmail,
      handler: '',
      department,
      createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
      updateTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
      resolveTime: '',
      remark: ''
    }
    
    TicketList.unshift(newTicket)
    
    return {
      code: 20000,
      data: {
        message: '工单创建成功',
        ticket: newTicket
      }
    }
  },
  
  /**
   * 更新工单
   * @param id, title, description, type, priority, status, handler, remark
   * @return {{code: number, data: {message: string}}}
   */
  updateTicket: config => {
    const { id, title, description, type, priority, status, handler, department, remark } = JSON.parse(config.body)
    
    const ticketIndex = TicketList.findIndex(t => t.id === id)
    
    if (ticketIndex !== -1) {
      const ticket = TicketList[ticketIndex]
      
      ticket.title = title
      ticket.description = description
      ticket.type = type
      ticket.typeLabel = typeLabel[type]
      ticket.priority = priority
      ticket.priorityLabel = priorityLabel[priority]
      ticket.status = status
      ticket.statusLabel = statusLabel[status]
      ticket.handler = handler || ticket.handler
      ticket.department = department
      ticket.remark = remark
      ticket.updateTime = Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
      
      // 如果状态变更为已完成或已关闭，记录解决时间
      if ((status === 'completed' || status === 'closed') && !ticket.resolveTime) {
        ticket.resolveTime = Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
      }
      
      return {
        code: 20000,
        data: {
          message: '工单更新成功',
          ticket: ticket
        }
      }
    } else {
      return {
        code: -999,
        message: '工单不存在'
      }
    }
  },
  
  /**
   * 删除工单
   * @param id
   * @return {{code: number, data: {message: string}}}
   */
  deleteTicket: config => {
    const { id } = JSON.parse(config.body)
    
    if (!id) {
      return {
        code: -999,
        message: '参数不正确'
      }
    }
    
    const index = TicketList.findIndex(t => t.id === id)
    
    if (index !== -1) {
      TicketList.splice(index, 1)
      return {
        code: 20000,
        data: {
          message: '工单删除成功'
        }
      }
    } else {
      return {
        code: -999,
        message: '工单不存在'
      }
    }
  },
  
  /**
   * 批量删除工单
   * @param ids
   * @return {{code: number, data: {message: string}}}
   */
  batchDeleteTicket: config => {
    let { ids } = param2Obj(config.url)
    ids = ids.split(',')
    TicketList = TicketList.filter(t => !ids.includes(t.id))
    
    return {
      code: 20000,
      data: {
        message: '批量删除成功'
      }
    }
  },
  
  /**
   * 分配工单（指派处理人）
   * @param id, handler
   * @return {{code: number, data: {message: string}}}
   */
  assignTicket: config => {
    const { id, handler } = JSON.parse(config.body)
    
    const ticket = TicketList.find(t => t.id === id)
    
    if (ticket) {
      ticket.handler = handler
      ticket.status = 'processing'
      ticket.statusLabel = '处理中'
      ticket.updateTime = Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
      
      return {
        code: 20000,
        data: {
          message: '工单分配成功',
          ticket: ticket
        }
      }
    } else {
      return {
        code: -999,
        message: '工单不存在'
      }
    }
  },
  
  /**
   * 获取工单统计数据
   * @return {{code: number, data: {}}}
   */
  getTicketStatistics: config => {
    const statistics = {
      total: TicketList.length,
      pending: TicketList.filter(t => t.status === 'pending').length,
      processing: TicketList.filter(t => t.status === 'processing').length,
      completed: TicketList.filter(t => t.status === 'completed').length,
      closed: TicketList.filter(t => t.status === 'closed').length,
      byPriority: {
        urgent: TicketList.filter(t => t.priority === 'urgent').length,
        high: TicketList.filter(t => t.priority === 'high').length,
        medium: TicketList.filter(t => t.priority === 'medium').length,
        low: TicketList.filter(t => t.priority === 'low').length
      },
      byType: {
        bug: TicketList.filter(t => t.type === 'bug').length,
        feature: TicketList.filter(t => t.type === 'feature').length,
        support: TicketList.filter(t => t.type === 'support').length,
        other: TicketList.filter(t => t.type === 'other').length
      }
    }
    
    return {
      code: 20000,
      data: statistics
    }
  }
}

// 导出API请求函数
import {request} from "@/api/request";

export function getTicketData(params) {
  return request({
    url: '/ticket/getTicket',
    method: 'get',
    data: params
  })
}

export function getTicketDetail(id) {
  return request({
    url: '/ticket/getDetail',
    method: 'get',
    data: { id }
  })
}

export function createTicket(data) {
  return request({
    url: '/ticket/create',
    method: 'post',
    data
  })
}

export function updateTicket(data) {
  return request({
    url: '/ticket/update',
    method: 'post',
    data
  })
}

export function deleteTicket(id) {
  return request({
    url: '/ticket/delete',
    method: 'post',
    data: { id }
  })
}

export function assignTicket(data) {
  return request({
    url: '/ticket/assign',
    method: 'post',
    data
  })
}

export function getTicketStatistics() {
  return request({
    url: '/ticket/statistics',
    method: 'get'
  })
}
