import shutil
from flask import Flask, render_template, request, redirect, url_for, session, jsonify
from pathlib import Path
from werkzeug.utils import secure_filename
import threading

from insightface.app import FaceAnalysis

import warnings
warnings.filterwarnings("ignore", category=FutureWarning)

from backend.main import scan_faces, check_if_individual_face
from backend.progress import progress, reset_progress

app = Flask(__name__)
app.secret_key = "pasta"

STATIC_DIR = Path("static")
SEARCH_IMAGES_DIR = Path("static/uploads/search-images")
REFERENCE_IMAGES_DIR = Path("static/uploads/reference-images")
MATCH_IMAGES_DIR = Path("static/uploads/match-images")
NON_MATCH_IMAGES_DIR = Path("static/uploads/non-match-images")

def clear_directories():

    STATIC_DIR.mkdir(exist_ok=True)

    shutil.rmtree(SEARCH_IMAGES_DIR, ignore_errors=True)
    SEARCH_IMAGES_DIR.mkdir(exist_ok=True, parents=True)

    shutil.rmtree(REFERENCE_IMAGES_DIR, ignore_errors=True)
    REFERENCE_IMAGES_DIR.mkdir(exist_ok=True, parents=True)

    shutil.rmtree(MATCH_IMAGES_DIR, ignore_errors=True)
    MATCH_IMAGES_DIR.mkdir(exist_ok=True, parents=True)
    
    shutil.rmtree(NON_MATCH_IMAGES_DIR, ignore_errors=True)
    NON_MATCH_IMAGES_DIR.mkdir(exist_ok=True, parents=True)

model = FaceAnalysis(name='buffalo_l', providers=['CPUExecutionProvider']) 
model.prepare(ctx_id=-1)

@app.route('/', methods=['GET', 'POST'])
def index():

    clear_directories()
    return render_template("index.html")

@app.route("/api/upload-photos", methods=['POST'])
def upload_photos():

    if request.form.get("type") == "search":

        files = request.files.getlist("uploaded-search-images")
        CURRENT_SAVE_DIRECTORY = SEARCH_IMAGES_DIR

    elif request.form.get("type") == "reference":

        files = request.files.getlist("uploaded-reference-image")
        CURRENT_SAVE_DIRECTORY = REFERENCE_IMAGES_DIR

    photos = []

    for file in files:
        
        parts = Path(file.filename).parts                           # .parts breaks a path into individual pieces
        safe_parts = [secure_filename(part) for part in parts]      # make an array containing each part
        save_path = CURRENT_SAVE_DIRECTORY.joinpath(safe_parts[-1])
        
        file.save(save_path)

        photos.append(str(save_path))

        if CURRENT_SAVE_DIRECTORY == REFERENCE_IMAGES_DIR and not check_if_individual_face(model=model, image_path=save_path):

            return {
                f"{request.form.get('type')} upload success": False,
                "status": 1,
                "photos": []
            }

    return {
        f"{request.form.get('type')} upload success": True,
        "status": 0,
        "photos": photos
    }

@app.route("/api/scan-images", methods=['POST'])
def scan_images():

    existing_search_photos = False
    existing_reference_photos = False

    for img in SEARCH_IMAGES_DIR.iterdir(): existing_search_photos = True
    for img in REFERENCE_IMAGES_DIR.iterdir(): existing_reference_photos = True

    if not existing_search_photos and not existing_reference_photos: return {'status': 3}
    elif not existing_search_photos: return {'status': 2}
    elif not existing_reference_photos: return {'status': 1}

    thread = threading.Thread(target=scan_faces, args=(
            SEARCH_IMAGES_DIR, 
            REFERENCE_IMAGES_DIR, 
            MATCH_IMAGES_DIR, 
            NON_MATCH_IMAGES_DIR,
            model
        )
    )
    thread.start()

    return {"status": 0}

@app.route("/api/clear-images", methods=['POST'])
def clear_images():

    data = request.get_json()

    if data['type'] == 'search-photos':

        shutil.rmtree(SEARCH_IMAGES_DIR, ignore_errors=True)
        SEARCH_IMAGES_DIR.mkdir(parents=True, exist_ok=True)
        session['has_search_images'] = False

    elif data['type'] == 'reference-photo':

        shutil.rmtree(REFERENCE_IMAGES_DIR, ignore_errors=True)
        REFERENCE_IMAGES_DIR.mkdir(parents=True, exist_ok=True)
        session['has_reference_images'] = False
    
    elif data['type'] == 'match-photos':

        shutil.rmtree(MATCH_IMAGES_DIR, ignore_errors=True)
        MATCH_IMAGES_DIR.mkdir(parents=True, exist_ok=True)
        reset_progress()

    return {
        'success': True, 
        'type': data['type']
    }

@app.route("/api/progress")
def get_progress():
    return jsonify(progress)

if __name__ == "__main__":

    app.run(host="0.0.0.0", port=5000, debug=True)
