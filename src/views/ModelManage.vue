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
      <el-table-column prop="modelGroup" label="模型分组" width="100" align="center">
        <template #default="{ row }">
          <el-tag v-if="row.modelGroup" type="info" size="small">{{ row.modelGroup }}</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="baseType" label="基座类型" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.baseType === 'openai' ? 'danger' : row.baseType === 'vllm' ? 'success' : ''" size="small">
            {{ row.baseType || 'ollama' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="modelType" label="模型类型" width="110" align="center">
        <template #default="{ row }">
          <el-tag :type="row.modelType === 2 ? 'success' : ''" size="small">
            {{ row.modelType === 2 ? 'Embedding' : 'LLM大模型' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="configType" label="配置类型" width="110" align="center">
        <template #default="{ row }">
          <template v-if="row.modelType !== 2">
            <el-tag :type="row.configType === 1 ? '' : 'warning'" size="small">
              {{ row.configType === 1 ? '固定提示词' : '基础模型' }}
            </el-tag>
          </template>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="modelName" label="模型名称" width="140" />
      <el-table-column prop="ragCollections" label="知识库" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <template v-if="row.ragCollections">
            <el-tag v-for="name in row.ragCollections.split(',')" :key="name" type="warning" size="small"
              style="margin: 2px 4px 2px 0">{{ name }}</el-tag>
          </template>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="modelBaseUrl" label="服务地址" min-width="180" show-overflow-tooltip />
      <el-table-column prop="agentName" label="Agent名称" width="130" />
      <el-table-column prop="timeoutSeconds" label="超时(秒)" width="90" align="center" />
      <el-table-column prop="maxIters" label="最大迭代" width="90" align="center" />
      <el-table-column prop="temperature" label="温度" width="80" align="center" />
      <el-table-column prop="topP" label="Top P" width="80" align="center" />
      <el-table-column prop="thinkingLevel" label="思考档位" width="100" align="center">
        <template #default="{ row }">
          <el-tag v-if="row.thinkingLevel" size="small">{{ row.thinkingLevel }}</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="healthStatus" label="心跳状态" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.healthStatus === 1 ? 'success' : row.healthStatus === 2 ? 'danger' : 'info'" size="small">
            {{ row.healthStatus === 1 ? '健康' : row.healthStatus === 2 ? '异常' : '未检测' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="lastHeartbeatTime" label="最近心跳" width="170">
        <template #default="{ row }">{{ row.lastHeartbeatTime ? formatDateTime(row.lastHeartbeatTime) : '-' }}</template>
      </el-table-column>
      <el-table-column prop="heartbeatMessage" label="心跳信息" width="140" show-overflow-tooltip>
        <template #default="{ row }">{{ row.heartbeatMessage || '-' }}</template>
      </el-table-column>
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
    <el-dialog v-model="showDialog" :title="isEdit ? '编辑配置' : '新增配置'" width="720px" destroy-on-close>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="120px">
        <el-divider content-position="left">基本信息</el-divider>
        <el-form-item label="配置名称" prop="configName">
          <el-input v-model="form.configName" placeholder="请输入配置名称" />
        </el-form-item>
        <el-form-item label="模型类型" prop="modelType">
          <el-radio-group v-model="form.modelType">
            <el-radio :value="1">LLM大模型</el-radio>
            <el-radio :value="2">Embedding向量模型</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="模型分组">
          <el-input v-model="form.modelGroup" placeholder="可选，同组为同一模型的不同部署" />
        </el-form-item>
        <el-form-item label="基座类型" prop="baseType">
          <el-select v-model="form.baseType" placeholder="请选择基座类型" style="width: 100%">
            <el-option label="Ollama（本地服务）" value="ollama" />
            <el-option label="vLLM（自建部署）" value="vllm" />
            <el-option label="OpenAI（商用API）" value="openai" />
          </el-select>
        </el-form-item>
        <el-form-item :label="form.baseType === 'ollama' ? 'Ollama地址' : '服务地址'" prop="modelBaseUrl">
          <el-input v-model="form.modelBaseUrl"
            :placeholder="form.baseType === 'ollama' ? '如: http://localhost:11434' : '如: https://api.openai.com/v1'" />
        </el-form-item>
        <el-form-item v-if="form.baseType !== 'ollama'" label="API密钥" prop="apiKey">
          <el-input v-model="form.apiKey" type="password" show-password
            :placeholder="form.baseType === 'openai' ? '请输入API密钥（必填）' : '可选，视部署情况填写'" />
        </el-form-item>
        <el-form-item label="模型名称" prop="modelName">
          <el-input v-model="form.modelName" placeholder="如: llama3" />
        </el-form-item>
        <el-form-item label="知识库绑定" v-if="form.modelType === 1">
          <el-select v-model="form.ragCollections" multiple filterable allow-create default-first-option
            placeholder="可选，选择或输入知识库名称" style="width: 100%">
            <el-option v-for="name in collectionOptions" :key="name" :label="name" :value="name" />
          </el-select>
          <div style="color: #909399; font-size: 12px; line-height: 1.4; margin-top: 4px;">
            提交RAG检索增强推理任务时自动检索这些知识库，可多选；请求中可覆盖
          </div>
        </el-form-item>
        <!-- LLM大模型专属字段 -->
        <template v-if="form.modelType === 1">
          <el-form-item label="Agent名称" prop="agentName">
            <el-input v-model="form.agentName" placeholder="请输入Agent名称" />
          </el-form-item>
          <el-form-item label="配置类型" prop="configType">
            <el-radio-group v-model="form.configType">
              <el-radio :value="1">固定提示词模型</el-radio>
              <el-radio :value="2">基础模型</el-radio>
            </el-radio-group>
            <div style="color: #909399; font-size: 12px; line-height: 1.4; margin-top: 4px;">
              <template v-if="form.configType === 1">平台内置固定sysPrompt，外部调用时无需传入</template>
              <template v-else>仅建立模型运行环境，sysPrompt与用户提示词均由外部传入</template>
            </div>
          </el-form-item>
          <el-form-item label="系统提示词" prop="sysPrompt">
            <el-input v-model="form.sysPrompt" type="textarea" :rows="4"
              :placeholder="form.configType === 1 ? '请输入系统提示词（固定提示词类型必填）' : '可选，基础模型类型下可为空'" />
          </el-form-item>
        </template>
        <!-- Embedding向量模型专属字段 -->
        <el-form-item v-if="form.modelType === 2" label="向量维度">
          <el-input-number v-model="form.embeddingDim" :min="0" :max="4096" :step="128" style="width: 100%" placeholder="可选，指定向量维度" />
        </el-form-item>

        <el-divider content-position="left">推理参数</el-divider>
        <el-form-item label="超时时间(秒)">
          <el-input-number v-model="form.timeoutSeconds" :min="10" :max="3600" style="width: 100%" />
        </el-form-item>
        <el-form-item label="最大迭代次数">
          <el-input-number v-model="form.maxIters" :min="1" :max="20" style="width: 100%" />
        </el-form-item>
        <el-form-item label="上下文窗口(num_ctx)">
          <el-input-number v-model="form.numCtx" :min="0" :max="128000" :step="1024" style="width: 100%" placeholder="0表示不限制" />
        </el-form-item>
        <el-form-item label="最大输出Token">
          <el-input-number v-model="form.numPredict" :min="-1" :max="128000" :step="256" style="width: 100%" placeholder="-1表示不限制" />
        </el-form-item>
        <el-form-item label="采样温度">
          <el-slider v-model="form.temperature" :min="0" :max="2" :step="0.1" show-input style="margin-right: 20px" />
        </el-form-item>
        <el-form-item label="核采样(top_p)">
          <el-slider v-model="form.topP" :min="0" :max="1" :step="0.05" show-input style="margin-right: 20px" />
        </el-form-item>

        <el-divider content-position="left">运行参数</el-divider>
        <el-form-item v-if="form.baseType === 'ollama'" label="内存驻留时长">
          <el-input v-model="form.keepAlive" placeholder="如: 5m、24h、168h，留空默认168h" />
        </el-form-item>
        <el-form-item v-if="form.baseType === 'ollama'" label="思考档位">
          <el-select v-model="form.thinkingLevel" placeholder="不传递think参数" clearable style="width: 100%">
            <el-option label="disabled" value="disabled" />
            <el-option label="enabled" value="enabled" />
            <el-option label="low" value="low" />
            <el-option label="medium" value="medium" />
            <el-option label="high" value="high" />
          </el-select>
        </el-form-item>

        <el-divider content-position="left">其他</el-divider>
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
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { queryConfigs, getConfigDetail, saveConfig, deleteConfig, startConfig, stopConfig } from '../api/model'
import { listCollections } from '../api/rag'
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
  modelType: 1,
  modelGroup: '',
  baseType: 'ollama',
  apiKey: '',
  modelBaseUrl: '',
  modelName: '',
  ragCollections: [],
  timeoutSeconds: 300,
  agentName: '',
  sysPrompt: '',
  configType: 1,
  maxIters: 5,
  numCtx: undefined,
  numPredict: undefined,
  temperature: undefined,
  topP: undefined,
  keepAlive: '',
  thinkingLevel: '',
  embeddingDim: undefined,
  remark: ''
})

// 知识库（Milvus Collection）选项，加载失败时静默降级为手动输入
const collectionOptions = ref([])
async function loadCollections() {
  try {
    collectionOptions.value = await listCollections() || []
  } catch (e) {
    collectionOptions.value = []
  }
}

const rules = computed(() => ({
  configName: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
  modelType: [{ required: true, message: '请选择模型类型', trigger: 'change' }],
  baseType: [{ required: true, message: '请选择基座类型', trigger: 'change' }],
  modelBaseUrl: [{ required: true, message: '请输入服务地址', trigger: 'blur' }],
  modelName: [{ required: true, message: '请输入模型名称', trigger: 'blur' }],
  agentName: [{ required: form.modelType === 1, message: '请输入Agent名称', trigger: 'blur' }],
  configType: [{ required: form.modelType === 1, message: '请选择配置类型', trigger: 'change' }],
  sysPrompt: [{ required: form.modelType === 1 && form.configType === 1, message: '请输入系统提示词', trigger: 'blur' }],
  apiKey: [{ required: form.baseType === 'openai', message: '请输入API密钥', trigger: 'blur' }]
}))

function resetForm() {
  Object.assign(form, {
    id: undefined, configName: '', modelType: 1, modelGroup: '', baseType: 'ollama', apiKey: '',
    modelBaseUrl: '', modelName: '', ragCollections: [],
    timeoutSeconds: 300, agentName: '', sysPrompt: '', configType: 1, maxIters: 5,
    numCtx: undefined, numPredict: undefined, temperature: undefined, topP: undefined,
    keepAlive: '', thinkingLevel: '', embeddingDim: undefined, remark: ''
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
    modelType: data.modelType || 1,
    modelGroup: data.modelGroup || '',
    baseType: data.baseType || 'ollama',
    apiKey: data.apiKey || '',
    modelBaseUrl: data.modelBaseUrl,
    modelName: data.modelName,
    ragCollections: data.ragCollections ? data.ragCollections.split(',').filter(Boolean) : [],
    timeoutSeconds: data.timeoutSeconds,
    agentName: data.agentName,
    sysPrompt: data.sysPrompt,
    configType: data.configType || 1,
    maxIters: data.maxIters,
    numCtx: data.numCtx,
    numPredict: data.numPredict,
    temperature: data.temperature,
    topP: data.topP,
    keepAlive: data.keepAlive || '',
    thinkingLevel: data.thinkingLevel || '',
    embeddingDim: data.embeddingDim,
    remark: data.remark
  })
  showDialog.value = true
}

async function handleSave() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  saveLoading.value = true
  try {
    const payload = {
      ...form,
      ragCollections: form.modelType === 1 ? (form.ragCollections || []).join(',') : ''
    }
    await saveConfig(payload)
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
  loadCollections()
})
</script>

<style scoped>
.model-manage { height: 100%; }
.search-form { margin-bottom: 16px; }
.pagination { margin-top: 16px; display: flex; justify-content: flex-end; }
</style>
