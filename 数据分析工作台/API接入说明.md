# 数据分析工作台接入说明

文件导入和数据 API 共用 import.js 的 normalize、preview、begin。index.html 是构建产物，修改源文件后运行 node build.cjs。现有离线版不主动请求网络。

## 接入作品数据

部署时将页面和服务端代理放在同源站点。将下面的调用绑定到新增的同步按钮。由服务端负责授权、账号 ID 映射、分页、限流及字段转换。不要在浏览器或 HTML 保存 API 密钥。

```js
await window.AnalysisInput.load(async ({account, asOf, period}) => {
  const params = new URLSearchParams({account, asOf, period})
  const res = await fetch('/api/v1/works?' + params)
  if (!res.ok) throw Error('同步失败 ' + res.status)
  return res.json()
})
```

period 取 30d 或 3m。建议返回截至 asOf 的至少三个月作品，便于三段对照。返回示例仅用于说明格式。

```json
{"account":"湖南强哥聊装修","asOf":"2026-12-21","works":[{"作品ID":"123","作品名称":"样例","发布时间":"2026-12-08 13:00:00","审核状态":"公开","播放量":100,"粉丝增量":2,"完播率":0.05,"2s跳出率":0.4,"视频时长(秒)":75}]}
```

日期按中国本地时间，比例优先传 0 到 1，缺失用 null。账号名须与所选 IP 一致。接口只填充预览，用户核对后点击开始分析。上传记录仅在页面内存中保留。

## 后续扩展

如接入模型生成内容或视频理解，建议另设服务端接口，按作品 ID 关联字幕、视频或镜头时间码，返回带证据位置的分析。作品列表本身不包含原片、全账号每日净增粉或逐秒留存，不能用它还原这些指标。
