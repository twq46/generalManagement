import Mock from 'mockjs'

// 生成工单编号
const generateTicketNo = () => {
  return 'TK' + Mock.Random.date('yyyyMMdd') + Mock.Random.natural(1000, 9999)
}

// 生成模拟工单数据
const ticketList = []
for (let i = 0; i < 50; i++) {
  ticketList.push({
    id: Mock.Random.guid(),
    ticketNo: generateTicketNo(),
    title: Mock.Random.cparagraph(1, 2),
    type: Mock.Random.pick(['technical', 'bug', 'inquiry', 'complaint', 'other']),
    priority: Mock.Random.pick(['low', 'medium', 'high', 'urgent']),
    status: Mock.Random.pick(['pending', 'processing', 'completed', 'closed']),
    creator: Mock.Random.cname(),
    assignee: Mock.Random.pick(['张三', '李四', '王五', '赵六']),
    description: Mock.Random.cparagraph(3, 7),
    createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
    updateTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
  })
}

export default {
  // 获取工单列表
  getTicketList: (config) => {
    const { page = 1, pageSize = 10, search = '', status = '', priority = '' } = JSON.parse(config.body || '{}')
    
    // 过滤数据
    let filteredList = ticketList.filter(ticket => {
      let match = true
      
      // 搜索过滤
      if (search) {
        match = match && (ticket.title.includes(search) || ticket.ticketNo.includes(search))
      }
      
      // 状态过滤
      if (status) {
        match = match && ticket.status === status
      }
      
      // 优先级过滤
      if (priority) {
        match = match && ticket.priority === priority
      }
      
      return match
    })
    
    // 分页
    const total = filteredList.length
    const start = (page - 1) * pageSize
    const end = start + pageSize
    const list = filteredList.slice(start, end)
    
    return {
      code: 200,
      data: {
        list,
        total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      }
    }
  },

  // 创建工单
  createTicket: (config) => {
    const data = JSON.parse(config.body)
    const newTicket = {
      id: Mock.Random.guid(),
      ticketNo: generateTicketNo(),
      title: data.title,
      type: data.type,
      priority: data.priority,
      status: 'pending',
      creator: Mock.Random.cname(),
      assignee: data.assignee,
      description: data.description,
      createTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss'),
      updateTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
    }
    
    ticketList.unshift(newTicket)
    
    return {
      code: 200,
      data: newTicket,
      message: '创建成功'
    }
  },

  // 更新工单
  updateTicket: (config) => {
    const data = JSON.parse(config.body)
    const index = ticketList.findIndex(item => item.id === data.id)
    
    if (index !== -1) {
      ticketList[index] = {
        ...ticketList[index],
        title: data.title,
        type: data.type,
        priority: data.priority,
        assignee: data.assignee,
        description: data.description,
        updateTime: Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
      }
      
      return {
        code: 200,
        data: ticketList[index],
        message: '更新成功'
      }
    }
    
    return {
      code: 404,
      message: '工单不存在'
    }
  },

  // 删除工单
  deleteTicket: (config) => {
    const { id } = JSON.parse(config.body)
    const index = ticketList.findIndex(item => item.id === id)
    
    if (index !== -1) {
      ticketList.splice(index, 1)
      return {
        code: 200,
        message: '删除成功'
      }
    }
    
    return {
      code: 404,
      message: '工单不存在'
    }
  },

  // 更新工单状态
  updateTicketStatus: (config) => {
    const { id, status } = JSON.parse(config.body)
    const index = ticketList.findIndex(item => item.id === id)
    
    if (index !== -1) {
      ticketList[index].status = status
      ticketList[index].updateTime = Mock.Random.datetime('yyyy-MM-dd HH:mm:ss')
      
      return {
        code: 200,
        data: ticketList[index],
        message: '状态更新成功'
      }
    }
    
    return {
      code: 404,
      message: '工单不存在'
    }
  }
}
