import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/queue'
  },
  {
    path: '/queue',
    name: 'QueueManage',
    component: () => import('../views/QueueManage.vue')
  },
  {
    path: '/model',
    name: 'ModelManage',
    component: () => import('../views/ModelManage.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
