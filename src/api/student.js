import request from './request'

// 学生相关API
export const studentAPI = {
  // 注册
  register: (data) => {
    return request({ 
      url: '/student/register', 
      method: 'post', 
      data 
    })
  },
  // 登录
  login: (data) => {
    return request({ 
      url: '/student/login', 
      method: 'post', 
      data 
    })
  },
  // 分页查询
  page: (params) => {
    return request({ 
      url: '/student/page', 
      method: 'get', 
      params 
    })
  },
  // 根据ID获取
  getById: (id) => {
    return request({ 
      url: `/student/get/${id}`, 
      method: 'get' 
    })
  },
  // 新增
  save: (data) => {
    return request({ 
      url: '/student/save', 
      method: 'post', 
      data 
    })
  },
  // 更新
  update: (data) => {
    return request({ 
      url: '/student/update', 
      method: 'post', 
      data 
    })
  },
  // 删除
  delete: (id) => {
    return request({ 
      url: `/student/delete/${id}`, 
      method: 'post' 
    })
  }
}