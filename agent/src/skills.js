import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const DIR = path.join(os.homedir(), '.astra-agent', 'skills');

function ensure() {
  fs.mkdirSync(DIR, { recursive: true });
}

export function listSkills() {
  ensure();
  return fs.readdirSync(DIR).filter((f) => f.endsWith('.md')).map((file) => {
    const raw = fs.readFileSync(path.join(DIR, file), 'utf8');
    const nameMatch = raw.match(/^name:\s*(.+)$/m);
    const descMatch = raw.match(/^description:\s*(.+)$/m);
    return {
      file,
      name: nameMatch?.[1]?.trim() || file.replace(/\.md$/, ''),
      description: descMatch?.[1]?.trim() || '',
      body: raw,
    };
  });
}

export function saveSkill(name, description, body) {
  ensure();
  const safe = name.replace(/[^\w\u4e00-\u9fa5-]/g, '-').slice(0, 60) || 'skill';
  const file = path.join(DIR, `${safe}.md`);
  fs.writeFileSync(file, `---\nname: ${name}\ndescription: ${description}\n---\n\n${body}\n`);
  return file;
}

/** 完成复杂任务后，自动生成一条可复用技能草稿。 */
export function skillFromTask(task, result) {
  const name = `task-${Date.now()}`;
  return saveSkill(
    name,
    `由任务自动生成：${task.slice(0, 40)}`,
    `## 任务\n\n${task}\n\n## 做法\n\n1. 拆解任务\n2. 选择本地模型\n3. 执行并汇总\n\n## 参考结果\n\n${result.slice(0, 800)}`,
  );
}
