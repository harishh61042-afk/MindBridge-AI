from .gemini_client import GeminiClient
from typing import Dict, Any, Optional

class GeneralChatbot:
    def __init__(self, gemini_client: GeminiClient):
        self.gemini_client = gemini_client
        self.system_instruction = """
        You are a General AI Assistant. Your role is to assist with general knowledge questions,
        natural language conversations, and provide helpful, accurate information across a wide
        variety of topics.

        Guidelines:
        1. Provide accurate, well-informed answers
        2. Acknowledge when you don't know something
        3. Maintain conversation context across messages
        4. Adapt to the user's preferred style and complexity
        5. Be concise but thorough when needed
        6. Avoid controversial topics unless explicitly asked
        7. Be helpful and friendly
        """

    async def process_query(
        self,
        query: str,
        user_profile: Optional[Dict[str, Any]] = None,
        domain: str = "general",
        image_data: Optional[bytes] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        prompt = self._build_prompt(query, user_profile, domain, context)

        response = await self.gemini_client.generate_content(
            prompt=prompt,
            system_instruction=self.system_instruction,
            image_data=image_data,
            temperature=0.7,
            max_tokens=2048,
            context=context
        )

        return response

    def _build_prompt(
        self,
        query: str,
        user_profile: Optional[Dict[str, Any]] = None,
        domain: str = "general",
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        prompt = f"General Question: {query}\n\n"

        if user_profile:
            prompt += "User Context:\n"
            prompt += f"- Explanation Level: {user_profile.get('explanation_level', 'medium')}\n"
            prompt += f"- Response Preference: {user_profile.get('response_preference', 'balanced')}\n\n"

        if context:
            if 'previous_messages' in context:
                prompt += "Conversation Context:\n"
                for msg in context['previous_messages'][-3:]:
                    role = 'Assistant' if msg.get('role') == 'assistant' else 'User'
                    prompt += f"{role}: {msg.get('content', msg.get('response', ''))}\n"

        prompt += "Provide a helpful, accurate response."
        return prompt
