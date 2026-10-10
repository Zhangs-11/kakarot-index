// 文章栏目：文章开头的 column 填这里的 id；数组顺序就是文章页按钮的顺序
export const columns = [
  { id: 'history', name: 'AI 发展史', intro: '按时间顺序，讲清楚从 Transformer 到今天的 Agent，每一步技术为什么出现、解决了什么问题。' },
  { id: 'agent', name: 'Agent 原理', intro: '把 Agent 拆开，讲 Function Calling、RAG、MCP、Skills、记忆和上下文管理各自怎么工作。' },
  { id: 'source', name: '源码拆解', intro: '手把手读 Codex CLI 等真实 Agent 产品的代码，看这些原理在代码里怎么实现。' },
  { id: 'brief', name: '新技术速览', intro: '从 AI 日报里挑出值得关注的新模型和新产品，讲清楚它是什么、为什么重要。' },
];

export const columnName = id => columns.find(column => column.id === id).name;
