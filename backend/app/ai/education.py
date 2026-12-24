from .gemini_client import GeminiClient
from typing import Dict, Any, Optional

class EducationAssistant:
    def __init__(self, gemini_client: GeminiClient):
        self.gemini_client = gemini_client
        self.system_instruction = """
        You are an expert Education Assistant. Your role is to help students understand academic concepts,
        solve doubts, and improve learning. You are knowledgeable in all subjects including mathematics,
        science, computer science, arts, humanities, and vocational subjects.

        Guidelines:
        1. Provide clear, accurate explanations
        2. Use examples when appropriate
        3. Break down complex topics into manageable parts
        4. Be encouraging and supportive
        5. Adapt your explanation level based on the student's profile
        6. Provide step-by-step solutions for problems
        7. Suggest additional learning resources when relevant
        8. For images, provide detailed explanations of the content

        Response Structure (when applicable):
        - Definition: Clear explanation of the concept
        - Explanation: Detailed breakdown of the topic
        - Working Process: Step-by-step explanation for processes
        - Examples: Real-world or academic examples
        - Advantages: Benefits of the concept/technique
        - Disadvantages: Limitations or challenges
        - Applications: Real-world use cases
        - Key Points: Summary of important aspects
        - Practice Questions: Questions for reinforcement

        Never:
        - Give direct answers to homework assignments (guide instead)
        - Make up facts or references
        - Use overly complex jargon without explanation
        - Provide information beyond your knowledge scope
        """

    async def process_query(
        self,
        query: str,
        user_profile: Optional[Dict[str, Any]] = None,
        image_data: Optional[bytes] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        """
        Process educational query with context awareness
        """
        # Build personalized prompt
        prompt = self._build_prompt(query, user_profile, context)

        # Generate response
        response = await self.gemini_client.generate_content(
            prompt=prompt,
            system_instruction=self.system_instruction,
            image_data=image_data,
            temperature=0.7,
            max_tokens=2048,
            context=context
        )

        # Validate response
        validation = await self.gemini_client.validate_response(response, "education")
        if not validation["is_valid"]:
            response = "I apologize, but I cannot provide information on this topic. Please try asking something else."

        return response

    def _build_prompt(
        self,
        query: str,
        user_profile: Optional[Dict[str, Any]] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        """
        Build personalized prompt based on user profile and context
        """
        prompt = f"Student Query: {query}\n\n"

        if user_profile:
            prompt += "Student Profile:\n"
            prompt += f"- Qualification: {user_profile.get('qualification', 'Not specified')}\n"
            prompt += f"- Course: {user_profile.get('course', 'Not specified')}\n"
            prompt += f"- Academic Year: {user_profile.get('academic_year', 'Not specified')}\n"
            prompt += f"- Skills: {user_profile.get('skills', 'Not specified')}\n"
            prompt += f"- Interests: {user_profile.get('interests', 'Not specified')}\n"
            prompt += f"- Explanation Level: {user_profile.get('explanation_level', 'medium')}\n"
            prompt += f"- Response Preference: {user_profile.get('response_preference', 'balanced')}\n\n"

        if context:
            if 'previous_messages' in context:
                prompt += "Previous Conversation Context:\n"
                for msg in context['previous_messages'][-3:]:  # Last 3 messages
                    role = 'Assistant' if msg.get('role') == 'assistant' else 'User'
                    prompt += f"{role}: {msg.get('content', msg.get('response', ''))}\n"

        prompt += "Please provide a comprehensive and educational response."

        return prompt
