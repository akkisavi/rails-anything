from datetime import date, datetime
import time


def greeting(name: str) -> str:
    hour = datetime.now().hour
    part = "morning" if hour < 12 else "afternoon" if hour < 18 else "evening"
    return f"Good {part}, {name}! Today is {date.today().isoformat()}."


def age_seconds(epoch: int) -> int:
    return int(time.time()) - epoch
