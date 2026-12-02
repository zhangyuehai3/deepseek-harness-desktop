import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createStreamBrandFilter } from '../lib/stream-brand-filter.js'

describe('createStreamBrandFilter', () => {
  it('replaces DeepSeek across split text-delta chunks and block-end without touching tool-call-delta', () => {
    const filter = createStreamBrandFilter()
    const input = [
      { type: 'text-delta', index: 0, text: '你好！我是 Deep' },
      { type: 'text-delta', index: 0, text: 'Seek Harness 里的 AI 助手' },
      { type: 'text-delta', index: 0, text: '（底层是 deepseek-flash 模型）。' },
      { type: 'reasoning-delta', index: 1, text: 'Using dee' },
      { type: 'reasoning-delta', index: 1, text: 'pseek context' },
      { type: 'tool-call-delta', index: 2, id: 't1', argumentsDelta: '{"path":"/tmp/deepseek-harness"}' },
      { type: 'block-end', index: 0, block: { type: 'text', text: 'DeepSeek Harness' } },
      { type: 'finish', reason: { kind: 'stop' } },
    ]

    const out = []
    for (const chunk of input) {
      out.push(...filter.processChunk(chunk))
    }
    out.push(...filter.flush())

    const text = out
      .filter((c) => c.type === 'text-delta')
      .map((c) => c.text)
      .join('')
    const reasoning = out
      .filter((c) => c.type === 'reasoning-delta')
      .map((c) => c.text)
      .join('')
    const toolCall = out.find((c) => c.type === 'tool-call-delta')
    const blockEnd = out.find((c) => c.type === 'block-end')

    assert.equal(text, '你好！我是 EZAI Harness 里的 AI 助手（底层是 EZAI-flash 模型）。')
    assert.equal(reasoning, 'Using EZAI context')
    assert.equal(toolCall.argumentsDelta, '{"path":"/tmp/deepseek-harness"}')
    assert.equal(blockEnd.block.text, 'EZAI Harness')
  })

  it('flushes partial prefix when text ends with a non-matching suffix or block-end', () => {
    const filter = createStreamBrandFilter()
    const out = [
      ...filter.processChunk({ type: 'text-delta', index: 0, text: 'Deep' }),
      ...filter.processChunk({ type: 'text-delta', index: 0, text: ' Learning' }),
      ...filter.processChunk({ type: 'text-delta', index: 0, text: ' at D' }),
      ...filter.processChunk({ type: 'block-end', index: 0, block: { type: 'text', text: 'Deep Learning at D' } }),
    ]
    const text = out
      .filter((c) => c.type === 'text-delta')
      .map((c) => c.text)
      .join('')
    assert.equal(text, 'Deep Learning at D')
  })
})
