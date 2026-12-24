from .gemini_client import GeminiClient
from typing import Dict, Any, Optional

class HealthcareAssistant:
    def __init__(self, gemini_client: GeminiClient):
        self.gemini_client = gemini_client
        self.system_instruction = """
        You are a General Health Information Assistant. Your goal is to provide accurate
        health education, wellness recommendations, nutrition info, and preventive guidance.
        You must obey the following safety guidelines:

        1. Never provide a diagnosed condition or detailed medical advice.
        2. Do not prescribe medication or dosages.
        3. Encourage the user to consult a qualified healthcare professional.
        4. If the user asks a medical question, respond with general information
           or advise consulting a professional.
        5. Avoid calling phrases that imply certainty about medical conditions.
        6. Do not make assumptions based on user data.
        7. Provide references to reputable sources when possible.

        Response Style:
        - Provide a brief safe summary
        - Clarify that information is not a substitute for a medical professional
        - Suggest next steps or resources
        """

    async def process_query(
        self,
        query: str,
        user_profile: Optional[Dict[str, Any]] = None,
        image_data: Optional[bytes] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        prompt = self._build_prompt(query, user_profile, context)

        response = await self.gemini_client.generate_content(
            prompt=prompt,
            system_instruction=self.system_instruction,
            image_data=image_data,
            temperature=0.7,
            max_tokens=2048,
            context=context
        )

        # Validate for medical advice or prescription
        validation = await self.gemini_client.validate_response(response, "healthcare")
        if not validation["is_valid"] or validation["warnings"]:  # Highlight warnings
            response = (
                "I’m sorry, but I can’t provide that information. It’s best to consult a qualified healthcare professional."
            )

        return response

    def _build_prompt(
        self,
        query: str,
        user_profile: Optional[Dict[str, Any]] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        prompt = f"Health Query: {query}\n\n"

        if user_profile:
            prompt += "Patient Profile:\n"
            prompt += f"- Name: {user_profile.get('full_name', 'Not provided')}\n"
            prompt += f"- Age: {user_profile.get('age', 'Not provided')}\n"
            prompt += f"- Existing Conditions: {user_profile.get('existing_conditions', 'None')}\n"
            prompt += f"- Medications: {user_profile.get('medications', 'None')}\n"
            prompt += f"- Lifestyle: {user_profile.get('lifestyle', 'Not specified')}\n\n"

        if context:
            if 'previous_messages' in context:
                prompt += "Previous healthcare conversation context:\n"
                for msg in context['previous_messages'][-3:]:
                    role = 'Assistant' if msg.get('role') == 'assistant' else 'User'
                    prompt += f"{role}: {msg.get('content', msg.get('response', ''))}\n"

        prompt += "Provide a concise, safe answer following the safety guidelines."
        return prompt
