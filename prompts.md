# AI Prompts

This file contains all of the AI prompts used throughout this project.

## Prompt

How does this HTML file look?

```html

<!doctype html>
<html lang="en">
	<head>
		<meta charset="UTF-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1.0" />
		<title>CoachMind AI</title>
	</head>

	<style>
		.user-message {
			background-color: #e0f7fa;
			padding: 8px;
			margin-bottom: 5px;
			border-radius: 5px;
		}

		.ai-message {
			background-color: #f1f8e9;
			padding: 8px;
			margin-bottom: 5px;
			border-radius: 5px;
		}
	</style>
	
	<body>
		<!-- Scrollable conversation history -->
		<div id="message-area" style="height: 400px; overflow-y: auto; border: 1px solid #ccc; padding: 10px"></div>
		<!-- Input area -->
		<div style="margin-top: 10px">
			<input type="text" id="user-input" placeholder="Type your message here..." style="width: 80%; padding: 10px" />
			<button id="send-btn" style="padding: 10px">Send</button>
		</div>

		<script>
			var teamId = "team1";

			function sendMessage() {
				// Read input message
				const userInput = document.getElementById('user-input');
				const messageArea = document.getElementById('message-area');
				const newMessage = document.createElement('div');
				newMessage.textContent = `You: ${userInput.value}`;
				newMessage.className = 'user-message';
				messageArea.appendChild(newMessage);
				userInput.value = ''; // Clear input field

				// Post message to api/chat with {message, teamId}
				fetch('/api/chat', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						message: newMessage.textContent,
						teamId: teamId,
					}),
				})
					// Append response to message area
					.then((response) => response.json())
					.then((data) => {
						const aiMessage = document.createElement('div');
						aiMessage.textContent = `CoachMind: ${data.reply}`;
						aiMessage.className = 'ai-message';
						messageArea.appendChild(aiMessage);
					})
					.catch((error) => {
						console.error('Error:', error);
					});
			}
		</script>
        >
	</body>
</html>
```

## Response

Really good for a first attempt! The structure and logic are solid. A few things to fix and improve:

---

## Bugs to fix

**1. The message you're sending to the API includes "You: " prefix**
```javascript
// You're sending this:
message: newMessage.textContent  // "You: suggest a drill"

// But you should send the raw input before you set textContent
// Save the raw value before clearing:
const rawMessage = userInput.value

**2. Stray `>` at the bottom of your body** — just before `</body>` there's a rogue `>` character, delete it

**3. Missing Enter key listener** — add this after your `sendMessage` function:
```javascript
document.getElementById('user-input').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') sendMessage();
});
```

---

## Nice to add

**Auto-scroll to bottom after each message:**
```javascript
messageArea.scrollTop = messageArea.scrollHeight;
```
Add this at the end of both your user message append and your AI message append.

**Disable input while waiting for response** — prevents double sends:
```javascript
// Before fetch:
userInput.disabled = true;
document.getElementById('send-btn').disabled = true;

// Inside .then() after appending AI message:
userInput.disabled = false;
document.getElementById('send-btn').disabled = false;
userInput.focus();
```

---

Fix those bugs, then run `npx wrangler deploy` and test it live. The core logic is correct — good work.


# Prompt
My site is now working, how can I make it display mark down correctly



The AI is returning markdown (`**bold**`, `*bullets*`) but your frontend is rendering it as plain text. You need to:

**Quick fix — use a markdown renderer.** Add the `marked` library to your HTML:

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/marked/9.1.6/marked.min.js"></script>
```

Then change this line in your JS:
```javascript
// Instead of:
aiMessage.textContent = `CoachMind: ${data.reply}`;

// Use:
aiMessage.innerHTML = marked.parse(data.reply);
```

---
