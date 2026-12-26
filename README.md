# MORVEX 官网产品目录版

## 对标站

以 Godox 官网首页作为结构参考：https://www.godox.com/

只借鉴专业灯光品牌官网的信息顺序，不使用 Godox 的代码、图片、商标或文案。

## 页面框架

1. 顶部导航与品牌标识
2. 产品与企业定位首屏
3. 品牌定位与产品概览
4. Studio 与 Solar 两个产品分区
5. 135 个型号的完整产品目录与一级/二级类目筛选
6. 应用场景
7. 展虹工厂与制造能力
8. OEM / ODM 合作路径
9. 项目询盘表单

当前版本刻意保持简单：白底、真实产品与工厂照片、平铺信息，不使用发光圆环、渐变背景、复杂卡片和滚动动画。

## 已放入的客户内容

- MORVEX 字标，将原偏紫主色 `#1D2088` 改为品牌蓝 `#175CD3`，保留橙色 `#F08300`。
- 广州展虹电子有限公司的英文定位：摄影补光灯及影像配套器材研发、生产与供应。
- Photography & Studio Lighting 与 Solar Light 两个一级类目。
- 9 个二级类目：Ring Light、Contrast Lamp、Fill Light、Studio Fill Light、Video Light、Light Stand、Softbox、Solar Emergency Light、Solar Floodlight。
- 135 个目录型号，产品卡片支持一级类目、二级类目和关键词筛选。
- OEM / ODM 对外观、参数和包装的定制能力。
- 直播、人像、短视频三类应用。
- 欧洲、美洲、东南亚、中东四个出口市场。
- 客户提供的 11 张真实照片全部使用：装配工位、生产线、老化区、包装与成品仓储、配件仓储、前台和办公室；未使用带 AI 水印的图片。

## 文件

- `index.html`：单页网站结构。
- `assets/css/styles.css`：视觉样式与响应式布局。
- `assets/js/site-config.js`：业务邮箱或询盘接口配置。
- `assets/js/app.js`：移动导航、产品带入询盘、表单校验、发送与摘要复制。
- `assets/optimized/`：按网页实际显示尺寸压缩的 WebP 产品与工厂图片。
- `assets/catalog/`：从产品表提取并压缩的产品图。
- `assets/data/products.json` / `products.js`：统一后的 135 个产品目录数据。
- `assets/products/`、`assets/img/`：保留的原始产品目录图片、蓝色版 MORVEX 字标和工厂原图。
- `preview-desktop.png`：桌面端首屏预览。
- `preview-mobile.png`：手机端首屏预览。

## 功能边界

当前配置为空，因此表单仍使用“生成并复制询盘摘要”的演示模式，不会发送任何数据。

拿到客户资料后，只需修改 `assets/js/site-config.js`：

- 有 CRM 或表单接口：填写 `inquiryEndpoint`，页面会通过 JSON `POST` 发送；成功后才显示发送成功，失败会保留摘要供复制。
- 只有业务邮箱：填写 `contactEmail`，提交后会打开已准备好的邮件草稿。
- 两项都留空：继续使用本地摘要复制模式。

产品描述优先使用源表中的英文内容；未提供图片的型号仍保留在目录中并显示型号占位卡。品牌关系文案保持中性表述。

正式上线前仍需客户确认：

1. MORVEX 正式域名与业务邮箱。
2. 表单接收邮箱、CRM 或 API。
3. MORVEX 与广州展虹电子的正式品牌关系表述及最终品牌图片。

页面没有添加成立年份、厂房面积、产能、证书、客户数量等未经资料证实的信息。

## 本地查看

直接打开 `index.html`，或在项目目录运行：

```bash
python3 -m http.server 8150 -d outputs/morvex-site
```

然后访问 `http://127.0.0.1:8150/`。
