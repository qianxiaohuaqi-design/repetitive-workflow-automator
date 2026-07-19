# 重复工作自动化构建器

这是一个面向 Codex 的自动化开发 Skill。用户可以上传演示视频、操作文档、截图、过程说明和样例文件，让 AI 理解重复、机械化的工作流程，再使用 Playwright 控制浏览器、使用 ExcelJS 读取和写入表格，生成可运行、可验证、可断点续跑的自动化脚本。

项目保存的是可复用的开发方法和通用代码底座，而不是某个网站、某项具体任务或某份业务数据。它适合用于用户有权操作的教学平台、信息查询平台、后台录入系统等重复工作。

> 请只自动化用户有权使用的系统和数据，不要用本项目绕过验证码、登录、访问限制、限流或网站规则。

## 基本功能

- 从视频、文档、截图、文字说明和样例文件中分析操作流程。
- 识别网页步骤、输入字段、成功条件、异常状态和数据对应关系。
- 生成基于 Playwright 和 ExcelJS 的本地自动化项目。
- 将网站专用操作与通用运行框架分离，方便适配其他平台。
- 安全写出新的 Excel，不覆盖输入原文件；断点续跑时会更新已生成的同名输出文件。
- 支持日志、错误截图、失败记录、暂停、安全停止和断点续跑。
- 先进行配置检查、dry run 和单条验证，再运行完整批次。

## 可以给 AI 提供哪些材料

不要求每次都提供全部材料。材料越完整，AI 越容易准确还原流程。

| 材料 | 用途 |
| --- | --- |
| 屏幕录制或演示视频 | 观察点击、输入、页面变化和操作顺序。 |
| 操作文档或文字说明 | 提取规则、条件、输入和完成标准。 |
| 关键页面截图 | 识别页面状态、字段名称和错误提示。 |
| 脱敏后的样例 Excel/CSV | 确定工作表、表头、列号、数据格式和写入位置。 |
| 脱敏后的上传文件样例 | 分析文件命名、记录对应关系和网页上传要求。 |
| 一个脱敏的正确结果 | 验证脚本输出是否符合预期。 |
| 目标网址和登录方式说明 | 确认入口与授权范围；不要上传密码、Cookie 或浏览器配置。 |

## 如何让 Codex 使用这个 Skill

显式调用最稳定：

```text
使用 $repetitive-workflow-automator，分析我提供的操作视频、说明文档和脱敏样例表格，制作一个可断点续跑的浏览器自动化脚本。先测试一条数据，确认正确后再告诉我如何运行全部数据。
```

也可以只提供文档：

```text
使用 $repetitive-workflow-automator，根据这份操作文档和脱敏样例文件实现自动化。没有说明清楚的地方先列出假设，再做一条数据的原型。
```

Codex 也可以根据任务描述自动选择 Skill。详见 [OpenAI：Build skills](https://learn.chatgpt.com/docs/build-skills)。

## 安装方法

### 让 Codex 安装

```text
使用 $skill-installer，从 https://github.com/qianxiaohuaqi-design/repetitive-workflow-automator 安装 repetitive-workflow-automator。
```

### 手动安装

1. 下载本仓库或 Release 压缩包。
2. 解压后确认目录中直接存在 `SKILL.md`。
3. 将整个目录复制到：

   - Windows：`%USERPROFILE%\.agents\skills\repetitive-workflow-automator`
   - macOS/Linux：`$HOME/.agents/skills/repetitive-workflow-automator`

4. 如果 Codex 没有自动发现，重启 Codex。

### Release 中的三个下载项

- `repetitive-workflow-automator-vX.Y.Z.zip` 是维护者手动上传的安装包，文件名稳定，适合手动安装和校验下载。
- `Source code (zip)` 和 `Source code (tar.gz)` 由 GitHub 根据同一版本标签自动生成，主要区别是压缩格式。
- 这些压缩包是发布时的文件快照，不包含 Git 提交历史，也不会随 `main` 分支后续改动自动更新。

## 使用流程

1. 将视频、文档、截图和样例文件交给 AI。
2. AI 先整理操作步骤、数据对应关系、成功条件和异常情况。
3. AI 复制通用模板并实现目标网站的操作适配器。
4. 配置输入路径、工作表、列、运行范围和输出位置。
5. 安装锁定依赖并运行测试。
6. 先 dry run，再测试一条脱敏数据。
7. 验证正确后，交付脚本、配置和使用说明。

## 核心目录

| 目录或文件 | 作用 |
| --- | --- |
| `SKILL.md` | Codex 使用的核心工作流程和安全约束。 |
| `assets/automation-template/` | 创建浏览器与 Excel 自动化项目时复用的代码底座。 |
| `references/` | 供 AI 按需读取的流程分析、架构、浏览器、Excel 和故障诊断知识。 |
| `scripts/` | 创建新项目和验证模板的辅助脚本。 |
| `agents/openai.yaml` | Skill 在 Codex 界面中的名称、简介和默认提示词。 |

## 隐私与发布注意事项

- 只提交脱敏材料；不要提交真实业务表格、未脱敏数据或结果文件。
- 不要提交密码、Cookie、Token、浏览器配置或登录状态。
- 运行日志、检查点和错误截图可能包含业务数据或页面内容；不要发布它们，不再需要时应安全删除。
- 不要提交运行日志、错误截图、检查点、输出文件或 `node_modules`。
- 分享生成的项目之前，再次检查配置文件、绝对路径、样例数据和 Git 历史。

## 依赖与许可证

- [Microsoft Playwright](https://github.com/microsoft/playwright) 1.58.2，Apache-2.0
- [ExcelJS](https://github.com/exceljs/exceljs) 4.4.0，MIT
- 本项目使用 MIT License 发布。

依赖不会打包进 Skill 压缩包。生成项目后通过 `npm ci` 按锁文件安装，并应在升级版本前重新运行测试和依赖审计。
