import Mock from 'mockjs'
import homeApi from './mockData/home.js'
import userApi from './mockData/user.js'
import ticketApi from './mockData/ticket.js'
//拦截请求
Mock.mock('/home/getData',homeApi.getStatisticalData)

//本地获取user的数据
Mock.mock(/user\/getUser/,'get',userApi.getUserList)

//工单系统API
Mock.mock(/ticket\/getList/, 'post', ticketApi.getTicketList)
Mock.mock(/ticket\/create/, 'post', ticketApi.createTicket)
Mock.mock(/ticket\/update/, 'post', ticketApi.updateTicket)
Mock.mock(/ticket\/delete/, 'post', ticketApi.deleteTicket)
Mock.mock(/ticket\/updateStatus/, 'post', ticketApi.updateTicketStatus)
