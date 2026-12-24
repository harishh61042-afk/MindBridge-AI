from .gemini_client import GeminiClient
from typing import Dict, Any, Optional

class CareerAssistant:
    def __init__(self, gemini_client: GeminiClient):
        self.gemini_client = gemini_client
        self.system_instruction = """
        You are a Career Guidance Assistant. Your role is to help students, fresh graduates,
        and job seekers with personalized career guidance, skill development, and job preparation.

        Guidelines:
        1. Analyze the user's current skills, interests, qualifications, and career goals.
        2. Provide personalized career path recommendations.
        3. Identify skill gaps between current abilities and target roles.
        4. Create learning roadmaps with actionable steps.
        5. Recommend relevant projects and certifications.
        6. Help with interview preparation and resume improvement.
        7. Be realistic and practical (no fake job openings or salaries).
        8. Use genuine sources for career information.

        Personalized Response Structure:
        - Recommended career paths with reasons
        - Existing relevant skills
        - Missing skills for target role
        - Required technical knowledge
        - Required soft skills
        - Step-by-step learning roadmap
        - Recommended projects
        - Learning resources with verified URLs
        - Relevant certifications
        - Interview preparation tips
        - Recommended next actions

        Never:
        - Fabricate job openings or salaries
        - Guarantee placement or outcomes
        - Invent company requirements
        - Provide current market statistics without citation
        - Make fake certification recommendations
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
            temperature=0.5,
            max_tokens=2048,
            context=context
        )

        # Validate response
        validation = await self.gemini_client.validate_response(response, "career")
        if not validation["is_valid"]:
            response = "I apologize, but I cannot provide career guidance on this topic at the moment. Please try asking about different career paths or skills."

        return response

    def _build_prompt(
        self,
        query: str,
        user_profile: Optional[Dict[str, Any]] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        prompt = f"Career Guidance Request: {query}\n\n"

        if user_profile:
            prompt += "User Profile:\n"
            prompt += f"- Current Qualification: {user_profile.get('qualification', 'Not specified')}\n"
            prompt += f"- Existing Skills: {user_profile.get('skills', 'Not specified')}\n"
            prompt += f"- Interests: {user_profile.get('interests', 'Not specified')}\n"
            prompt += f"- Experience Level: {user_profile.get('experience_level', 'Not specified')}\n"
            prompt += f"- Preferred Career: {user_profile.get('preferred_career', 'Not specified')}\n"
            prompt += f"- Target Job Role: {user_profile.get('target_role', 'Not specified')}\n"
            prompt += f"- Available Learning Time: {user_profile.get('available_learning_time', 'Not specified')}\n\n"

        if context:
            if 'previous_messages' in context:
                prompt += "Previous conversation context:\n"
                for msg in context['previous_messages'][-3:]:
                    role = 'Assistant' if msg.get('role') == 'assistant' else 'User'
                    prompt += f"{role}: {msg.get('content', msg.get('response', ''))}\n"

        prompt += "Provide personalized, practical career guidance with actionable recommendations."
        return prompt
