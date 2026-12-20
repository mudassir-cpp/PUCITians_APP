import re

ROLL_PATTERN = re.compile(r"^B(SSE|SE|IT|CS|AI|SAI)F(23|24|25|26)([MA])(\d{1,4})$", re.IGNORECASE)
PROGRAMS = {"SE", "IT", "CS", "AI"}
SECTIONS = {"M", "A", "B"}
BATCHES = {23, 24, 25, 26}


def parse_roll(value: str | None) -> dict | None:
    if not value:
        return None
    text = value.strip()
    at = text.find("@")
    if at > 0:
        text = text[:at]
    match = ROLL_PATTERN.match(text.replace(" ", ""))
    if match is None:
        return None
    program = match.group(1).upper()
    if program == "SAI":
        program = "AI"
    if program == "SSE":
        program = "SE"
    section = match.group(3).upper()
    batch = int(match.group(2))
    shift = "Afternoon" if section == "A" else "Morning"
    return {
        "program": program,
        "batch": batch,
        "section": section,
        "number": match.group(4),
        "label": f"B{program} F{batch} {shift}",
    }


def normalize_roll(value: str | None) -> str | None:
    if not value:
        return None
    text = value.strip().upper().replace(" ", "")
    parsed = parse_roll(text)
    if parsed is None:
        return text or None
    prefix = "BSSE" if parsed["program"] == "SE" and text.startswith("BSSE") else f"B{parsed['program']}"
    return f"{prefix}F{parsed['batch']}{parsed['section']}{parsed['number']}"


def rolls_match(left: str | None, right: str | None) -> bool:
    first = parse_roll(left)
    second = parse_roll(right)
    if first is None or second is None:
        return bool(left and right and left.strip().upper() == right.strip().upper())
    return (
        first["program"] == second["program"]
        and first["batch"] == second["batch"]
        and first["section"] == second["section"]
        and int(first["number"]) == int(second["number"])
    )


def cohort_label(program: str, batch: int, section: str) -> str:
    if section == "A":
        shift = "Afternoon"
    elif section == "B":
        shift = "Morning and afternoon"
    else:
        shift = "Morning"
    return f"{program} F{batch} {shift}"
