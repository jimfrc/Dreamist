# 梦镜家 AI (Dream Mirror AI)

一个基于 AI 的梦境视频生成工具，能够将用户的梦境描述转化为电影级的视频作品。

## 功能特点

- **梦境分析**：使用 DeepSeek API 分析梦境描述，提取关键元素
- **剧本生成**：基于分析结果自动生成梦境剧本
- **分镜绘制**：使用 GrsAI API 生成高质量分镜图像
- **视频生成**：使用火山引擎 Doubao-Seedance-1.0-pro-fast 模型生成 10 秒电影级视频
- **蜜蜂视角特效**：支持蜜蜂第一人称视角的沉浸式视频效果
- **实时进度反馈**：可视化的进度条和状态提示
- **响应式设计**：适配各种屏幕尺寸
- **电影级视觉效果**：超写实风格、鱼眼镜头效果、德式斜角等专业电影手法

## 技术栈

- **前端框架**：React 19 + TypeScript
- **构建工具**：Vite 6
- **样式**：Tailwind CSS 4
- **动画**：Motion
- **图标**：Lucide React
- **AI 集成**：
  - DeepSeek API (梦境分析和剧本生成)
  - GrsAI API (图像生成)
  - 火山引擎 API (视频生成)

## 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd Dreamist
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   复制 `.env` 文件并填写 API Key：
   ```bash
   cp .env.example .env
   ```

4. **启动开发服务器**
   ```bash
   npm run dev
   ```

5. **构建生产版本**
   ```bash
   npm run build
   ```

## 环境变量配置

在 `.env` 文件中配置以下 API Key：

```env
# DeepSeek API Key (用于梦境分析和剧本生成)
DEEPSEEK_API_KEY="your-deepseek-api-key"

# GrsAI API Key (用于图像生成)
GRS_AI_API_KEY="your-grsai-api-key"

# 火山引擎 API Key (用于视频生成)
VOLCENGINE_API_KEY="your-volcengine-api-key"
```

## 使用方法

1. **输入梦境描述**：在首页输入框中描述你的梦境或灵感
2. **开始入梦**：点击发送按钮或按 Enter 键
3. **等待生成**：系统会自动完成以下步骤：
   - 解析梦境 (10%)
   - 编写剧本 (25%)
   - 绘制分镜 (50%)
   - 生成视频 (85%)
4. **查看结果**：生成完成后，你可以观看视频、查看剧本和梦境分析

## 视频生成特性

- **时长**：10 秒
- **分辨率**：720p
- **宽高比**：16:9
- **风格**：超电影感、超写实
- **视角**：蜜蜂第一人称视角 (POV)
- **镜头**：单一连续镜头、德式斜角、鱼眼微距
- **音效**：完全同步环境音

## 项目结构

```
Dreamist/
├── src/
│   ├── services/
│   │   └── ai.ts          # AI 服务实现
│   ├── types/
│   │   └── global.d.ts    # 全局类型定义
│   ├── App.tsx            # 主应用组件
│   ├── index.css          # 全局样式
│   └── main.tsx           # 应用入口
├── .env                   # 环境变量
├── index.html             # HTML 模板
├── package.json           # 项目配置
├── tsconfig.json          # TypeScript 配置
└── vite.config.ts         # Vite 配置
```

## 核心 API 调用

### 1. 梦境分析
- **API**：DeepSeek API
- **功能**：分析梦境描述，提取场景、角色、动作、情绪和风格标签

### 2. 剧本生成
- **API**：DeepSeek API
- **功能**：基于分析结果生成 30 秒短片剧本，包含 4-6 个镜头

### 3. 分镜生成
- **API**：GrsAI API
- **功能**：根据剧本中的视觉提示生成分镜图像

### 4. 视频生成
- **API**：火山引擎 Doubao-Seedance-1.0-pro-fast
- **功能**：根据分镜图像和文本描述生成 10 秒视频

## 常见问题

### 1. 生成视频需要配置付费 API Key
- **解决方法**：在 `.env` 文件中配置正确的 API Key

### 2. 视频生成失败
- **可能原因**：API Key 无效、网络连接问题、API 调用次数限制
- **解决方法**：检查 API Key、网络连接，或稍后再试

### 3. 视频显示问题
- **可能原因**：视频 URL 无效、网络连接问题
- **解决方法**：检查浏览器控制台错误信息，确保网络连接正常

## 性能优化

- **流式处理**：使用 SSE (Server-Sent Events) 处理图像生成的流式响应
- **状态管理**：使用 React useState 进行轻量级状态管理
- **动画效果**：使用 Motion 库实现流畅的过渡动画
- **响应式设计**：使用 Tailwind CSS 实现自适应布局

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系

如有问题或建议，请通过以下方式联系：
- Email: [your-email@example.com]
- GitHub: [your-github-username]

---

**梦镜家 AI** - 让你的梦境成为现实的电影！