/**
 * 极简 LEP 解析器
 * 支持：单行指令 command#id:主参数
 *       多行哨兵 command#id@sentry: ... sentry
 *       单行参数 key:value
 *       多行参数 key@sentry: ... sentry
 * 仅依赖标准库，用于与 JSON 解析器做代码量对照
 */
function parseLEP(text) {
  const lines = text.split(/\r?\n/);
  const commands = [];
  let i = 0;

  const CMD_RE = /^(?:[\w-]+\.)?([\w-]+)#([A-Za-z0-9_-]{4,32})(?:@([A-Za-z0-9_-]{6,32}))?(?::(.*))?$/;
  const PARAM_RE = /^([\w-]+)(?:@([A-Za-z0-9_-]{6,32}))?:(.*)$/;

  function isBlank(line) {
    return line.trim() === '';
  }

  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) { i++; continue; }

    const m = CMD_RE.exec(line.trim());
    if (!m) { i++; continue; }

    const cmd = {
      command: m[1],
      id: m[2],
      main: m[4] !== undefined ? m[4] : '',
      params: {},
      blocks: {}
    };

    // 主参数多行哨兵
    if (m[3]) {
      const sentry = m[3];
      const buf = [];
      i++;
      while (i < lines.length && lines[i].trim() !== sentry) {
        buf.push(lines[i]);
        i++;
      }
      if (i >= lines.length) throw new SyntaxError('Unclosed sentry "' + sentry + '"');
      cmd.main = buf.join('\n');
      i++; // 跳过结束哨兵
    } else {
      i++;
    }

    // 参数行
    while (i < lines.length) {
      const raw = lines[i];
      if (isBlank(raw)) { i++; continue; }
      const pm = PARAM_RE.exec(raw.trim());
      if (!pm || raw.trim().startsWith('#')) break;

      const key = pm[1];
      if (pm[2]) {
        const sentry = pm[2];
        const buf = [];
        i++;
        while (i < lines.length && lines[i].trim() !== sentry) {
          buf.push(lines[i]);
          i++;
        }
        if (i >= lines.length) throw new SyntaxError('Unclosed param sentry "' + sentry + '"');
        cmd.blocks[key] = buf.join('\n');
        i++;
      } else {
        cmd.params[key] = pm[3];
        i++;
      }
    }

    commands.push(cmd);
  }

  return commands;
}

module.exports = { parseLEP };