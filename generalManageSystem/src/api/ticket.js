import { request } from './request.js'

// 获取工单列表
export const getTicketList = (params) => {
  return request({
    url: '/ticket/getList',
    method: 'post',
    data: params
  })
}

// 创建工单
export const createTicket = (data) => {
  return request({
    url: '/ticket/create',
    method: 'post',
    data
  })
}

// 更新工单
export const updateTicket = (data) => {
  return request({
    url: '/ticket/update',
    method: 'post',
    data
  })
}

// 删除工单
export const deleteTicket = (id) => {
  return request({
    url: '/ticket/delete',
    method: 'post',
    data: { id }
  })
}

// 更新工单状态
export const updateTicketStatus = (data) => {
  return request({
    url: '/ticket/updateStatus',
    method: 'post',
    data
  })
}
