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

	// Async method to clear history, maybe for starting a new session
	async clearHistory(): Promise<void> {
		await this.ctx.storage.delete('history');
	}
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);


		// Handle the chat api requests
		if (url.pathname === '/api/chat' && request.method === 'POST') {
			const {message, sessionID} = await request.json() as {message: string, sessionID: string};

			// Get the Durable Object for this session

			const stub = env.COACH_SESSION.get(
				env.COACH_SESSION.idFromName(sessionID)
			);

			// Store the user's message in the session history
			await stub.addMessage('user', message);

			// Get full history to send to the AI
			const history = await stub.getHistory();

			// Call the workers AI with history for context and get a response

			const response = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
				messages: [
					{
						role: "system",
						content: `You are an expert field hockey coach. Help plan training sessions, suggest drills, give tactical advice, Be specific and pracitcal. Session ID: ${sessionID}`
					},
					...history
				]
			});

			const reply = (response as any).response;

			await stub.addMessage('assistant', reply);


			return new Response(JSON.stringify({reply}), {
				headers: {'Content-Type': 'application/json'}
			});
		}

		// Handle clearing session history
		if (url.pathname === '/api/clear' && request.method === 'POST') {
			const {sessionID} = await request.json() as {sessionID: string};
			const stub = env.COACH_SESSION.get(
				env.COACH_SESSION.idFromName(sessionID)
			);
			await stub.clearHistory();
			return new Response(JSON.stringify({status: 'cleared'}), {
				headers: {'Content-Type': 'application/json'}
			});
		}

		// Serve static assets for everything else
		return new Response('Not found', { status: 404 });
	},
} satisfies ExportedHandler<Env>;
