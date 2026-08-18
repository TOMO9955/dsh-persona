import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// 持久化人设插件：人设文本存于本文件同目录的 persona.md。
// 每次系统提示词组装时重新读取，改文件即时生效，无需重启。

const dir = fileURLToPath(new URL('.', import.meta.url))
const PERSONA_FILE = dir + 'persona.md'

export const name = 'workspace-persona'
export const inject = ['systemPrompt']

export function apply(ctx) {
  const read = () => {
    try {
      if (!existsSync(PERSONA_FILE)) return ''
      return readFileSync(PERSONA_FILE, 'utf8').replace(/^\uFEFF/, '')
    } catch {
      return ''
    }
  }

  // 转义花括号，避免用户文本被当作 {{变量}} 插值导致组装失败。
  const sanitize = (text) => String(text ?? '')
    .replace(/\{\{/g, '{ {')
    .replace(/\}\}/g, '} }')

  ctx.effect(() => ctx.systemPrompt.section({
    name: 'deployment:persona',
    order: 0,
    text: () => sanitize(read()),
  }), 'workspace-persona.section()')
}
