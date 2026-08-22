<template>
  <div class="model-manage">
    <!-- 搜索栏 -->
    <el-form :inline="true" :model="query" class="search-form">
      <el-form-item label="配置名称">
        <el-input v-model="query.configName" placeholder="请输入名称" clearable style="width: 180px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="loadConfigs">
          <el-icon><Search /></el-icon> 查询
        </el-button>
        <el-button type="success" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新增配置
        </el-button>
      </el-form-item>
    </el-form>

    <!-- 配置列表 -->
    <el-table :data="configList" v-loading="loading" border stripe style="width: 100%">
      <el-table-column prop="id" label="ID" width="70" align="center" />
      <el-table-column prop="configName" label="配置名称" width="150" />
      <el-table-column prop="modelName" label="模型名称" width="140" />
      <el-table-column prop="ollamaBaseUrl" label="Ollama地址" min-width="180" show-overflow-tooltip />
      <el-table-column prop="agentName" label="Agent名称" width="130" />
      <el-table-column prop="timeoutSeconds" label="超时(秒)" width="90" align="center" />
      <el-table-column prop="maxIters" label="最大迭代" width="90" align="center" />
      <el-table-column prop="runStatusDesc" label="运行状态" width="110" align="center">
        <template #default="{ row }">
          <el-tag :type="row.runStatus === 1 ? 'success' : 'info'" size="small">
            {{ row.runStatusDesc || (row.runStatus === 1 ? '运行中' : '已停止') }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
      <el-table-column prop="createTime" label="创建时间" width="170">
        <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="260" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
          <el-button link type="success" size="small" v-if="row.runStatus !== 1" @click="handleStart(row)">启动</el-button>
          <el-button link type="warning" size="small" v-else @click="handleStop(row)">停止</el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <el-pagination
      class="pagination"
      v-model:current-page="query.pageNum"
      v-model:page-size="query.pageSize"
      :page-sizes="[10, 20, 50]"
      :total="total"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="loadConfigs"
      @current-change="loadConfigs"
    />

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="showDialog" :title="isEdit ? '编辑配置' : '新增配置'" width="600px" destroy-on-close>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="110px">
        <el-form-item label="配置名称" prop="configName">
          <el-input v-model="form.configName" placeholder="请输入配置名称" />
        </el-form-item>
        <el-form-item label="Ollama地址" prop="ollamaBaseUrl">
          <el-input v-model="form.ollamaBaseUrl" placeholder="如: http://localhost:11434" />
        </el-form-item>
        <el-form-item label="模型名称" prop="modelName">
          <el-input v-model="form.modelName" placeholder="如: llama3" />
        </el-form-item>
        <el-form-item label="超时时间(秒)">
          <el-input-number v-model="form.timeoutSeconds" :min="10" :max="3600" style="width: 100%" />
        </el-form-item>
        <el-form-item label="Agent名称" prop="agentName">
          <el-input v-model="form.agentName" placeholder="请输入Agent名称" />
        </el-form-item>
        <el-form-item label="系统提示词" prop="sysPrompt">
          <el-input v-model="form.sysPrompt" type="textarea" :rows="4" placeholder="请输入系统提示词" />
        </el-form-item>
        <el-form-item label="最大迭代次数">
          <el-input-number v-model="form.maxIters" :min="1" :max="20" style="width: 100%" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="可选备注描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saveLoading">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { queryConfigs, getConfigDetail, saveConfig, deleteConfig, startConfig, stopConfig } from '../api/model'
import { formatDateTime } from '../utils/format'

// ========== 列表查询 ==========
const loading = ref(false)
const configList = ref([])
const total = ref(0)
const query = reactive({ pageNum: 1, pageSize: 10, configName: '' })

async function loadConfigs() {
  loading.value = true
  try {
    const data = await queryConfigs(query)
    configList.value = data.records || []
    total.value = data.total || 0
  } finally {
    loading.value = false
  }
}

// ========== 新增/编辑 ==========
const showDialog = ref(false)
const saveLoading = ref(false)
const isEdit = ref(false)
const formRef = ref(null)
const form = reactive({
  id: undefined,
  configName: '',
  ollamaBaseUrl: '',
  modelName: '',
  timeoutSeconds: 300,
  agentName: '',
  sysPrompt: '',
  maxIters: 5,
  remark: ''
})

const rules = {
  configName: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
  ollamaBaseUrl: [{ required: true, message: '请输入Ollama服务地址', trigger: 'blur' }],
  modelName: [{ required: true, message: '请输入模型名称', trigger: 'blur' }],
  agentName: [{ required: true, message: '请输入Agent名称', trigger: 'blur' }],
  sysPrompt: [{ required: true, message: '请输入系统提示词', trigger: 'blur' }]
}

function resetForm() {
  Object.assign(form, {
    id: undefined, configName: '', ollamaBaseUrl: '', modelName: '',
    timeoutSeconds: 300, agentName: '', sysPrompt: '', maxIters: 5, remark: ''
  })
}

function handleAdd() {
  resetForm()
  isEdit.value = false
  showDialog.value = true
}

async function handleEdit(row) {
  resetForm()
  isEdit.value = true
  const data = await getConfigDetail(row.id)
  Object.assign(form, {
    id: data.id,
    configName: data.configName,
    ollamaBaseUrl: data.ollamaBaseUrl,
    modelName: data.modelName,
    timeoutSeconds: data.timeoutSeconds,
    agentName: data.agentName,
    sysPrompt: data.sysPrompt,
    maxIters: data.maxIters,
    remark: data.remark
  })
  showDialog.value = true
}

async function handleSave() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  saveLoading.value = true
  try {
    await saveConfig(form)
    ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
    showDialog.value = false
    loadConfigs()
  } finally {
    saveLoading.value = false
  }
}

// ========== 删除 ==========
async function handleDelete(row) {
  await ElMessageBox.confirm(`确认删除配置「${row.configName}」吗？删除后不可恢复。`, '警告', { type: 'warning' })
  await deleteConfig(row.id)
  ElMessage.success('配置已删除')
  loadConfigs()
}

// ========== 启动/停止 ==========
async function handleStart(row) {
  await ElMessageBox.confirm(`确认启动配置「${row.configName}」吗？`, '提示', { type: 'info' })
  await startConfig(row.id)
  ElMessage.success('模型配置已启动')
  loadConfigs()
}

async function handleStop(row) {
  await ElMessageBox.confirm(`确认停止配置「${row.configName}」吗？`, '提示', { type: 'warning' })
  await stopConfig(row.id)
  ElMessage.success('模型配置已停止')
  loadConfigs()
}

// ========== 初始化 ==========
onMounted(() => {
  loadConfigs()
})
</script>

<style scoped>
.model-manage { height: 100%; }
.search-form { margin-bottom: 16px; }
.pagination { margin-top: 16px; display: flex; justify-content: flex-end; }
</style>
