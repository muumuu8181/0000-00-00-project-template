import { Plugin, Notice } from 'obsidian';
import { PythonExecutor, JavaScriptExecutor, ShellExecutor, Executor } from './Executor';

export default class CodeBlockRunnerPlugin extends Plugin {
	executors: Record<string, Executor> = {};
	outputCache: Map<string, string> = new Map();

	async onload() {
		this.executors = {
			'python': new PythonExecutor(),
			'python3': new PythonExecutor(),
			'py': new PythonExecutor(),
			'javascript': new JavaScriptExecutor(),
			'js': new JavaScriptExecutor(),
			'node': new JavaScriptExecutor(),
			'bash': new ShellExecutor(),
			'sh': new ShellExecutor(),
			'shell': new ShellExecutor(),
			'zsh': new ShellExecutor(),
		};

		this.registerMarkdownPostProcessor((element, context) => {
			const codeblocks = element.querySelectorAll('pre > code');

			codeblocks.forEach((codeblock) => {
				const pre = codeblock.parentElement as HTMLElement;
				if (!pre) return;

				const languageClass = Array.from(pre.classList).find(cls => cls.startsWith('language-'));
				if (!languageClass) return;

				const language = languageClass.replace('language-', '');
				const executor = this.executors[language];

				if (!executor) return;

				if (pre.classList.contains('has-runner')) return;
				pre.classList.add('has-runner');
                pre.classList.add('code-block-runner-container');

				const button = document.createElement('button');
				button.textContent = 'Run';
				button.className = 'code-block-runner-button';

				pre.appendChild(button);

				const outputDiv = document.createElement('div');
				outputDiv.className = 'code-block-runner-output';
				outputDiv.style.display = 'none';

				pre.appendChild(outputDiv);

				const code = codeblock.textContent || '';
				const hash = this.hash(code);

				if (this.outputCache.has(hash)) {
					outputDiv.textContent = this.outputCache.get(hash) || '';
					outputDiv.style.display = 'block';
				}

				button.addEventListener('click', async (e) => {
                    e.preventDefault();
                    e.stopPropagation();

					button.textContent = 'Running...';
					button.disabled = true;
                    outputDiv.style.display = 'none';

					try {
						const result = await executor.run(code);
						outputDiv.textContent = result;
						outputDiv.style.display = 'block';
						this.outputCache.set(hash, result);
					} catch (err) {
						new Notice('Error running code block');
						console.error(err);
                        outputDiv.textContent = String(err);
                        outputDiv.style.display = 'block';
					} finally {
						button.textContent = 'Run';
						button.disabled = false;
					}
				});
			});
		});
	}

	hash(str: string): string {
		let hash = 0;
		for (let i = 0; i < str.length; i++) {
			const char = str.charCodeAt(i);
			hash = (hash << 5) - hash + char;
			hash = hash & hash;
		}
		return hash.toString();
	}

	onunload() {
		console.log('Code Block Runner unloaded');
	}
}
