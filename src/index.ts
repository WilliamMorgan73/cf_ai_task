import { DurableObject } from 'cloudflare:workers';

// Stores conversation history and user progress for a coaching session
export class CoachSession extends DurableObject {
	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);
	}

	//   Async method to get conversation history for the session
	async getHistory(): Promise<{ role: string; content: string }[]> {
		return (await this.ctx.storage.get('history')) || [];
	}

	//   Async method to add a message to the conversation history
	async addMessage(role: string, content: string): Promise<void> {
		const history = await this.getHistory();
		history.push({ role, content });

		// Keep only the last 20 messages to avoid using up tokens
		const trimmed = history.slice(-20);
		await this.ctx.storage.put("history", trimmed);
	}
}
