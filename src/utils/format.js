/**
 * 日期格式化工具
 * 统一使用 yyyy-MM-dd HH:mm:ss 格式展示时间
 */

/**
 * 将日期字符串或时间戳格式化为 yyyy-MM-dd HH:mm:ss
 * @param {string|number|Date} value - 日期值
 * @returns {string} 格式化后的字符串，值为空时返回 '--'
 */
export function formatDateTime(value) {
  if (!value) return '--'
  const d = new Date(value)
  if (isNaN(d.getTime())) return '--'
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}
