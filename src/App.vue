<template>
  <el-container style="height: 100vh">
    <el-aside width="220px" style="background-color: #304156">
      <div class="logo">
        <h3>AI模型算力调度平台</h3>
      </div>
      <el-menu
        :default-active="currentRoute"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409eff"
        router
      >
        <el-menu-item index="/queue">
          <el-icon><List /></el-icon>
          <span>推理队列管理</span>
        </el-menu-item>
        <el-menu-item index="/model">
          <el-icon><Setting /></el-icon>
          <span>模型配置管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header style="background: #fff; border-bottom: 1px solid #e6e6e6; display: flex; align-items: center; padding: 0 20px;">
        <h4 style="margin: 0; color: #333;">{{ pageTitle }}</h4>
      </el-header>
      <el-main style="background: #f0f2f5; padding: 20px;">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const currentRoute = computed(() => route.path)

const titleMap = {
  '/queue': '推理队列管理',
  '/model': '模型配置管理'
}
const pageTitle = computed(() => titleMap[route.path] || 'AI模型算力调度平台')
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Microsoft YaHei', sans-serif; }
.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  border-bottom: 1px solid #3a4a5b;
}
.logo h3 { font-size: 16px; font-weight: 600; }
.el-aside { overflow: hidden; }
</style>
