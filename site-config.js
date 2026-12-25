/*
 * MORVEX 询盘发送配置
 *
 * 二选一：
 * 1. inquiryEndpoint：填写支持跨域 JSON POST 的表单服务、CRM 或自有 API 地址。
 * 2. contactEmail：暂无接口时填写正式业务邮箱，提交后会打开邮件草稿。
 *
 * 两项都留空时，页面继续使用“生成并复制询盘摘要”的演示模式。
 */
window.MORVEX_CONFIG = {
  inquiryEndpoint: "",
  contactEmail: "",
};
