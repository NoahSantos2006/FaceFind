progress = {
    "current": 0,
    "total": 0,
    "matches": [],
    "non-matches": [],
    "status": False
}

def reset_progress():

    progress['current'] = 0
    progress['total'] = 0
    progress['matches'] = []
    progress['non-matches'] = []
    progress['status'] = False