let taskGenerator;

const validPriorities = new Set(['low', 'medium', 'high']);
const validCategories = new Set(['School', 'Work', 'Personal', 'Projects']);

function fallbackDraft(prompt) {
  const text = prompt.trim();
  const lower = text.toLowerCase();
  const priority = lower.includes('high priority') || lower.includes('urgent')
    ? 'high'
    : lower.includes('low priority') ? 'low' : 'medium';
  const category = lower.includes('school') || lower.includes('class') || lower.includes('assignment')
    ? 'School'
    : lower.includes('work') || lower.includes('meeting') || lower.includes('report')
      ? 'Work'
      : lower.includes('project') ? 'Projects' : 'Personal';

  return {
    title: text.charAt(0).toUpperCase() + text.slice(1, 90),
    description: text,
    priority,
    category,
    dueDate: ''
  };
}

function parseDraft(text, prompt) {
  const fallback = fallbackDraft(prompt);
  const jsonMatch = String(text).match(/\{[\s\S]*\}/);
  if (!jsonMatch) return fallback;

  try {
    const draft = JSON.parse(jsonMatch[0]);
    return {
      title: String(draft.title || fallback.title).trim(),
      description: String(draft.description || fallback.description).trim(),
      priority: validPriorities.has(draft.priority) ? draft.priority : fallback.priority,
      category: validCategories.has(draft.category) ? draft.category : fallback.category,
      dueDate: /^\d{4}-\d{2}-\d{2}$/.test(draft.dueDate || '') ? draft.dueDate : ''
    };
  } catch {
    return fallback;
  }
}

async function getTaskGenerator() {
  if (!taskGenerator) {
    taskGenerator = import('@huggingface/transformers')
      .then(({ pipeline }) => pipeline('text2text-generation', 'Xenova/flan-t5-small', { dtype: 'q8' }));
  }
  return taskGenerator;
}

export async function generateTaskDraft(prompt) {
  const generator = await getTaskGenerator();
  const instruction = `Create one task from this request. Return only JSON with title, description, priority (low, medium, high), category (School, Work, Personal, Projects), and dueDate (YYYY-MM-DD or empty). Request: ${prompt.trim()}`;
  const result = await generator(instruction, { max_new_tokens: 160 });
  return parseDraft(result?.[0]?.generated_text, prompt);
}
