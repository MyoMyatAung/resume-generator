import Handlebars from 'handlebars';
import { ResumeData } from '../types/resume-data';
import { atsSimpleTemplate } from './ats-simple';
import { professionalTemplate } from './professional';
import { modernTemplate } from './modern';

// Register Handlebars helpers
Handlebars.registerHelper('formatDate', (dateString: string) => {
  if (!dateString) return '';
  if (dateString.toLowerCase() === 'present') return 'Present';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  } catch {
    return dateString;
  }
});

Handlebars.registerHelper('join', (array: string[], separator: string) => {
  if (!Array.isArray(array)) return '';
  return array.join(typeof separator === 'string' ? separator : ', ');
});

Handlebars.registerHelper('ifCond', function(
  this: any,
  v1: any,
  operator: string,
  v2: any,
  options: Handlebars.HelperOptions
) {
  switch (operator) {
    case '==':
      return v1 == v2 ? options.fn(this) : options.inverse(this);
    case '===':
      return v1 === v2 ? options.fn(this) : options.inverse(this);
    case '||':
      return v1 || v2 ? options.fn(this) : options.inverse(this);
    case '&&':
      return v1 && v2 ? options.fn(this) : options.inverse(this);
    default:
      return options.inverse(this);
  }
});

Handlebars.registerHelper('hasItems', function(
  this: any,
  array: any[],
  options: Handlebars.HelperOptions
) {
  if (Array.isArray(array) && array.length > 0) {
    return options.fn(this);
  }
  return options.inverse(this);
});

// Template registry
const templates: Record<string, (data: ResumeData) => string> = {
  'ats-simple': (data: ResumeData) => {
    const compiled = Handlebars.compile(atsSimpleTemplate);
    return compiled(data);
  },
  'professional': (data: ResumeData) => {
    const compiled = Handlebars.compile(professionalTemplate);
    return compiled(data);
  },
  'modern': (data: ResumeData) => {
    const compiled = Handlebars.compile(modernTemplate);
    return compiled(data);
  },
};

/**
 * Get template function by ID
 */
export function getTemplate(templateId: string): (data: ResumeData) => string {
  const template = templates[templateId];
  if (!template) {
    console.warn(`Template '${templateId}' not found, using 'ats-simple' as fallback`);
    return templates['ats-simple'];
  }
  return template;
}

/**
 * Get list of available templates
 */
export function getAvailableTemplates(): string[] {
  return Object.keys(templates);
}
