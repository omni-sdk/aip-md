/**
 * 极简 JSON 解析器（递归下降）
 * 仅依赖标准库，用于与 AIP 解析器做代码量对照
 */
function parseJSON(text) {
  let i = 0;

  function error(msg) {
    throw new SyntaxError(msg + ' at position ' + i);
  }

  function skipWS() {
    while (i < text.length && (text[i] === ' ' || text[i] === '\t' || text[i] === '\n' || text[i] === '\r')) {
      i++;
    }
  }

  function parseValue() {
    skipWS();
    if (i >= text.length) error('Unexpected end of input');
    const c = text[i];
    if (c === '{') return parseObject();
    if (c === '[') return parseArray();
    if (c === '"') return parseString();
    if (c === 't') return parseLiteral('true', true);
    if (c === 'f') return parseLiteral('false', false);
    if (c === 'n') return parseLiteral('null', null);
    if (c === '-' || (c >= '0' && c <= '9')) return parseNumber();
    error('Unexpected character "' + c + '"');
  }

  function parseLiteral(word, value) {
    if (text.substr(i, word.length) !== word) error('Invalid literal');
    i += word.length;
    return value;
  }

  function parseObject() {
    const obj = {};
    i++; // {
    skipWS();
    if (text[i] === '}') { i++; return obj; }
    while (true) {
      skipWS();
      if (text[i] !== '"') error('Expected string key');
      const key = parseString();
      skipWS();
      if (text[i] !== ':') error('Expected ":"');
      i++;
      obj[key] = parseValue();
      skipWS();
      if (text[i] === ',') { i++; continue; }
      if (text[i] === '}') { i++; break; }
      error('Expected "," or "}"');
    }
    return obj;
  }

  function parseArray() {
    const arr = [];
    i++; // [
    skipWS();
    if (text[i] === ']') { i++; return arr; }
    while (true) {
      arr.push(parseValue());
      skipWS();
      if (text[i] === ',') { i++; continue; }
      if (text[i] === ']') { i++; break; }
      error('Expected "," or "]"');
    }
    return arr;
  }

  function parseString() {
    let s = '';
    i++; // opening quote
    while (i < text.length) {
      const c = text[i];
      if (c === '"') { i++; return s; }
      if (c === '\\') {
        i++;
        const esc = text[i];
        if (esc === '"') s += '"';
        else if (esc === '\\') s += '\\';
        else if (esc === '/') s += '/';
        else if (esc === 'b') s += '\b';
        else if (esc === 'f') s += '\f';
        else if (esc === 'n') s += '\n';
        else if (esc === 'r') s += '\r';
        else if (esc === 't') s += '\t';
        else if (esc === 'u') {
          const hex = text.substr(i + 1, 4);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) error('Invalid unicode escape');
          s += String.fromCharCode(parseInt(hex, 16));
          i += 4;
        } else error('Invalid escape "\\' + esc + '"');
        i++;
      } else {
        s += c;
        i++;
      }
    }
    error('Unterminated string');
  }

  function parseNumber() {
    const start = i;
    if (text[i] === '-') i++;
    while (i < text.length && text[i] >= '0' && text[i] <= '9') i++;
    if (text[i] === '.') {
      i++;
      while (i < text.length && text[i] >= '0' && text[i] <= '9') i++;
    }
    if (text[i] === 'e' || text[i] === 'E') {
      i++;
      if (text[i] === '+' || text[i] === '-') i++;
      while (i < text.length && text[i] >= '0' && text[i] <= '9') i++;
    }
    const numStr = text.slice(start, i);
    const num = Number(numStr);
    if (isNaN(num)) error('Invalid number');
    return num;
  }

  const result = parseValue();
  skipWS();
  if (i < text.length) error('Unexpected trailing characters');
  return result;
}

module.exports = { parseJSON };