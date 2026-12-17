import transformerWhatProblem from './transformer-what-problem.js';
import attentionQkv from './attention-qkv.js';
import multiHeadAttention from './multi-head-attention.js';
import positionalEncoding from './positional-encoding.js';
import transformerLayer from './transformer-layer.js';
import gptDecoder from './gpt-decoder.js';
import functionCalling from './function-calling.js';
import mcp from './mcp.js';
import rag from './rag.js';
import agentMemory from './agent-memory.js';
import reactLoop from './react-loop.js';
import planningWorkflow from './planning-workflow.js';
import agentEval from './agent-eval.js';
import multiAgentHitl from './multi-agent-hitl.js';
import agentHarnessAnatomy from './agent-harness-anatomy.js';

// 动画讲解：文章里写 <Explainer name="..." />，name 对应这里的键
export const explainers = {
  'transformer-what-problem': transformerWhatProblem,
  'attention-qkv': attentionQkv,
  'multi-head-attention': multiHeadAttention,
  'positional-encoding': positionalEncoding,
  'transformer-layer': transformerLayer,
  'gpt-decoder': gptDecoder,
  'function-calling': functionCalling,
  mcp,
  rag,
  'agent-memory': agentMemory,
  'react-loop': reactLoop,
  'planning-workflow': planningWorkflow,
  'agent-eval': agentEval,
  'multi-agent-hitl': multiAgentHitl,
  'agent-harness-anatomy': agentHarnessAnatomy,
};
