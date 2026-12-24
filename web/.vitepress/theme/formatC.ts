/**
 * 轻量、语义安全的 C 代码格式化器（纯前端零依赖）。
 * - 统一 4 空格缩进（按 {} 层级、case/default 与单行无大括号 if/for/while/else 对齐）
 * - 规范控制语句空格与安全二元运算符空格（绝不破坏字符串、注释、->、++、--、指针 *、取址 &）
 */

function formatSegment(seg: string): string {
  // 临时保护 ->、++、--、复合赋值和比较运算符，避免误拆
  let s = seg;
  // 控制关键字后补一个空格：if( / for( / while( / switch(
  s = s.replace(/\b(if|for|while|switch)\s*\(/g, "$1 (");
  // 去掉括号内首尾多余空格
  s = s.replace(/\(\s+/g, "(").replace(/\s+\)/g, ")");
  // ) { 与 else { 规范为一个空格
  s = s.replace(/\)\s*\{/g, ") {");
  s = s.replace(/\belse\s*\{/g, "else {");
  s = s.replace(/\}\s*else\b/g, "} else");
  // 逗号与 for 内分号后补空格
  s = s.replace(/,(?=\S)/g, ", ");
  s = s.replace(/;(?=\S)/g, "; ");
  // 明确的双字符/比较/逻辑/移位/复合赋值运算符两侧规范单空格（排除 ->、++、--）
  s = s.replace(/\s*(==|!=|<=|>=|&&|\|\||<<|>>|\+=|-=|\*=|\/=|%=|\|=|&=|\^=)\s*/g, " $1 ");
  // 单等号赋值（不匹配 == != <= >= += -= *= /= %= |= &= ^=）
  s = s.replace(/(?<![=!<>+\-|&*/%^])\s*=\s*(?!=)/g, " = ");
  // 清理多余连续空格
  s = s.replace(/ {2,}/g, " ");
  return s;
}

/** 仅对代码部分调用 formatSegment，原样保留字符串、字符字面量与注释 */
function formatLineCode(line: string): string {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
    return trimmed;
  }

  let out = "";
  let buf = "";
  let i = 0;
  const n = trimmed.length;

  const flush = () => {
    if (buf) {
      out += formatSegment(buf);
      buf = "";
    }
  };

  while (i < n) {
    const ch = trimmed[i];
    const next = i + 1 < n ? trimmed[i + 1] : "";
    if (ch === "/" && next === "/") {
      flush();
      const rest = trimmed.slice(i).trim();
      out = out.trimEnd() + (out.trimEnd() ? " " : "") + rest;
      break;
    }
    if (ch === "/" && next === "*") {
      flush();
      const end = trimmed.indexOf("*/", i + 2);
      if (end === -1) {
        out += trimmed.slice(i);
        break;
      }
      out += trimmed.slice(i, end + 2);
      i = end + 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      flush();
      let j = i + 1;
      while (j < n) {
        if (trimmed[j] === "\\") { j += 2; continue; }
        if (trimmed[j] === ch) { j++; break; }
        j++;
      }
      out += trimmed.slice(i, j);
      i = j;
      continue;
    }
    buf += ch;
    i++;
  }
  flush();
  return out.trim();
}

/** 统计一行中非字符串、非注释的大括号净变化与行首闭括号数量 */
function scanBraces(line: string, inBlockComment: boolean): {
  leadingClose: number;
  openCount: number;
  closeCount: number;
  inBlockComment: boolean;
  codeOnly: string;
} {
  let leadingClose = 0;
  let seenNonClose = false;
  let openCount = 0;
  let closeCount = 0;
  let codeOnly = "";
  let inStr: string | null = null;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    const next = i + 1 < line.length ? line[i + 1] : "";
    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inStr) {
      if (ch === "\\") { i++; continue; }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "/" && next === "/") break;
    if (ch === "/" && next === "*") {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = ch;
      seenNonClose = true;
      continue;
    }
    if (ch === "}") {
      closeCount++;
      if (!seenNonClose) leadingClose++;
    } else if (ch === "{") {
      openCount++;
      seenNonClose = true;
    } else if (!/\s/.test(ch)) {
      seenNonClose = true;
    }
    codeOnly += ch;
  }

  return { leadingClose, openCount, closeCount, inBlockComment, codeOnly: codeOnly.trim() };
}

function isSingleLineHeader(codeOnly: string): boolean {
  if (!codeOnly || codeOnly.endsWith("{") || codeOnly.endsWith(";") || codeOnly.endsWith(":")) {
    return false;
  }
  return /^(if|for|while)\s*\(.*\)\s*$/.test(codeOnly) || /^else(\s+if\s*\(.*\))?\s*$/.test(codeOnly);
}

export function formatCCode(src: string): string {
  const rawLines = src.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  let depth = 0;
  let inBlockComment = false;
  let extraIndent = 0;
  let prevBlank = false;

  for (const raw of rawLines) {
    const trimmed = raw.trim();
    if (!trimmed) {
      if (out.length > 0 && !prevBlank) {
        out.push("");
        prevBlank = true;
      }
      continue;
    }
    prevBlank = false;

    const formatted = inBlockComment ? trimmed : formatLineCode(trimmed);
    const info = scanBraces(formatted, inBlockComment);
    inBlockComment = info.inBlockComment;

    let lineDepth = Math.max(0, depth - info.leadingClose);
    const isLabel = /^(case\b.*:|default\s*:)$/.test(info.codeOnly);
    if (isLabel && lineDepth > 0) lineDepth--;

    const useExtra = !formatted.startsWith("{") && !formatted.startsWith("}") ? extraIndent : 0;
    const indent = formatted.startsWith("#") ? "" : "    ".repeat(lineDepth + useExtra);
    out.push(indent + formatted);

    depth = Math.max(0, depth + info.openCount - info.closeCount);
    if (isSingleLineHeader(info.codeOnly)) {
      extraIndent = useExtra + 1;
    } else {
      extraIndent = 0;
    }
  }

  while (out.length > 0 && out[out.length - 1] === "") out.pop();
  return out.length ? out.join("\n") + "\n" : "";
}
