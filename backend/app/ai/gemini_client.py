import google.generativeai as genai
import os
from datetime import datetime
import time
import json
import asyncio
from typing import Optional, Dict, Any

class GeminiClient:
    def __init__(self):
        api_key = os.getenv('GEMINI_API_KEY')
        if not api_key:
            raise ValueError("GEMINI_API_KEY not found in environment variables")

        genai.configure(api_key=api_key)
        self.model_name = os.getenv('GEMINI_MODEL', 'gemini-3.5-flash-lite')
        self.audio_model_name = os.getenv('GEMINI_AUDIO_MODEL', 'gemini-3.5-flash-lite')
        self.client = genai.GenerativeModel(self.model_name)
        self.max_retries = 3
        self.retry_delay = 1

    async def generate_content(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        image_data: Optional[bytes] = None,
        temperature: float = 0.7,
        max_tokens: int = 2048,
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        """
        Generate content using Gemini API with retry logic
        """
        attempt = 0
        last_error = None

        while attempt < self.max_retries:
            try:
                # Prepare generation config
                generation_config = {
                    "temperature": temperature,
                    "max_output_tokens": max_tokens,
                }

                # Prepare contents
                contents = []

                # Add text content
                text_content = {"role": "user", "parts": [{"text": prompt}]}
                contents.append(text_content)

                # Add image if provided
                if image_data:
                    image_parts = [
                        {"mime_type": "image/jpeg", "data": image_data},
                        {"text": prompt}
                    ]
                    contents = [{"role": "user", "parts": image_parts}]

                # Generate response
                response = self.client.generate_content(
                    contents=contents,
                    generation_config=generation_config,
                    safety_settings=[
                        {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE"},
                        {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE"},
                        {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
                        {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_NONE"},
                    ]
                )

                if response.text:
                    return response.text.strip()
                else:
                    raise Exception("Empty response from Gemini")

            except Exception as e:
                last_error = str(e)
                attempt += 1

                if attempt < self.max_retries:
                    await asyncio.sleep(self.retry_delay * (2 ** (attempt - 1)))
                    continue
                else:
                    raise Exception(f"Gemini API failed after {self.max_retries} attempts: {last_error}")

    async def transcribe_audio(self, audio_data: bytes) -> str:
        """
        Transcribe audio using Gemini's audio capabilities
        """
        try:
            model = genai.GenerativeModel(self.audio_model_name)

            response = model.generate_content(
                contents=[{"mime_type": "audio/wav", "data": audio_data}],
                generation_config={"max_output_tokens": 1024}
            )

            if response.text:
                return response.text.strip()
            else:
                raise Exception("Empty transcription response")

        except Exception as e:
            raise Exception(f"Audio transcription failed: {str(e)}")

    async def validate_response(self, response: str, domain: str) -> Dict[str, Any]:
        """
        Validate AI response for safety and appropriateness
        """
        validation_result = {
            "is_valid": True,
            "warnings": [],
            "blocked": False
        }

        # Healthcare-specific validation
        if domain == "healthcare":
            healthcare_keywords = [
                "diagnose", "prescribe", "medication", "dosage", "treatment",
                "therapy", "surgery", "disease", "condition", "symptoms"
            ]

            response_lower = response.lower()
            for keyword in healthcare_keywords:
                if keyword in response_lower:
                    validation_result["warnings"].append(
                        f"Response contains healthcare keyword: {keyword}"
                    )

            # Check for medical advice
            if any(phrase in response_lower for phrase in [
                "you should", "you must", "take this", "this medication",
                "consult your doctor", "seek medical attention"
            ]):
                validation_result["warnings"].append(
                    "Response appears to contain medical advice"
                )

        return validation_result
