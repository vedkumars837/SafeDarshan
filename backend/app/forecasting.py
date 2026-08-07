"""
Baseline crowd forecasting.

This is a lightweight, dependency-free stand-in for the LSTM/ARIMA model
described in the research doc. It captures the same shape a real model
would learn: a daily seasonal curve (quiet mornings, evening aarti peak)
layered on the site's current density. Swap `predict_next_24h` for a
trained model later without changing the API contract.
"""
import math
from datetime import datetime


def predict_next_24h(current_density: float, festival_mode: bool = False):
    points = []
    for hour in range(24):
        seasonal = math.sin((hour - 6) / 24 * 2 * math.pi * 1.5) * 22
        evening_aarti_bump = 18 if 17 <= hour <= 20 else 0
        festival_bump = 15 if festival_mode else 0
        value = current_density * 0.6 + 30 + seasonal + evening_aarti_bump + festival_bump
        value = max(8, min(97, round(value, 1)))
        points.append({"hour": hour, "predicted_density": value})
    return points


def recommended_action(density: float) -> str:
    if density >= 80:
        return "Throttle new digital tokens, open relief gate, dispatch medics"
    if density >= 60:
        return "Increase monitoring frequency, pre-position volunteers"
    return "Normal operations"
