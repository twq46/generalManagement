import Mock from 'mockjs'
import homeApi from './mockData/home.js'
import userApi from './mockData/user.js'
import ticketApi from './mockData/ticket.js'

//拦截请求
Mock.mock('/home/getData',homeApi.getStatisticalData)

//本地获取user的数据
Mock.mock(/user\/getUser/,'get',userApi.getUserList)

//工单管理相关API
Mock.mock(/ticket\/getTicket/,'get',ticketApi.getTicketList)
Mock.mock(/ticket\/getDetail/,'get',ticketApi.getTicketDetail)
Mock.mock(/ticket\/create/,'post',ticketApi.createTicket)
Mock.mock(/ticket\/update/,'post',ticketApi.updateTicket)
Mock.mock(/ticket\/delete/,'post',ticketApi.deleteTicket)
Mock.mock(/ticket\/assign/,'post',ticketApi.assignTicket)
Mock.mock(/ticket\/statistics/,'get',ticketApi.getTicketStatistics)
