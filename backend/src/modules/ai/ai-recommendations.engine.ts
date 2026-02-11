import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from '@babel/parser';
import traverse from '@babel/traverse';

interface RefactoringRecommendation {
  id: string;
  type: 'extract_function' | 'extract_variable' | 'inline_function' | 'rename' | 'move_to_module' | 'split_class';
  priority: 'high' | 'medium' | 'low';
  filePath: string;
  lineNumber: number;
  code: string;
  reason: string;
  suggestion: string;
  estimatedImpact: 'high' | 'medium' | 'low';
  estimatedEffort: 'easy' | 'medium' | 'hard';
  beforeCode: string;
  afterCode: string;
}

interface BestPracticeRecommendation {
  id: string;
  category: 'performance' | 'security' | 'maintainability' | 'readability' | 'testing';
  title: string;
  description: string;
  filePath: string;
  lineNumber?: number;
  currentImplementation: string;
  recommendedImplementation: string;
  benefits: string[];
  resources: string[];
}

interface OptimizationPrediction {
  id: string;
  type: 'algorithm' | 'database' | 'caching' | 'lazy_loading' | 'code_splitting';
  filePath: string;
  lineNumber: number;
  currentPerformance: {
    timeComplexity: string;
    spaceComplexity: string;
    estimatedTime: string;
  };
  optimizedPerformance: {
    timeComplexity: string;
    spaceComplexity: string;
    estimatedTime: string;
  };
  description: string;
  implementation: string;
  potentialSpeedup: string;
}

interface CodeSuggestion {
  id: string;
  type: 'completion' | 'improvement' | 'alternative' | 'best_practice';
  filePath: string;
  lineNumber: number;
  context: string;
  suggestions: Array<{
    code: string;
    description: string;
    confidence: number;
    rationale: string;
  }>;
}

@Injectable()
export class AIRecommendationsEngine {
  
  /**
   * اقتراح إعادة هيكلة الكود
   */
  suggestRefactoring(projectPath: string): RefactoringRecommendation[] {
    const recommendations: RefactoringRecommendation[] = [];
    const files = this.getAllSourceFiles(projectPath);

    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf8');
        const ast = parse(content, {
          sourceType: 'module',
          plugins: ['typescript', 'jsx'],
          errorRecovery: true,
        });

        traverse(ast, {
          // اكتشاف Functions الطويلة جداً
          FunctionDeclaration: (nodePath) => {
            const node = nodePath.node;
            const functionBody = content.substring(node.start || 0, node.end || 0);
            const lines = functionBody.split('\n').length;

            if (lines > 50) {
              const lineNumber = this.getLineNumber(content, node.start || 0);
              recommendations.push({
                id: `refactor-${Date.now()}-${Math.random()}`,
                type: 'extract_function',
                priority: 'high',
                filePath: path.relative(projectPath, file),
                lineNumber,
                code: functionBody.substring(0, 200) + '...',
                reason: `الدالة طويلة جداً (${lines} سطر). يصعب قراءتها وصيانتها.`,
                suggestion: 'قسّم هذه الدالة إلى دوال أصغر، كل دالة مسؤولة عن مهمة واحدة.',
                estimatedImpact: 'high',
                estimatedEffort: 'medium',
                beforeCode: this.getCodeSnippet(content, node.start || 0, 20),
                afterCode: this.generateExtractFunctionExample(functionBody)
              });
            }
          },

          // اكتشاف Duplicate Logic
          IfStatement: (nodePath) => {
            const node = nodePath.node;
            const ifBody = content.substring(node.start || 0, node.end || 0);
            
            // البحث عن if statements مشابهة
            const duplicates = this.findSimilarCode(content, ifBody);
            
            if (duplicates.length > 1) {
              const lineNumber = this.getLineNumber(content, node.start || 0);
              recommendations.push({
                id: `refactor-${Date.now()}-${Math.random()}`,
                type: 'extract_function',
                priority: 'medium',
                filePath: path.relative(projectPath, file),
                lineNumber,
                code: ifBody.substring(0, 200),
                reason: `تم العثور على ${duplicates.length} كتل كود مشابهة`,
                suggestion: 'استخرج هذه المنطق إلى دالة منفصلة واستخدمها في جميع الأماكن',
                estimatedImpact: 'medium',
                estimatedEffort: 'easy',
                beforeCode: this.getCodeSnippet(content, node.start || 0, 10),
                afterCode: this.generateDRYExample(ifBody)
              });
            }
          },

          // اكتشاف Magic Numbers
          NumericLiteral: (nodePath) => {
            const node = nodePath.node;
            const value = node.value;
            
            // تجاهل 0, 1, -1 (common values)
            if (![0, 1, -1].includes(value) && Math.abs(value) > 1) {
              const parent = nodePath.parent;
              
              // تحقق من عدم وجود في const declaration
              if (parent.type !== 'VariableDeclarator') {
                const lineNumber = this.getLineNumber(content, node.start || 0);
                const line = content.split('\n')[lineNumber - 1];
                
                recommendations.push({
                  id: `refactor-${Date.now()}-${Math.random()}`,
                  type: 'extract_variable',
                  priority: 'low',
                  filePath: path.relative(projectPath, file),
                  lineNumber,
                  code: line.trim(),
                  reason: `Magic number: ${value}. يصعب فهم معناه.`,
                  suggestion: `استخدم const معنوي بدلاً من الرقم مباشرة`,
                  estimatedImpact: 'low',
                  estimatedEffort: 'easy',
                  beforeCode: line.trim(),
                  afterCode: this.generateConstExample(value, line)
                });
              }
            }
          },

          // اكتشاف Classes كبيرة جداً
          ClassDeclaration: (nodePath) => {
            const node = nodePath.node;
            const classBody = node.body.body;
            
            if (classBody.length > 20) {
              const lineNumber = this.getLineNumber(content, node.start || 0);
              recommendations.push({
                id: `refactor-${Date.now()}-${Math.random()}`,
                type: 'split_class',
                priority: 'high',
                filePath: path.relative(projectPath, file),
                lineNumber,
                code: `class ${node.id?.name} { ... }`,
                reason: `الكلاس يحتوي على ${classBody.length} methods. قد يكون لديه مسؤوليات كثيرة.`,
                suggestion: 'طبّق Single Responsibility Principle وقسّم الكلاس إلى كلاسات أصغر',
                estimatedImpact: 'high',
                estimatedEffort: 'hard',
                beforeCode: this.getCodeSnippet(content, node.start || 0, 15),
                afterCode: 'قسّم إلى: ' + this.suggestClassSplit(classBody)
              });
            }
          }
        });

      } catch (error) {
        console.error(`Error analyzing ${file}:`, error);
      }
    }

    return recommendations;
  }

  /**
   * توصيات بأفضل الممارسات
   */
  recommendBestPractices(projectPath: string): BestPracticeRecommendation[] {
    const recommendations: BestPracticeRecommendation[] = [];
    const files = this.getAllSourceFiles(projectPath);

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        const lineNumber = index + 1;
        const relativePath = path.relative(projectPath, file);

        // Performance: استخدام map بدلاً من forEach + push
        if (/forEach.*push\(/.test(line)) {
          recommendations.push({
            id: `bp-${Date.now()}-${Math.random()}`,
            category: 'performance',
            title: 'استخدم map بدلاً من forEach + push',
            description: 'استخدام map أكثر وضوحاً وأداءً لتحويل Arrays',
            filePath: relativePath,
            lineNumber,
            currentImplementation: line.trim(),
            recommendedImplementation: this.convertForEachToMap(line),
            benefits: [
              'أداء أفضل',
              'كود أقصر وأوضح',
              'functional programming style',
              'immutability'
            ],
            resources: [
              'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map',
              'https://www.freecodecamp.org/news/javascript-map-vs-foreach/'
            ]
          });
        }

        // Security: استخدام === بدلاً من ==
        if (/\s==\s(?![=])/.test(line) && !line.includes('===')) {
          recommendations.push({
            id: `bp-${Date.now()}-${Math.random()}`,
            category: 'security',
            title: 'استخدم === بدلاً من ==',
            description: 'المقارنة الصارمة تمنع type coercion غير المتوقع',
            filePath: relativePath,
            lineNumber,
            currentImplementation: line.trim(),
            recommendedImplementation: line.trim().replace(/\s==\s/, ' === '),
            benefits: [
              'منع type coercion bugs',
              'كود أكثر أماناً وقابلية للتنبؤ',
              'أفضل ممارسة معتمدة'
            ],
            resources: [
              'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness',
              'https://eslint.org/docs/rules/eqeqeq'
            ]
          });
        }

        // Maintainability: استخدام async/await بدلاً من callbacks
        if (/\.then\(.*\.then\(.*\.then\(/.test(line)) {
          recommendations.push({
            id: `bp-${Date.now()}-${Math.random()}`,
            category: 'maintainability',
            title: 'استخدم async/await بدلاً من Promise chains',
            description: 'async/await يجعل الكود الغير متزامن أسهل قراءة',
            filePath: relativePath,
            lineNumber,
            currentImplementation: line.trim(),
            recommendedImplementation: this.convertPromiseToAsync(line),
            benefits: [
              'قراءة أفضل للكود',
              'error handling أوضح',
              'debugging أسهل',
              'تجنب callback hell'
            ],
            resources: [
              'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function',
              'https://javascript.info/async-await'
            ]
          });
        }

        // Testing: إضافة error handling
        if (/await\s+\w+\(/.test(line) && !this.hasErrorHandling(lines, index)) {
          recommendations.push({
            id: `bp-${Date.now()}-${Math.random()}`,
            category: 'testing',
            title: 'أضف error handling لـ async operations',
            description: 'كل async operation يجب أن يكون لديه try/catch',
            filePath: relativePath,
            lineNumber,
            currentImplementation: line.trim(),
            recommendedImplementation: this.wrapInTryCatch(line),
            benefits: [
              'منع crashes غير متوقعة',
              'تسجيل أفضل للأخطاء',
              'user experience أفضل',
              'easier debugging'
            ],
            resources: [
              'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/try...catch',
              'https://javascript.info/try-catch'
            ]
          });
        }

        // Readability: استخدام destructuring
        if (/const\s+\w+\s*=\s*\w+\.\w+;/.test(line)) {
          const matches = line.match(/const\s+(\w+)\s*=\s*(\w+)\.(\w+);/);
          if (matches && matches[1] === matches[3]) {
            recommendations.push({
              id: `bp-${Date.now()}-${Math.random()}`,
              category: 'readability',
              title: 'استخدم destructuring',
              description: 'ES6 destructuring يجعل الكود أقصر وأوضح',
              filePath: relativePath,
              lineNumber,
              currentImplementation: line.trim(),
              recommendedImplementation: `const { ${matches[3]} } = ${matches[2]};`,
              benefits: [
                'كود أقصر',
                'قراءة أفضل',
                'Modern JavaScript style',
                'أقل تكرار'
              ],
              resources: [
                'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment',
                'https://javascript.info/destructuring-assignment'
              ]
            });
          }
        }
      });
    }

    return recommendations;
  }

  /**
   * تنبؤ بالتحسينات الممكنة
   */
  predictOptimizations(projectPath: string): OptimizationPrediction[] {
    const optimizations: OptimizationPrediction[] = [];
    const files = this.getAllSourceFiles(projectPath);

    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf8');
        const ast = parse(content, {
          sourceType: 'module',
          plugins: ['typescript', 'jsx'],
          errorRecovery: true,
        });

        traverse(ast, {
          // اكتشاف Nested Loops (O(n²) أو أسوأ)
          ForStatement: (nodePath) => {
            if (this.hasNestedLoop(nodePath)) {
              const node = nodePath.node;
              const lineNumber = this.getLineNumber(content, node.start || 0);
              const code = content.substring(node.start || 0, node.end || 0);
              
              optimizations.push({
                id: `opt-${Date.now()}-${Math.random()}`,
                type: 'algorithm',
                filePath: path.relative(projectPath, file),
                lineNumber,
                currentPerformance: {
                  timeComplexity: 'O(n²) أو أسوأ',
                  spaceComplexity: 'O(1)',
                  estimatedTime: 'بطيء جداً للبيانات الكبيرة'
                },
                optimizedPerformance: {
                  timeComplexity: 'O(n) أو O(n log n)',
                  spaceComplexity: 'O(n)',
                  estimatedTime: 'أسرع 10-100x'
                },
                description: 'Nested loops يمكن تحسينها باستخدام Hash Maps أو Set',
                implementation: this.generateOptimizedLoopExample(code),
                potentialSpeedup: '10-100x faster'
              });
            }
          },

          // اكتشاف Database queries في Loops
          CallExpression: (nodePath) => {
            if (this.isInsideLoop(nodePath)) {
              const node = nodePath.node;
              const code = content.substring(node.start || 0, node.end || 0);
              
              if (this.isAsyncDatabaseCall(code)) {
                const lineNumber = this.getLineNumber(content, node.start || 0);
                
                optimizations.push({
                  id: `opt-${Date.now()}-${Math.random()}`,
                  type: 'database',
                  filePath: path.relative(projectPath, file),
                  lineNumber,
                  currentPerformance: {
                    timeComplexity: 'O(n) queries',
                    spaceComplexity: 'O(1)',
                    estimatedTime: 'n * query_time'
                  },
                  optimizedPerformance: {
                    timeComplexity: 'O(1) query',
                    spaceComplexity: 'O(n)',
                    estimatedTime: '1 * query_time'
                  },
                  description: 'N+1 Query Problem - يمكن حله باستخدام batch loading أو joins',
                  implementation: this.generateBatchQueryExample(code),
                  potentialSpeedup: `${this.estimateLoopSize(nodePath)}x faster`
                });
              }
            }
          }
        });

        // اكتشاف فرص الـ Caching
        const lines = content.split('\n');
        lines.forEach((line, index) => {
          if (/await\s+fetch\(/.test(line) || /axios\.get\(/.test(line)) {
            optimizations.push({
              id: `opt-${Date.now()}-${Math.random()}`,
              type: 'caching',
              filePath: path.relative(projectPath, file),
              lineNumber: index + 1,
              currentPerformance: {
                timeComplexity: 'O(network)',
                spaceComplexity: 'O(1)',
                estimatedTime: '100-1000ms per request'
              },
              optimizedPerformance: {
                timeComplexity: 'O(1) cached',
                spaceComplexity: 'O(n)',
                estimatedTime: '<1ms cached'
              },
              description: 'API calls يمكن caching لتحسين الأداء',
              implementation: this.generateCachingExample(line),
              potentialSpeedup: '100-1000x faster for cached data'
            });
          }
        });

      } catch (error) {
        console.error(`Error analyzing ${file}:`, error);
      }
    }

    return optimizations;
  }

  /**
   * توليد اقتراحات للكود
   */
  generateCodeSuggestions(filePath: string, lineNumber: number, context: string): CodeSuggestion {
    const suggestions: CodeSuggestion = {
      id: `sugg-${Date.now()}`,
      type: 'completion',
      filePath,
      lineNumber,
      context,
      suggestions: []
    };

    // تحليل السياق وتوليد اقتراحات
    
    // مثال: إذا كان السياق يحتوي على "const result ="
    if (/const\s+\w+\s*=/.test(context)) {
      suggestions.suggestions.push({
        code: 'const result = await fetchData();',
        description: 'Async function call',
        confidence: 0.8,
        rationale: 'استناداً إلى النمط الشائع لـ async operations'
      });
      
      suggestions.suggestions.push({
        code: 'const result = data.map(item => item.value);',
        description: 'Array transformation',
        confidence: 0.7,
        rationale: 'استناداً إلى النمط الشائع لـ array operations'
      });
    }

    // مثال: إذا كان السياق يحتوي على "if ("
    if (/if\s*\(/.test(context)) {
      suggestions.suggestions.push({
        code: 'if (data && data.length > 0) {',
        description: 'Safe array check',
        confidence: 0.85,
        rationale: 'أفضل ممارسة للتحقق من arrays'
      });
      
      suggestions.suggestions.push({
        code: 'if (typeof value !== "undefined") {',
        description: 'Undefined check',
        confidence: 0.75,
        rationale: 'تحقق آمن من القيم'
      });
    }

    return suggestions;
  }

  // ==================== Helper Methods ====================

  private getAllSourceFiles(projectPath: string): string[] {
    const files: string[] = [];
    const traverse = (currentPath: string) => {
      const entries = fs.readdirSync(currentPath, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(currentPath, entry.name);
        if (entry.isDirectory()) {
          if (!['node_modules', '.git', 'dist', 'build'].includes(entry.name)) {
            traverse(fullPath);
          }
        } else if (['.ts', '.tsx', '.js', '.jsx'].includes(path.extname(entry.name))) {
          files.push(fullPath);
        }
      }
    };
    traverse(projectPath);
    return files;
  }

  private getLineNumber(content: string, position: number): number {
    return content.substring(0, position).split('\n').length;
  }

  private getCodeSnippet(content: string, position: number, lines: number): string {
    const allLines = content.split('\n');
    const startLine = this.getLineNumber(content, position);
    return allLines.slice(startLine - 1, startLine + lines).join('\n');
  }

  private findSimilarCode(content: string, target: string): number[] {
    // بحث بسيط - في الواقع يجب استخدام AST comparison
    const normalized = target.replace(/\s+/g, ' ').trim();
    const matches: number[] = [];
    
    let index = content.indexOf(normalized);
    while (index !== -1) {
      matches.push(index);
      index = content.indexOf(normalized, index + 1);
    }
    
    return matches;
  }

  private generateExtractFunctionExample(functionBody: string): string {
    return `// قبل:\n${functionBody.substring(0, 100)}...\n\n// بعد:\nfunction processData() { /* logic 1 */ }\nfunction validateData() { /* logic 2 */ }\nfunction saveData() { /* logic 3 */ }`;
  }

  private generateDRYExample(duplicateCode: string): string {
    return `// استخرج إلى:\nfunction handleCondition(condition) {\n  ${duplicateCode.substring(0, 50)}...\n}\n\n// واستخدمها:\nhandleCondition(data);`;
  }

  private generateConstExample(value: number, line: string): string {
    const varName = this.guessConstName(value, line);
    return `const ${varName} = ${value};\n// ثم استخدم: ${line.replace(value.toString(), varName)}`;
  }

  private guessConstName(value: number, line: string): string {
    if (line.includes('timeout')) return 'TIMEOUT_MS';
    if (line.includes('max')) return 'MAX_VALUE';
    if (line.includes('min')) return 'MIN_VALUE';
    if (line.includes('limit')) return 'LIMIT';
    return 'CONSTANT_VALUE';
  }

  private suggestClassSplit(methods: any[]): string {
    return methods.slice(0, 3).map(m => m.key?.name || 'method').join(', ') + '...';
  }

  private convertForEachToMap(line: string): string {
    return line.replace(/\.forEach\((.*?)\s*=>\s*.*?\.push\((.*?)\)\)/, '.map($1 => $2)');
  }

  private convertPromiseToAsync(line: string): string {
    return `async function name() {\n  const result = await ${line.split('.then')[0]};\n  // handle result\n}`;
  }

  private hasErrorHandling(lines: string[], index: number): boolean {
    const searchRange = lines.slice(Math.max(0, index - 5), index + 10).join('\n');
    return /try\s*{|catch\s*\(/.test(searchRange);
  }

  private wrapInTryCatch(line: string): string {
    return `try {\n  ${line.trim()}\n} catch (error) {\n  console.error('Error:', error);\n  // handle error\n}`;
  }

  private hasNestedLoop(nodePath: any): boolean {
    let parent = nodePath.parent;
    while (parent) {
      if (['ForStatement', 'WhileStatement', 'ForInStatement', 'ForOfStatement'].includes(parent.type)) {
        return true;
      }
      parent = parent.parent;
    }
    return false;
  }

  private isInsideLoop(nodePath: any): boolean {
    let parent = nodePath.parent;
    while (parent) {
      if (['ForStatement', 'WhileStatement', 'DoWhileStatement'].includes(parent.type)) {
        return true;
      }
      parent = parent.parent;
    }
    return false;
  }

  private isAsyncDatabaseCall(code: string): boolean {
    return /await.*\.(find|findOne|query|execute|select)/.test(code);
  }

  private estimateLoopSize(nodePath: any): number {
    return 100; // تقدير افتراضي
  }

  private generateOptimizedLoopExample(code: string): string {
    return `// استخدم Map/Set للبحث السريع O(1)\nconst lookup = new Map();\nfor (const item of data) {\n  lookup.set(item.id, item);\n}\n// ثم استخدم: lookup.get(id)`;
  }

  private generateBatchQueryExample(code: string): string {
    return `// بدلاً من:\nfor (const id of ids) {\n  await db.find(id);\n}\n\n// استخدم:\nconst results = await db.findMany(ids);`;
  }

  private generateCachingExample(line: string): string {
    return `const cache = new Map();\n\nif (cache.has(key)) {\n  return cache.get(key);\n}\n\n${line}\ncache.set(key, result);\nreturn result;`;
  }
}
