"""
Simplified SM-2 spaced repetition algorithm (same family of algorithm used by Anki).

How it works:
- Each flashcard has an ease_factor (starts at 2.5) and interval_days (starts at 1).
- When a student reviews a card, they mark it "easy", "medium", or "hard".
- Based on that, we adjust ease_factor and compute the next interval.
- next_review_date = today + new interval_days.
"""

from datetime import timedelta
from timezone_utils import now_ist

# Quality score mapping: how well the student remembered the card (0-5 scale, SM-2 standard)
QUALITY_MAP = {
    "hard": 2,    # struggled / got it wrong
    "medium": 3,  # got it right but with effort
    "easy": 5,    # recalled instantly
}


def calculate_next_review(ease_factor: float, interval_days: int, result: str):
    """
    Returns (new_ease_factor, new_interval_days, next_review_date, was_correct)
    """
    quality = QUALITY_MAP.get(result, 3)
    was_correct = quality >= 3

    if not was_correct:
        # Got it wrong - reset interval, review again tomorrow, slightly lower ease
        new_interval = 1
        new_ease = max(1.3, ease_factor - 0.2)
    else:
        # Got it right - grow the interval, adjust ease based on how easy it was
        new_ease = ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
        new_ease = max(1.3, new_ease)

        if interval_days <= 1:
            new_interval = 3
        elif interval_days <= 6:
            new_interval = 6
        else:
            new_interval = round(interval_days * new_ease)

    next_date = now_ist() + timedelta(days=new_interval)
    return new_ease, new_interval, next_date, was_correct
