<template>
  <div class="queue-manage">
    <el-tabs v-model="activeTab" type="border-card">
      <!-- 推理任务列表 -->
      <el-tab-pane label="推理任务" name="tasks">
        <!-- 搜索栏 -->
        <el-form :inline="true" :model="taskQuery" class="search-form">
          <el-form-item label="任务分类">
            <el-input v-model="taskQuery.taskCategory" placeholder="请输入分类" clearable style="width: 160px" />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="taskQuery.status" placeholder="全部" clearable style="width: 130px">
              <el-option label="待处理" :value="0" />
              <el-option label="处理中" :value="1" />
              <el-option label="已完成" :value="2" />
              <el-option label="失败" :value="3" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadTasks">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button type="success" @click="showSubmitDialog = true">
              <el-icon><Plus /></el-icon> 提交任务
            </el-button>
          </el-form-item>
        </el-form>

        <!-- 任务表格 -->
        <el-table :data="taskList" v-loading="taskLoading" border stripe style="width: 100%">
          <el-table-column prop="id" label="ID" width="70" align="center" />
          <el-table-column prop="modelConfigId" label="配置ID" width="90" align="center">
            <template #default="{ row }">{{ row.modelConfigId || '-' }}</template>
          </el-table-column>
          <el-table-column prop="modelGroup" label="模型分组" width="100" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.modelGroup" type="info" size="small">{{ row.modelGroup }}</el-tag>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column prop="taskCategory" label="任务分类" width="130" />
          <el-table-column label="类型" width="90" align="center">
            <template #default="{ row }">
              <el-tag :type="row.ragParams ? 'warning' : 'info'" size="small">
                {{ row.ragParams ? 'RAG' : '普通' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="prompt" label="提示词" min-width="180" show-overflow-tooltip />
          <el-table-column prop="sysPrompt" label="系统提示词" width="140" show-overflow-tooltip>
            <template #default="{ row }">{{ row.sysPrompt || '-' }}</template>
          </el-table-column>
          <el-table-column prop="statusDesc" label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="statusTagType(row.status)" size="small">{{ row.statusDesc }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="callbackType" label="回调类型" width="100" align="center" />
          <el-table-column prop="retryCount" label="重试" width="70" align="center" />
          <el-table-column prop="enqueueTime" label="入队时间" width="170">
            <template #default="{ row }">{{ formatDateTime(row.enqueueTime) }}</template>
          </el-table-column>
          <el-table-column prop="endInferenceTime" label="完成时间" width="170">
            <template #default="{ row }">{{ formatDateTime(row.endInferenceTime) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="160" align="center" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="viewTaskDetail(row)">详情</el-button>
              <el-button link type="warning" size="small" v-if="row.status === 0" @click="handleCancelTask(row)">取消</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <el-pagination
          class="pagination"
          v-model:current-page="taskQuery.pageNum"
          v-model:page-size="taskQuery.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="taskTotal"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadTasks"
          @current-change="loadTasks"
        />
      </el-tab-pane>

      <!-- 审计日志 -->
      <el-tab-pane label="审计日志" name="logs">
        <el-form :inline="true" :model="logQuery" class="search-form">
          <el-form-item label="队列ID">
            <el-input v-model="logQuery.queueId" placeholder="队列ID" clearable style="width: 120px" />
          </el-form-item>
          <el-form-item label="模型名称">
            <el-input v-model="logQuery.modelName" placeholder="模型名称" clearable style="width: 160px" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadAuditLogs">
              <el-icon><Search /></el-icon> 查询
            </el-button>
          </el-form-item>
        </el-form>

        <el-table :data="logList" v-loading="logLoading" border stripe style="width: 100%">
          <el-table-column prop="id" label="ID" width="70" align="center" />
          <el-table-column prop="queueId" label="队列ID" width="90" align="center" />
          <el-table-column prop="modelName" label="模型名称" width="140" />
          <el-table-column prop="promptTokens" label="Prompt Tokens" width="130" align="center" />
          <el-table-column prop="completionTokens" label="Completion Tokens" width="150" align="center" />
          <el-table-column prop="totalTokens" label="Total Tokens" width="120" align="center" />
          <el-table-column prop="latencyMs" label="耗时(ms)" width="100" align="center" />
          <el-table-column prop="status" label="状态" width="80" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
                {{ row.status === 1 ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="errorMessage" label="错误信息" width="140" show-overflow-tooltip>
            <template #default="{ row }">{{ row.errorMessage || '-' }}</template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="170">
            <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="80" align="center" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="viewLogDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-pagination
          class="pagination"
          v-model:current-page="logQuery.pageNum"
          v-model:page-size="logQuery.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="logTotal"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadAuditLogs"
          @current-change="loadAuditLogs"
        />
      </el-tab-pane>
    </el-tabs>

    <!-- 提交任务弹窗 -->
    <el-dialog v-model="showSubmitDialog" title="提交推理任务" width="620px" destroy-on-close>
      <el-form :model="submitForm" :rules="submitRules" ref="submitRef" label-width="110px">
        <el-form-item label="模型配置ID" prop="modelConfigId">
          <el-input-number v-model="submitForm.modelConfigId" :min="1" style="width: 100%" placeholder="指定具体配置" />
          <div style="color: #909399; font-size: 12px; line-height: 1.4; margin-top: 4px;">指定具体配置ID，或与下方模型分组二选一</div>
        </el-form-item>
        <el-form-item label="模型分组" prop="modelGroup">
          <el-input v-model="submitForm.modelGroup" placeholder="可选，由系统自动挑选组内配置" />
        </el-form-item>
        <el-form-item label="任务分类" prop="taskCategory">
          <el-input v-model="submitForm.taskCategory" placeholder="如: text_generation" />
        </el-form-item>
        <el-form-item label="提示词" prop="prompt">
          <el-input v-model="submitForm.prompt" type="textarea" :rows="4" placeholder="请输入推理提示词" />
        </el-form-item>
        <el-form-item label="系统提示词">
          <el-input v-model="submitForm.sysPrompt" type="textarea" :rows="3" placeholder="可选，仅基础模型类型任务使用" />
        </el-form-item>
        <el-form-item label="知识库检索">
          <el-switch v-model="submitForm.ragEnabled" active-text="RAG增强" />
          <div style="color: #909399; font-size: 12px; line-height: 1.4; margin-top: 4px;">
            开启后先检索模型配置绑定的知识库，再组装提示词推理，回调结果携带来源引用
          </div>
        </el-form-item>
        <template v-if="submitForm.ragEnabled">
          <el-form-item label="返回条数(topK)">
            <el-input-number v-model="submitForm.ragTopK" :min="1" :max="50" style="width: 100%" placeholder="默认5" />
          </el-form-item>
          <el-form-item label="相似度阈值">
            <el-input-number v-model="submitForm.ragScoreThreshold" :min="0" :max="1" :step="0.05"
              style="width: 100%" placeholder="默认0.0" />
          </el-form-item>
          <el-form-item label="提示词模板">
            <el-input v-model="submitForm.ragTemplate" type="textarea" :rows="3"
              placeholder="可选，须包含{context}与{question}占位符，留空使用内置模板" />
          </el-form-item>
        </template>
        <el-form-item label="回调类型" prop="callbackType">
          <el-select v-model="submitForm.callbackType" placeholder="请选择" style="width: 100%">
            <el-option label="REDIS" value="REDIS" />
            <el-option label="HTTP" value="HTTP" />
            <el-option label="DB" value="DB" />
          </el-select>
        </el-form-item>
        <el-form-item label="回调地址" prop="callbackAddress" v-if="submitForm.callbackType === 'HTTP'">
          <el-input v-model="submitForm.callbackAddress" placeholder="http://..." />
        </el-form-item>
        <el-form-item label="最大重试">
          <el-input-number v-model="submitForm.maxRetry" :min="0" :max="10" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showSubmitDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitTask" :loading="submitLoading">提交</el-button>
      </template>
    </el-dialog>

    <!-- 审计日志详情弹窗 -->
    <el-dialog v-model="showLogDetailDialog" title="审计日志详情" width="700px" destroy-on-close>
      <el-descriptions :column="2" border v-if="logDetail">
        <el-descriptions-item label="日志ID">{{ logDetail.id }}</el-descriptions-item>
        <el-descriptions-item label="队列ID">{{ logDetail.queueId }}</el-descriptions-item>
        <el-descriptions-item label="模型名称">{{ logDetail.modelName }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="logDetail.status === 1 ? 'success' : 'danger'" size="small">
            {{ logDetail.status === 1 ? '成功' : '失败' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="Prompt Tokens">{{ logDetail.promptTokens }}</el-descriptions-item>
        <el-descriptions-item label="Completion Tokens">{{ logDetail.completionTokens }}</el-descriptions-item>
        <el-descriptions-item label="Total Tokens">{{ logDetail.totalTokens }}</el-descriptions-item>
        <el-descriptions-item label="耗时(ms)">{{ logDetail.latencyMs }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ formatDateTime(logDetail.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="请求体" :span="2" v-if="logDetail.requestBody">
          <div style="white-space: pre-wrap; max-height: 200px; overflow-y: auto; font-size: 12px; word-break: break-all;">{{ logDetail.requestBody }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="响应体" :span="2" v-if="logDetail.responseBody">
          <div style="white-space: pre-wrap; max-height: 200px; overflow-y: auto; font-size: 12px; word-break: break-all;">{{ logDetail.responseBody }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="错误信息" :span="2" v-if="logDetail.errorMessage">
          <span style="color: #f56c6c; white-space: pre-wrap;">{{ logDetail.errorMessage }}</span>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 任务详情弹窗 -->
    <el-dialog v-model="showDetailDialog" title="任务详情" width="800px" destroy-on-close>
      <div v-if="taskDetail" class="task-detail">
        <!-- 基本信息 -->
        <el-descriptions :column="3" border class="detail-section">
          <el-descriptions-item label="任务ID" :span="1">{{ taskDetail.id }}</el-descriptions-item>
          <el-descriptions-item label="状态" :span="1">
            <el-tag :type="statusTagType(taskDetail.status)" size="small">{{ taskDetail.statusDesc }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="任务分类" :span="1">{{ taskDetail.taskCategory }}</el-descriptions-item>
          <el-descriptions-item label="模型配置ID" :span="1">{{ taskDetail.modelConfigId || '-' }}</el-descriptions-item>
          <el-descriptions-item label="模型分组" :span="1">{{ taskDetail.modelGroup || '-' }}</el-descriptions-item>
          <el-descriptions-item label="重试次数" :span="1">{{ taskDetail.retryCount }}</el-descriptions-item>
        </el-descriptions>

        <!-- 回调信息 -->
        <el-descriptions :column="2" border class="detail-section">
          <el-descriptions-item label="回调类型">{{ taskDetail.callbackType }}</el-descriptions-item>
          <el-descriptions-item label="回调地址">{{ taskDetail.callbackAddress || '-' }}</el-descriptions-item>
        </el-descriptions>

        <!-- 时间节点 -->
        <el-descriptions :column="2" border class="detail-section">
          <el-descriptions-item label="入队时间">{{ formatDateTime(taskDetail.enqueueTime) }}</el-descriptions-item>
          <el-descriptions-item label="开始推理时间">{{ formatDateTime(taskDetail.startInferenceTime) }}</el-descriptions-item>
          <el-descriptions-item label="结束推理时间">{{ formatDateTime(taskDetail.endInferenceTime) }}</el-descriptions-item>
          <el-descriptions-item label="回调完成时间">{{ formatDateTime(taskDetail.callbackTime) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间" :span="2">{{ formatDateTime(taskDetail.createTime) }}</el-descriptions-item>
        </el-descriptions>

        <!-- 提示词内容 -->
        <div class="content-section">
          <div class="content-label">推理提示词</div>
          <div class="content-box">{{ taskDetail.prompt }}</div>
        </div>

        <div class="content-section" v-if="taskDetail.sysPrompt">
          <div class="content-label">系统提示词</div>
          <div class="content-box">{{ taskDetail.sysPrompt }}</div>
        </div>

        <!-- RAG检索参数 -->
        <div class="content-section" v-if="taskDetail.ragParams">
          <div class="content-label">RAG检索参数</div>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="检索知识库">{{ ragParamsView.collections }}</el-descriptions-item>
            <el-descriptions-item label="返回条数">{{ ragParamsView.topK }}</el-descriptions-item>
            <el-descriptions-item label="相似度阈值">{{ ragParamsView.scoreThreshold }}</el-descriptions-item>
            <el-descriptions-item label="Embedding配置">{{ ragParamsView.embeddingConfigId }}</el-descriptions-item>
            <el-descriptions-item label="提示词模板" :span="2">
              <div style="white-space: pre-wrap;">{{ ragParamsView.template }}</div>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- RAG检索来源 -->
        <div class="content-section" v-if="ragSourcesView.length">
          <div class="content-label">检索来源（{{ ragSourcesView.length }}条）</div>
          <div v-for="(src, idx) in ragSourcesView" :key="idx" class="rag-source-item">
            <div class="rag-source-head">
              <el-tag type="warning" size="small">{{ src.collection }}</el-tag>
              <span class="rag-source-score">相似度 {{ Number(src.score).toFixed(4) }}</span>
            </div>
            <div class="content-box" style="margin-top: 6px;">{{ src.content }}</div>
          </div>
        </div>

        <!-- 推理结果 -->
        <div class="content-section" v-if="taskDetail.responseContent">
          <div class="content-label">推理结果</div>
          <div class="content-box result-box">{{ taskDetail.responseContent }}</div>
        </div>

        <!-- 回调结果 -->
        <div class="content-section" v-if="taskDetail.callbackResult">
          <div class="content-label">回调结果</div>
          <div class="content-box">{{ taskDetail.callbackResult }}</div>
        </div>

        <!-- 错误信息 -->
        <div class="content-section" v-if="taskDetail.errorMessage">
          <div class="content-label">错误信息</div>
          <div class="content-box error-box">{{ taskDetail.errorMessage }}</div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { queryTasks, getTaskDetail, submitTask, submitRagTask, cancelTask, queryAuditLogs } from '../api/queue'
import { formatDateTime } from '../utils/format'

const activeTab = ref('tasks')

// ========== 任务列表 ==========
const taskLoading = ref(false)
const taskList = ref([])
const taskTotal = ref(0)
const taskQuery = reactive({ pageNum: 1, pageSize: 10, taskCategory: '', status: undefined })

async function loadTasks() {
  taskLoading.value = true
  try {
    const data = await queryTasks(taskQuery)
    taskList.value = data.records || []
    taskTotal.value = data.total || 0
  } finally {
    taskLoading.value = false
  }
}

function statusTagType(status) {
  const map = { 0: 'info', 1: 'warning', 2: 'success', 3: 'danger' }
  return map[status] || 'info'
}

// ========== 提交任务 ==========
const showSubmitDialog = ref(false)
const submitLoading = ref(false)
const submitRef = ref(null)
const submitForm = reactive({
  modelConfigId: undefined,
  modelGroup: '',
  taskCategory: '',
  prompt: '',
  sysPrompt: '',
  callbackType: 'DB',
  callbackAddress: '',
  maxRetry: 3,
  ragEnabled: false,
  ragTopK: undefined,
  ragScoreThreshold: undefined,
  ragTemplate: ''
})
const submitRules = {
  modelConfigId: [{
    validator: (rule, value, callback) => {
      if (!value && !submitForm.modelGroup) {
        callback(new Error('模型配置ID与模型分组至少填写一项'))
      } else {
        callback()
      }
    }, trigger: 'change'
  }],
  modelGroup: [{
    validator: (rule, value, callback) => {
      if (!value && !submitForm.modelConfigId) {
        callback(new Error('模型配置ID与模型分组至少填写一项'))
      } else {
        callback()
      }
    }, trigger: 'blur'
  }],
  taskCategory: [{ required: true, message: '请输入任务分类', trigger: 'blur' }],
  prompt: [{ required: true, message: '请输入提示词', trigger: 'blur' }],
  callbackType: [{ required: true, message: '请选择回调类型', trigger: 'change' }]
}

async function handleSubmitTask() {
  const valid = await submitRef.value.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    const { ragEnabled, ragTopK, ragScoreThreshold, ragTemplate, ...base } = submitForm
    if (ragEnabled) {
      const rag = {}
      if (ragTopK !== undefined && ragTopK !== null) rag.topK = ragTopK
      if (ragScoreThreshold !== undefined && ragScoreThreshold !== null) rag.scoreThreshold = ragScoreThreshold
      if (ragTemplate && ragTemplate.trim()) rag.template = ragTemplate.trim()
      await submitRagTask({ ...base, rag })
      ElMessage.success('RAG任务提交成功')
    } else {
      await submitTask(base)
      ElMessage.success('任务提交成功')
    }
    showSubmitDialog.value = false
    Object.assign(submitForm, {
      modelConfigId: undefined, modelGroup: '', taskCategory: '', prompt: '', sysPrompt: '',
      callbackType: 'DB', callbackAddress: '', maxRetry: 3,
      ragEnabled: false, ragTopK: undefined, ragScoreThreshold: undefined, ragTemplate: ''
    })
    loadTasks()
  } finally {
    submitLoading.value = false
  }
}

// ========== 任务详情 ==========
const showDetailDialog = ref(false)
const taskDetail = ref(null)

function parseJson(str, fallback) {
  try {
    return str ? JSON.parse(str) : fallback
  } catch (e) {
    return fallback
  }
}

const ragParamsView = computed(() => {
  const params = parseJson(taskDetail.value?.ragParams, {})
  return {
    collections: params.collections && params.collections.length ? params.collections.join('、') : '跟随模型配置绑定',
    topK: params.topK ?? '默认(5)',
    scoreThreshold: params.scoreThreshold ?? '默认(0.0)',
    embeddingConfigId: params.embeddingConfigId ?? '平台默认',
    template: params.template || '（内置默认模板）'
  }
})

const ragSourcesView = computed(() => parseJson(taskDetail.value?.ragSources, []) || [])

async function viewTaskDetail(row) {
  const data = await getTaskDetail(row.id)
  taskDetail.value = data
  showDetailDialog.value = true
}

// ========== 取消任务 ==========
async function handleCancelTask(row) {
  await ElMessageBox.confirm(`确认取消任务 #${row.id} 吗？`, '提示', { type: 'warning' })
  await cancelTask(row.id)
  ElMessage.success('任务已取消')
  loadTasks()
}

// ========== 审计日志 ==========
const logLoading = ref(false)
const logList = ref([])
const logTotal = ref(0)
const logQuery = reactive({ pageNum: 1, pageSize: 10, queueId: '', modelName: '' })

async function loadAuditLogs() {
  logLoading.value = true
  try {
    const data = await queryAuditLogs(logQuery)
    logList.value = data.records || []
    logTotal.value = data.total || 0
  } finally {
    logLoading.value = false
  }
}

// ========== 审计日志详情 ==========
const showLogDetailDialog = ref(false)
const logDetail = ref(null)

async function viewLogDetail(row) {
  logDetail.value = row
  showLogDetailDialog.value = true
}

// ========== 初始化 ==========
onMounted(() => {
  loadTasks()
  loadAuditLogs()
})
</script>

<style scoped>
.queue-manage { height: 100%; }
.search-form { margin-bottom: 16px; }
.pagination { margin-top: 16px; display: flex; justify-content: flex-end; }

/* 任务详情弹窗样式 */
.task-detail {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 8px;
}

.task-detail .detail-section {
  margin-bottom: 16px;
}

.task-detail .content-section {
  margin-bottom: 16px;
}

.task-detail .content-label {
  font-weight: 500;
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
  padding-left: 12px;
  border-left: 3px solid #409eff;
}

.task-detail .content-box {
  background: #f5f7fa;
  border-radius: 4px;
  padding: 12px 16px;
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 200px;
  overflow-y: auto;
  color: #303133;
}

.task-detail .result-box {
  background: #f0f9eb;
  border: 1px solid #e1f3d8;
}

.task-detail .error-box {
  background: #fef0f0;
  border: 1px solid #fde2e2;
  color: #f56c6c;
}

.task-detail .rag-source-item {
  margin-bottom: 10px;
}

.task-detail .rag-source-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.task-detail .rag-source-score {
  font-size: 12px;
  color: #909399;
}
</style>
