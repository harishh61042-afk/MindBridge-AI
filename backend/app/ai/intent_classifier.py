from typing import Dict, Any, Optional
import re

class IntentClassifier:
    def __init__(self):
        self.education_keywords = [
            'what is', 'explain', 'how does', 'tutorial', 'learn', 'study',
            'assignment', 'homework', 'exam', 'test', 'quiz', 'concept',
            'math', 'science', 'programming', 'code', 'python', 'java',
            'algorithm', 'data structure', 'physics', 'chemistry', 'biology'
        ]
        self.healthcare_keywords = [
            'health', 'disease', 'symptom', 'medicine', 'doctor', 'hospital',
            'treatment', 'therapy', 'wellness', 'nutrition', 'fitness',
            'headache', 'fever', 'pain', 'infection', 'vaccine', 'diet',
            'exercise', 'sleep', 'mental health', 'depression', 'anxiety'
        ]
        self.career_keywords = [
            'career', 'job', 'resume', 'interview', 'skills', 'roadmap',
            'salary', 'industry', 'certification', 'course', 'internship',
            'employment', 'work', 'profession', 'skill gap', 'learning path',
            'data analyst', 'software developer', 'engineer', 'manager'
        ]

    def classify_intent(self, query: str) -> str:
        """
        Classify user query into domain: education, healthcare, career, or general
        """
        query_lower = query.lower()

        # Count keyword matches for each domain
        education_score = sum(1 for kw in self.education_keywords if kw in query_lower)
        healthcare_score = sum(1 for kw in self.healthcare_keywords if kw in query_lower)
        career_score = sum(1 for kw in self.career_keywords if kw in query_lower)

        # Determine domain with highest score
        scores = {
            'education': education_score,
            'healthcare': healthcare_score,
            'career': career_score
        }

        max_score = max(scores.values())
        if max_score > 0:
            # Return domain with highest score
            for domain, score in scores.items():
                if score == max_score:
                    return domain

        # Default to general if no clear match
        return 'general'

    def get_domain_description(self, domain: str) -> str:
        """Get description for domain"""
        descriptions = {
            'education': 'Education Assistant',
            'healthcare': 'Healthcare Assistant',
            'career': 'Career Assistant',
            'general': 'General AI Chatbot'
        }
        return descriptions.get(domain, 'General AI Chatbot')
