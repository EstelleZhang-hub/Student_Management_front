<template>
  <div class="student-container">
    <h2>学生管理</h2>
    
    <!-- 搜索栏 -->
    <div class="search-bar">
      <el-input v-model="searchForm.name" placeholder="姓名" style="width: 150px; margin-right: 10px"></el-input>
      <el-input v-model="searchForm.studentId" placeholder="学号" style="width: 150px; margin-right: 10px"></el-input>
      <el-input v-model="searchForm.phone" placeholder="手机号" style="width: 150px; margin-right: 10px"></el-input>
      <el-button type="primary" @click="handleSearch">搜索</el-button>
      <el-button @click="resetSearch">重置</el-button>
      <el-button type="success" @click="handleAdd" style="margin-left: auto">新增学生</el-button>
      <el-button type="warning" @click="exportExcel">导出Excel</el-button>
    </div>
    
    <!-- 学生列表 -->
    <el-table :data="studentList" style="width: 100%" border>
      <el-table-column prop="id" label="ID" width="80"></el-table-column>
      <el-table-column prop="studentId" label="学号"></el-table-column>
      <el-table-column prop="name" label="姓名"></el-table-column>
      <el-table-column prop="gender" label="性别"></el-table-column>
      <el-table-column prop="age" label="年龄" width="80"></el-table-column>
      <el-table-column prop="phone" label="手机号"></el-table-column>
      <el-table-column prop="email" label="邮箱"></el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="180"></el-table-column>
      <el-table-column label="操作" width="150">
        <template #default="scope">
          <el-button type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button type="danger" size="small" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        v-model:current-page="pageInfo.current"
        v-model:page-size="pageInfo.size"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="pageInfo.total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      ></el-pagination>
    </div>
    
    <!-- 新增/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogType === 'add' ? '新增学生' : '编辑学生'">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="学号" prop="studentId">
          <el-input v-model="form.studentId" placeholder="请输入学号"></el-input>
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名"></el-input>
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-select v-model="form.gender" placeholder="请选择性别">
            <el-option label="男" value="男"></el-option>
            <el-option label="女" value="女"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="年龄" prop="age">
          <el-input v-model.number="form.age" type="number" placeholder="请输入年龄"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号"></el-input>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" placeholder="请输入邮箱"></el-input>
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="dialogType === 'add'">
          <el-input v-model="form.password" type="password" placeholder="请输入密码，默认123456"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { studentAPI } from '../api/student'
import * as XLSX from 'xlsx'

const router = useRouter()
const studentList = ref([])
const pageInfo = reactive({
  current: 1,
  size: 10,
  total: 0
})
const searchForm = reactive({
  name: '',
  studentId: '',
  phone: ''
})
const dialogVisible = ref(false)
const dialogType = ref('add')
const formRef = ref(null)
const form = reactive({
  id: '',
  studentId: '',
  name: '',
  gender: '',
  age: '',
  phone: '',
  email: '',
  password: ''
})

const rules = {
  studentId: [
    { required: true, message: '请输入学号', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  gender: [
    { required: true, message: '请选择性别', trigger: 'blur' }
  ],
  age: [
    { required: true, message: '请输入年龄', trigger: 'blur' },
    { type: 'number', message: '年龄必须是数字', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ]
}

// 加载学生列表
const loadStudentList = async () => {
  try {
    const params = {
      page: pageInfo.current,
      size: pageInfo.size,
      name: searchForm.name,
      studentId: searchForm.studentId,
      phone: searchForm.phone
    }
    const res = await studentAPI.page(params)
    studentList.value = res.data.records
    pageInfo.total = res.data.total
  } catch (error) {
    ElMessage.error(error.message || '加载失败')
  }
}

// 搜索
const handleSearch = () => {
  pageInfo.current = 1
  loadStudentList()
}

// 重置搜索
const resetSearch = () => {
  searchForm.name = ''
  searchForm.studentId = ''
  searchForm.phone = ''
  pageInfo.current = 1
  loadStudentList()
}

// 分页大小变化
const handleSizeChange = (size) => {
  pageInfo.size = size
  loadStudentList()
}

// 页码变化
const handleCurrentChange = (current) => {
  pageInfo.current = current
  loadStudentList()
}

// 新增学生
const handleAdd = () => {
  dialogType.value = 'add'
  Object.assign(form, {
    id: '',
    studentId: '',
    name: '',
    gender: '',
    age: '',
    phone: '',
    email: '',
    password: ''
  })
  dialogVisible.value = true
}

// 编辑学生
const handleEdit = (row) => {
  dialogType.value = 'edit'
  Object.assign(form, row)
  dialogVisible.value = true
}

// 删除学生
const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除该学生吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await studentAPI.delete(id)
    ElMessage.success('删除成功')
    loadStudentList()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败')
    }
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (dialogType.value === 'add') {
          await studentAPI.save(form)
          ElMessage.success('新增成功')
        } else {
          await studentAPI.update(form)
          ElMessage.success('更新成功')
        }
        dialogVisible.value = false
        loadStudentList()
      } catch (error) {
        ElMessage.error(error.message || '操作失败')
      }
    }
  })
}

// 导出Excel
const exportExcel = () => {
  // 准备导出数据
  const exportData = studentList.value.map(item => ({
    ID: item.id,
    学号: item.studentId,
    姓名: item.name,
    性别: item.gender,
    年龄: item.age,
    手机号: item.phone,
    邮箱: item.email,
    创建时间: item.createTime
  }))
  
  // 创建工作簿
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(exportData)
  XLSX.utils.book_append_sheet(wb, ws, '学生列表')
  
  // 导出文件
  XLSX.writeFile(wb, '学生列表.xlsx')
  ElMessage.success('导出成功')
}

// 初始化
onMounted(() => {
  loadStudentList()
})
</script>

<style scoped>
.student-container {
  padding: 20px;
  background-color: white;
  margin: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.search-bar {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.dialog-footer {
  text-align: right;
}
</style>